import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export async function getDashboardAnalytics(req, res, next) {
  try {
    const userId = req.user.id;

    const [
      savedRes,
      appSummaryRes,
      interviewsRes,
      remindersRes,
      expGapRes,
      missingSalaryRes,
      topSavedSkills,
    ] = await Promise.all([
      query('SELECT COUNT(*) AS total FROM saved_jobs WHERE user_id = ?', [userId]),
      query(
        `SELECT
           COUNT(*) AS total_applications,
           SUM(CASE WHEN YEAR(application_date) = YEAR(CURDATE()) AND MONTH(application_date) = MONTH(CURDATE()) THEN 1 ELSE 0 END) AS applications_this_month,
           SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers_received,
           SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejections,
           SUM(CASE WHEN status IN ('Applied', 'Shortlisted') AND follow_up_date IS NOT NULL AND follow_up_date <= CURDATE() THEN 1 ELSE 0 END) AS due_followups
         FROM applications
         WHERE user_id = ?`,
        [userId]
      ),
      query(
        `SELECT COUNT(*) AS total_scheduled
         FROM interview_details
         WHERE user_id = ? AND outcome = 'Scheduled'`,
        [userId]
      ),
      query(
        `SELECT COUNT(*) AS pending_reminders
         FROM reminders
         WHERE user_id = ? AND is_completed = 0`,
        [userId]
      ),
      query(
        `SELECT COUNT(*) AS higher_exp_apps
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         JOIN candidate_profiles cp ON cp.user_id = a.user_id
         WHERE a.user_id = ? AND j.min_experience_months IS NOT NULL AND j.min_experience_months > cp.experience_months`,
        [userId]
      ),
      query(
        `SELECT COUNT(*) AS no_salary_saved
         FROM saved_jobs sj
         JOIN jobs j ON j.id = sj.job_id
         WHERE sj.user_id = ? AND j.salary_disclosed = 0`,
        [userId]
      ),
      query(
        `SELECT s.name, COUNT(*) AS freq
         FROM saved_jobs sj
         JOIN job_skills js ON js.job_id = sj.job_id
         JOIN skills s ON s.id = js.skill_id
         WHERE sj.user_id = ?
         GROUP BY s.id, s.name
         ORDER BY freq DESC
         LIMIT 3`,
        [userId]
      ),
    ]);

    const appSummary = appSummaryRes[0] || {};
    const pendingReminders = Number(remindersRes[0]?.pending_reminders ?? 0);
    const dueFollowups = Number(appSummary.due_followups ?? 0);
    const higherExpApps = Number(expGapRes[0]?.higher_exp_apps ?? 0);
    const noSalarySaved = Number(missingSalaryRes[0]?.no_salary_saved ?? 0);

    // Generate insights ONLY when supported by actual user records
    const insights = [];
    if (pendingReminders > 0) {
      insights.push(`You have ${pendingReminders} open reminder(s) scheduled in your Follow-ups queue.`);
    }
    if (dueFollowups > 0) {
      insights.push(`${dueFollowups} active application(s) have reached their scheduled follow-up date.`);
    }
    if (topSavedSkills.length > 0) {
      const names = topSavedSkills.map((s) => s.name).join(', ');
      insights.push(`${names} appeared most frequently across the jobs you saved.`);
    }
    if (higherExpApps > 0) {
      insights.push(
        `You applied to ${higherExpApps} role(s) listing higher minimum experience than your current profile.`
      );
    }
    if (noSalarySaved > 0) {
      insights.push(
        `${noSalarySaved} of your saved jobs do not disclose a compensation range.`
      );
    }

    return sendSuccess(res, {
      cards: {
        totalJobsSaved: Number(savedRes[0]?.total ?? 0),
        totalApplications: Number(appSummary.total_applications ?? 0),
        applicationsThisMonth: Number(appSummary.applications_this_month ?? 0),
        interviewsScheduled: Number(interviewsRes[0]?.total_scheduled ?? 0),
        offersReceived: Number(appSummary.offers_received ?? 0),
        rejections: Number(appSummary.rejections ?? 0),
        pendingFollowUps: pendingReminders,
      },
      insights,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getApplicationAnalytics(req, res, next) {
  try {
    const userId = req.user.id;

    const [byMonth, byStatus, byRole, conversionRows, rejectionReasons] = await Promise.all([
      query(
        `SELECT DATE_FORMAT(application_date, '%Y-%m') AS month, COUNT(*) AS count
         FROM applications
         WHERE user_id = ?
         GROUP BY DATE_FORMAT(application_date, '%Y-%m')
         ORDER BY month ASC`,
        [userId]
      ),
      query(
        `SELECT status, COUNT(*) AS count
         FROM applications
         WHERE user_id = ?
         GROUP BY status
         ORDER BY count DESC`,
        [userId]
      ),
      query(
        `SELECT position_title AS role, COUNT(*) AS count
         FROM applications
         WHERE user_id = ?
         GROUP BY position_title
         ORDER BY count DESC
         LIMIT 8`,
        [userId]
      ),
      query(
        `SELECT
           COUNT(*) AS total_applied,
           SUM(CASE WHEN status IN ('Assessment', 'Technical Interview', 'HR Interview', 'Offer') THEN 1 ELSE 0 END) AS reached_assessment_or_interview,
           SUM(CASE WHEN status IN ('Technical Interview', 'HR Interview', 'Offer') THEN 1 ELSE 0 END) AS reached_interview,
           SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers
         FROM applications
         WHERE user_id = ? AND status NOT IN ('Interested', 'Shortlisted', 'Ready to Apply')`,
        [userId]
      ),
      query(
        `SELECT category, COUNT(*) AS count
         FROM rejection_reasons
         WHERE user_id = ?
         GROUP BY category
         ORDER BY count DESC`,
        [userId]
      ),
    ]);

    return sendSuccess(res, {
      byMonth,
      byStatus,
      byRole,
      conversion: conversionRows[0] || {
        total_applied: 0,
        reached_assessment_or_interview: 0,
        reached_interview: 0,
        offers: 0,
      },
      rejectionReasons,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getSkillAnalytics(req, res, next) {
  try {
    const userId = req.user.id;

    const [profileRows, demandRows, userSkills] = await Promise.all([
      query('SELECT preferred_roles FROM candidate_profiles WHERE user_id = ? LIMIT 1', [userId]),
      query(
        `SELECT s.id AS skill_id, s.name, s.category, COUNT(DISTINCT js.job_id) AS job_count,
                SUM(CASE WHEN js.requirement_type = 'required' THEN 1 ELSE 0 END) AS required_count
         FROM job_skills js
         JOIN skills s ON s.id = js.skill_id
         JOIN jobs j ON j.id = js.job_id
         WHERE (j.user_id = ? OR j.user_id IS NULL)
         GROUP BY s.id, s.name, s.category
         ORDER BY job_count DESC, required_count DESC`,
        [userId]
      ),
      query(
        `SELECT cs.skill_id, s.name, cs.proficiency_level
         FROM candidate_skills cs
         JOIN skills s ON s.id = cs.skill_id
         WHERE cs.user_id = ?`,
        [userId]
      ),
    ]);

    const userSkillMap = new Map(userSkills.map((u) => [u.skill_id, u.proficiency_level]));
    const maxCount = demandRows.length > 0 ? Number(demandRows[0].job_count) : 0;

    // Also compute demand for user's preferred roles if specified
    const preferredRolesRaw = profileRows[0]?.preferred_roles || '';
    const preferredRoleTerms = preferredRolesRaw
      .split(/[,;/]+/)
      .map((r) => r.trim())
      .filter(Boolean);

    let preferredRoleSkillNames = new Set();
    if (preferredRoleTerms.length > 0) {
      const likeClauses = preferredRoleTerms.map(() => 'j.title LIKE ?').join(' OR ');
      const likeParams = preferredRoleTerms.map((term) => `%${term}%`);
      const prefRows = await query(
        `SELECT DISTINCT s.name
         FROM job_skills js
         JOIN skills s ON s.id = js.skill_id
         JOIN jobs j ON j.id = js.job_id
         WHERE (j.user_id = ? OR j.user_id IS NULL) AND (${likeClauses})`,
        [userId, ...likeParams]
      );
      preferredRoleSkillNames = new Set(prefRows.map((r) => r.name));
    }

    const tracker = demandRows.map((row) => {
      const count = Number(row.job_count);
      const demandBand =
        maxCount <= 1
          ? 'Recorded'
          : count >= Math.ceil(maxCount * 0.66)
            ? 'High'
            : count >= Math.ceil(maxCount * 0.33)
              ? 'Medium'
              : 'Low';

      const userLevel = userSkillMap.get(row.skill_id) || 'Missing';
      let recommendation = 'Maintain';
      if (userLevel === 'Missing') {
        recommendation = demandBand === 'High' ? 'Learn Priority' : 'Consider Learning';
      } else if (userLevel === 'Beginner') {
        recommendation = 'Improve';
      } else if (userLevel === 'Intermediate') {
        recommendation = demandBand === 'High' ? 'Practice' : 'Improve';
      }

      return {
        skill_id: row.skill_id,
        name: row.name,
        category: row.category,
        job_count: count,
        required_count: Number(row.required_count),
        demand: demandBand,
        your_level: userLevel,
        recommendation,
        matches_preferred_role: preferredRoleSkillNames.has(row.name),
      };
    });

    return sendSuccess(res, {
      skillsTracker: tracker,
      presentSkills: tracker.filter((s) => s.your_level !== 'Missing'),
      missingSkills: tracker.filter((s) => s.your_level === 'Missing'),
      preferredRoleSkills: tracker.filter((s) => s.matches_preferred_role),
    });
  } catch (error) {
    return next(error);
  }
}
