import { query } from '../config/db.js';
import {
  buildClaudeCareerPrompt,
  importedAiAnalysisSchema,
  SAMPLE_AI_RESPONSE,
} from '../services/aiPromptService.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function getSampleFormat(_req, res) {
  return sendSuccess(res, { sample: SAMPLE_AI_RESPONSE });
}

export async function listAnalyses(req, res, next) {
  try {
    const rows = await query(
      `SELECT a.id, a.job_id, a.application_id, a.resume_id, a.generated_prompt,
              a.parsed_analysis_json, a.compatibility_summary, a.eligibility_assessment, a.created_at,
              j.title AS job_title, j.company_name AS company_name
       FROM ai_analysis a
       LEFT JOIN jobs j ON j.id = a.job_id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    return sendSuccess(res, { analyses: rows });
  } catch (error) {
    return next(error);
  }
}

export async function generatePrompt(req, res, next) {
  try {
    const { job_id, application_id, resume_id } = req.validatedBody;

    let targetJobId = job_id || null;
    if (!targetJobId && application_id) {
      const appRows = await query(
        'SELECT job_id, company_name, position_title FROM applications WHERE id = ? AND user_id = ? LIMIT 1',
        [application_id, req.user.id]
      );
      if (!appRows.length) {
        return sendError(res, 'Application not found.', 404);
      }
      targetJobId = appRows[0].job_id;
    }

    if (!targetJobId) {
      return sendError(res, 'Please select a job record to generate a preparation prompt.', 400);
    }

    const [profileRows, candidateSkills, jobRows, jobSkills, resumeRows] = await Promise.all([
      query('SELECT * FROM candidate_profiles WHERE user_id = ? LIMIT 1', [req.user.id]),
      query(
        `SELECT s.name, s.category, cs.proficiency_level, cs.years_experience
         FROM candidate_skills cs
         JOIN skills s ON s.id = cs.skill_id
         WHERE cs.user_id = ?`,
        [req.user.id]
      ),
      query('SELECT * FROM jobs WHERE id = ? AND (user_id = ? OR user_id IS NULL) LIMIT 1', [
        targetJobId,
        req.user.id,
      ]),
      query(
        `SELECT s.name, s.category, js.requirement_type
         FROM job_skills js
         JOIN skills s ON s.id = js.skill_id
         WHERE js.job_id = ?`,
        [targetJobId]
      ),
      resume_id
        ? query(
            'SELECT id, title, role_category, description, original_filename FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
            [resume_id, req.user.id]
          )
        : Promise.resolve([]),
    ]);

    if (!jobRows.length) {
      return sendError(res, 'Job record not found.', 404);
    }

    const prompt = buildClaudeCareerPrompt({
      profile: profileRows[0] || {},
      skills: candidateSkills,
      job: jobRows[0],
      jobSkills,
      resume: resumeRows[0] || null,
    });

    return sendSuccess(res, {
      prompt,
      job: jobRows[0],
      sampleResponse: SAMPLE_AI_RESPONSE,
    });
  } catch (error) {
    return next(error);
  }
}

export async function importAnalysis(req, res, next) {
  try {
    const { job_id, application_id, resume_id, generated_prompt, raw_response_json } = req.validatedBody;

    let parsedJson;
    try {
      const cleaned = raw_response_json
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      parsedJson = JSON.parse(cleaned);
    } catch {
      return sendError(
        res,
        'The pasted AI response is not valid JSON. Ensure Claude returned JSON matching the example format.',
        400,
        { code: 'INVALID_JSON' }
      );
    }

    const validated = importedAiAnalysisSchema.safeParse(parsedJson);
    if (!validated.success) {
      const firstIssue = validated.error.issues[0];
      return sendError(
        res,
        `JSON structure validation failed at "${firstIssue?.path?.join('.') || 'root'}": ${firstIssue?.message}`,
        400,
        {
          code: 'INVALID_ANALYSIS_SCHEMA',
          errors: validated.error.issues,
        }
      );
    }

    const analysisData = validated.data;

    const result = await query(
      `INSERT INTO ai_analysis (
        user_id, job_id, application_id, resume_id, generated_prompt,
        raw_response_json, parsed_analysis_json, compatibility_summary, eligibility_assessment
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        job_id || null,
        application_id || null,
        resume_id || null,
        generated_prompt || '',
        raw_response_json,
        JSON.stringify(analysisData),
        analysisData.compatibility_analysis.summary,
        analysisData.eligibility_assessment.verdict,
      ]
    );

    const savedRows = await query(
      `SELECT a.*, j.title AS job_title, j.company_name AS company_name
       FROM ai_analysis a
       LEFT JOIN jobs j ON j.id = a.job_id
       WHERE a.id = ?`,
      [result.insertId]
    );

    return sendCreated(res, { analysis: savedRows[0] }, 'AI career analysis validated and saved.');
  } catch (error) {
    return next(error);
  }
}
