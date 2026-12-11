/**
 * CareerPilot Fresher Eligibility Analyzer & Job Risk Verification Engine
 *
 * Weighting Formula (Transparent & Configurable):
 *   - Skills compatibility: 50%
 *   - Experience eligibility: 25%
 *   - Location compatibility: 15%
 *   - Technology compatibility: 10%
 *
 * Rules:
 *   - Missing job requirements are never treated as confirmed mismatches.
 *   - Required skills and preferred skills are evaluated separately.
 *   - Incomplete job records yield "Insufficient Information" rather than rejection.
 *   - Scores express requirement alignment only, never hiring probability.
 */

const TECH_CATEGORIES = new Set([
  'Programming Languages',
  'Frontend',
  'Backend',
  'Database',
  'Frameworks',
  'Testing',
  'Cloud and DevOps',
  'Tools',
]);

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim();
}

function splitCsv(value) {
  return String(value || '')
    .split(/[,;/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Evaluates candidate eligibility and returns transparent component scores and reasons.
 */
export function evaluateEligibility({ profile, candidateSkills, job, jobSkills }) {
  const safeProfile = profile || {};
  const safeCandidateSkills = Array.isArray(candidateSkills) ? candidateSkills : [];
  const safeJobSkills = Array.isArray(jobSkills) ? jobSkills : [];

  const candidateSkillMap = new Map();
  for (const cs of safeCandidateSkills) {
    candidateSkillMap.set(normalizeText(cs.name), cs);
  }

  const requiredSkills = safeJobSkills.filter((s) => s.requirement_type === 'required');
  const preferredSkills = safeJobSkills.filter((s) => s.requirement_type === 'preferred');

  // 1. Skill Match Analysis (50% weight)
  const matchingSkills = [];
  const partialSkills = [];
  const missingRequiredSkills = [];
  const missingPreferredSkills = [];

  for (const reqSkill of requiredSkills) {
    const match = candidateSkillMap.get(normalizeText(reqSkill.name));
    if (match) {
      if (match.proficiency_level === 'Beginner') {
        partialSkills.push({
          name: reqSkill.name,
          category: reqSkill.category,
          requirementType: 'required',
          candidateLevel: match.proficiency_level,
          reason: 'Listed at Beginner proficiency; practical reinforcement recommended.',
        });
      } else {
        matchingSkills.push({
          name: reqSkill.name,
          category: reqSkill.category,
          requirementType: 'required',
          candidateLevel: match.proficiency_level,
        });
      }
    } else {
      missingRequiredSkills.push({
        name: reqSkill.name,
        category: reqSkill.category,
        requirementType: 'required',
      });
    }
  }

  for (const prefSkill of preferredSkills) {
    const match = candidateSkillMap.get(normalizeText(prefSkill.name));
    if (match) {
      matchingSkills.push({
        name: prefSkill.name,
        category: prefSkill.category,
        requirementType: 'preferred',
        candidateLevel: match.proficiency_level,
      });
    } else {
      missingPreferredSkills.push({
        name: prefSkill.name,
        category: prefSkill.category,
        requirementType: 'preferred',
      });
    }
  }

  let skillsRatio = null;
  let skillsExplanation = '';
  if (requiredSkills.length === 0 && preferredSkills.length === 0) {
    skillsRatio = 0.75; // Neutral baseline when job does not specify structured skills
    skillsExplanation =
      'No structured required or preferred skills were listed on this job record, so skill alignment cannot be penalized.';
  } else if (requiredSkills.length > 0) {
    const reqMatchedCount = matchingSkills.filter((s) => s.requirementType === 'required').length;
    const reqPartialCount = partialSkills.length;
    const reqScore = (reqMatchedCount + reqPartialCount * 0.65) / requiredSkills.length;
    const prefMatchedCount = matchingSkills.filter((s) => s.requirementType === 'preferred').length;
    const prefScore = preferredSkills.length > 0 ? prefMatchedCount / preferredSkills.length : 1;
    skillsRatio = reqScore * 0.8 + prefScore * 0.2;
    skillsExplanation = `Matched ${reqMatchedCount} of ${requiredSkills.length} required skills (${reqPartialCount} at Beginner level) and ${prefMatchedCount} of ${preferredSkills.length} preferred skills.`;
  } else {
    const prefMatchedCount = matchingSkills.length;
    skillsRatio = Math.min(1, 0.5 + (prefMatchedCount / preferredSkills.length) * 0.5);
    skillsExplanation = `Job lists only preferred skills (${prefMatchedCount} of ${preferredSkills.length} matched).`;
  }

  const skillsScore = Math.round(skillsRatio * 50);

  // 2. Experience Eligibility (25% weight)
  const candidateExpMonths = Number(safeProfile.experience_months ?? 0);
  const jobMinExp = job.min_experience_months !== null && job.min_experience_months !== undefined
    ? Number(job.min_experience_months)
    : null;
  const jobMaxExp = job.max_experience_months !== null && job.max_experience_months !== undefined
    ? Number(job.max_experience_months)
    : null;

  let experienceRatio = 0.75;
  let experienceStatus = 'Not Specified';
  let experienceExplanation = '';

  if (jobMinExp === null && !job.experience_text) {
    experienceRatio = 0.75;
    experienceStatus = 'Insufficient Information';
    experienceExplanation =
      'The job record does not specify a minimum experience requirement. Consider confirming fresher eligibility with the recruiter.';
  } else if (jobMinExp === null && job.experience_text) {
    const expTextLower = normalizeText(job.experience_text);
    if (expTextLower.includes('fresher') || expTextLower.includes('0')) {
      experienceRatio = 1;
      experienceStatus = 'Matches Requirement';
      experienceExplanation = `Job experience note ("${job.experience_text}") indicates entry-level / fresher eligibility.`;
    } else {
      experienceRatio = 0.6;
      experienceStatus = 'Needs Clarification';
      experienceExplanation = `Experience text is "${job.experience_text}" without numeric months; verify exact minimum requirement.`;
    }
  } else if (candidateExpMonths >= jobMinExp) {
    if (jobMaxExp !== null && candidateExpMonths > jobMaxExp + 24) {
      experienceRatio = 0.75;
      experienceStatus = 'Above Stated Range';
      experienceExplanation = `Your profile shows ${candidateExpMonths} months of experience, which exceeds the stated ${jobMinExp}–${jobMaxExp} months range.`;
    } else {
      experienceRatio = 1;
      experienceStatus = 'Matches Requirement';
      experienceExplanation = `Your ${candidateExpMonths} months of experience meets the stated minimum requirement of ${jobMinExp} months.`;
    }
  } else {
    const gap = jobMinExp - candidateExpMonths;
    if (gap <= 6) {
      experienceRatio = 0.55;
      experienceStatus = 'Close to Requirement';
      experienceExplanation = `Job asks for ${jobMinExp} months minimum; your profile lists ${candidateExpMonths} months (${gap} months gap).`;
    } else {
      experienceRatio = 0.1;
      experienceStatus = 'Below Requirement';
      experienceExplanation = `Job asks for ${jobMinExp} months minimum experience, while your profile currently shows ${candidateExpMonths} months.`;
    }
  }

  const experienceScore = Math.round(experienceRatio * 25);

  // 3. Location Compatibility (15% weight)
  const jobLocation = normalizeText(job.location);
  const jobWorkMode = normalizeText(job.work_mode);
  const candidateCity = normalizeText(safeProfile.city);
  const candidatePreferredLocs = splitCsv(safeProfile.preferred_locations).map(normalizeText);
  const candidateWorkMode = normalizeText(safeProfile.work_mode);

  let locationRatio = 0.7;
  let locationExplanation = '';

  if (jobWorkMode === 'remote') {
    locationRatio = 1;
    locationExplanation = 'Role is marked Remote, making it location-compatible.';
  } else if (!jobLocation) {
    locationRatio = 0.75;
    locationExplanation = 'Job location is not specified; not treated as a mismatch.';
  } else if (
    (candidateCity && jobLocation.includes(candidateCity)) ||
    candidatePreferredLocs.some((loc) => jobLocation.includes(loc) || loc.includes(jobLocation))
  ) {
    locationRatio = 1;
    locationExplanation = `Job location ("${job.location}") matches your city or preferred locations.`;
  } else if (!candidateCity && candidatePreferredLocs.length === 0) {
    locationRatio = 0.7;
    locationExplanation = 'Add your current city or preferred job locations in My Profile for exact location matching.';
  } else if (candidateWorkMode && jobWorkMode && candidateWorkMode === jobWorkMode) {
    locationRatio = 0.65;
    locationExplanation = `Location ("${job.location}") differs from your preferred cities, though work mode (${job.work_mode}) aligns.`;
  } else {
    locationRatio = 0.35;
    locationExplanation = `Job location ("${job.location}") is outside your listed city/preferred locations.`;
  }

  const locationScore = Math.round(locationRatio * 15);

  // 4. Technology Compatibility (10% weight)
  const jobTechSkills = safeJobSkills.filter((s) => TECH_CATEGORIES.has(s.category));
  const candidateTechSkills = safeCandidateSkills.filter((s) => TECH_CATEGORIES.has(s.category));
  let techRatio = 0.75;
  let techExplanation = '';

  if (jobTechSkills.length === 0) {
    techRatio = 0.75;
    techExplanation = 'No specific technical stack tags listed on this job record.';
  } else {
    const matchedTech = jobTechSkills.filter((s) => candidateSkillMap.has(normalizeText(s.name)));
    const sameCategoryMatches = jobTechSkills.filter(
      (s) =>
        !candidateSkillMap.has(normalizeText(s.name)) &&
        candidateTechSkills.some((cs) => cs.category === s.category)
    );
    techRatio = Math.min(
      1,
      (matchedTech.length + sameCategoryMatches.length * 0.4) / jobTechSkills.length
    );
    techExplanation = `${matchedTech.length} exact technical stack matches and ${sameCategoryMatches.length} related category overlaps out of ${jobTechSkills.length} technical requirements.`;
  }

  const technologyScore = Math.round(techRatio * 10);

  // Check Graduation Year & Education metadata (informational checks, not automatic rejection if missing)
  const graduationYearCheck = (() => {
    const gradYear = safeProfile.graduation_year ? Number(safeProfile.graduation_year) : null;
    if (!job.graduation_year_min && !job.graduation_year_max) {
      return { status: 'Not Specified', detail: 'No graduation-year restriction stated.' };
    }
    if (!gradYear) {
      return {
        status: 'Profile Incomplete',
        detail: `Job specifies graduation window ${job.graduation_year_min || 'Any'}–${job.graduation_year_max || 'Any'}; add your graduation year in My Profile.`,
      };
    }
    const minOk = !job.graduation_year_min || gradYear >= Number(job.graduation_year_min);
    const maxOk = !job.graduation_year_max || gradYear <= Number(job.graduation_year_max);
    return minOk && maxOk
      ? { status: 'Matches', detail: `Graduation year ${gradYear} falls within ${job.graduation_year_min || 'Any'}–${job.graduation_year_max || 'Any'}.` }
      : { status: 'Outside Stated Window', detail: `Graduation year ${gradYear} is outside ${job.graduation_year_min || 'Any'}–${job.graduation_year_max || 'Any'}.` };
  })();

  const employmentTypeCheck = (() => {
    if (!safeProfile.preferred_employment_type || !job.employment_type) {
      return { status: 'Neutral', detail: `Job employment type is ${job.employment_type || 'Unspecified'}.` };
    }
    return normalizeText(safeProfile.preferred_employment_type) === normalizeText(job.employment_type)
      ? { status: 'Matches', detail: `Matches your preferred employment type (${job.employment_type}).` }
      : { status: 'Different', detail: `Job is ${job.employment_type}; your profile prefers ${safeProfile.preferred_employment_type}.` };
  })();

  const overallScore = Math.min(100, skillsScore + experienceScore + locationScore + technologyScore);

  // Determine Eligibility Result & Recommendation honestly
  const hasInsufficientJobInfo =
    safeJobSkills.length === 0 && jobMinExp === null && !job.experience_text;
  const hasInsufficientProfileInfo = safeCandidateSkills.length === 0;

  let eligibilityResult = 'Possibly Eligible';
  let recommendation = 'Apply after improving specific skills';

  if (hasInsufficientJobInfo || hasInsufficientProfileInfo) {
    eligibilityResult = 'Insufficient Information';
    recommendation = 'Contact recruiter for clarification';
  } else if (experienceStatus === 'Below Requirement' && jobMinExp - candidateExpMonths > 6) {
    eligibilityResult = 'Not Eligible';
    recommendation = 'Skip this opportunity';
  } else if (graduationYearCheck.status === 'Outside Stated Window') {
    eligibilityResult = 'Not Eligible';
    recommendation = 'Skip this opportunity';
  } else if (missingRequiredSkills.length === 0 && experienceRatio >= 0.75 && overallScore >= 72) {
    eligibilityResult = 'Eligible';
    recommendation = 'Apply';
  } else if (missingRequiredSkills.length <= 2 && overallScore >= 52) {
    eligibilityResult = 'Possibly Eligible';
    recommendation =
      missingRequiredSkills.length > 0
        ? 'Apply after improving specific skills'
        : 'Contact recruiter for clarification';
  } else if (overallScore < 45) {
    eligibilityResult = 'Not Eligible';
    recommendation = 'Skip this opportunity';
  }

  return {
    overallScore,
    eligibilityResult,
    recommendation,
    formulaDisclaimer:
      'Score reflects transparent requirement alignment (Skills 50%, Experience 25%, Location 15%, Technology 10%) and is a planning guide, not a hiring probability.',
    components: {
      skills: { weight: 50, score: skillsScore, explanation: skillsExplanation },
      experience: { weight: 25, score: experienceScore, status: experienceStatus, explanation: experienceExplanation },
      location: { weight: 15, score: locationScore, explanation: locationExplanation },
      technology: { weight: 10, score: technologyScore, explanation: techExplanation },
    },
    skillMatch: {
      matching: matchingSkills,
      partial: partialSkills,
      missingRequired: missingRequiredSkills,
      missingPreferred: missingPreferredSkills,
    },
    additionalChecks: {
      educationRequirement: job.education_requirement || 'Not specified',
      graduationYear: graduationYearCheck,
      employmentType: employmentTypeCheck,
    },
  };
}

/**
 * Evaluates job posting completeness and informational risk indicators.
 * Never labels an employer fraudulent without evidence; provides transparent reasons and disclaimer.
 */
export function evaluateJobRiskIndicators({ job, duplicateCount = 0 }) {
  const warnings = [];
  const missingFields = [];
  const presentSignals = [];

  if (job.company_name && job.company_name.trim()) {
    presentSignals.push('Company name is provided.');
  } else {
    missingFields.push('Company name is missing.');
  }

  if (job.company_website && job.company_website.trim()) {
    presentSignals.push('Company website URL is recorded.');
  } else {
    missingFields.push('Company website is not provided.');
  }

  if (job.recruiter_info && job.recruiter_info.trim()) {
    presentSignals.push('Recruiter or hiring team contact info is included.');
  } else {
    missingFields.push('Recruiter contact details are not listed.');
  }

  if (job.apply_url && job.apply_url.trim()) {
    try {
      const parsed = new URL(job.apply_url);
      if (parsed.protocol === 'https:') {
        presentSignals.push('Application link uses HTTPS.');
      } else {
        warnings.push('Application URL does not use HTTPS encryption.');
      }
    } catch {
      warnings.push('Application URL format appears invalid.');
    }
  } else {
    missingFields.push('Direct application URL is missing.');
  }

  if (!job.description || job.description.trim().length < 100) {
    missingFields.push('Job description is very brief (< 100 characters), limiting requirement clarity.');
  } else {
    presentSignals.push('Detailed job description is present.');
  }

  if (job.min_experience_months === null && !job.experience_text) {
    missingFields.push('Experience requirement is not explicitly stated.');
  } else {
    presentSignals.push('Experience requirement is stated.');
  }

  if (!job.salary_disclosed && !job.salary_min && !job.salary_max) {
    missingFields.push('Salary or compensation range is not disclosed.');
  } else {
    presentSignals.push('Compensation details are disclosed.');
  }

  if (!job.posted_date) {
    missingFields.push('Posting date is missing, making freshness harder to verify.');
  } else {
    const postedAgeDays = Math.floor(
      (Date.now() - new Date(job.posted_date).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (postedAgeDays > 60) {
      warnings.push(`Job posting date is ${postedAgeDays} days old and may be expired.`);
    } else {
      presentSignals.push('Posting date is recent.');
    }
  }

  if (duplicateCount > 0) {
    warnings.push(`Found ${duplicateCount} similar job record(s) with matching title and company.`);
  }

  // Scan text & explicit flags for payment or sensitive PII indicators
  const combinedText = `${job.title || ''} ${job.description || ''} ${job.recruiter_info || ''}`.toLowerCase();
  const paymentKeywords = ['registration fee', 'security deposit', 'training fee', 'pay to apply', 'processing fee'];
  const sensitiveKeywords = ['aadhaar', 'pan card copy', 'bank pin', 'otp', 'credit card', 'passport number'];

  if (job.asks_for_payment || paymentKeywords.some((kw) => combinedText.includes(kw))) {
    warnings.push(
      'Contains mention or flag of an upfront payment, deposit, or fee. Legitimate employers rarely charge candidates to apply.'
    );
  }

  if (job.asks_sensitive_info || sensitiveKeywords.some((kw) => combinedText.includes(kw))) {
    warnings.push(
      'Contains mention or flag requesting sensitive personal identity or financial details before formal onboarding.'
    );
  }

  let status = 'Information Complete';
  if (warnings.length > 0) {
    const hasHighRiskFlag =
      job.asks_for_payment ||
      job.asks_sensitive_info ||
      paymentKeywords.some((kw) => combinedText.includes(kw)) ||
      sensitiveKeywords.some((kw) => combinedText.includes(kw));
    status = hasHighRiskFlag ? 'Potential Risk Indicators' : 'Needs Verification';
  } else if (missingFields.length >= 3) {
    status = 'Information Missing';
  } else if (missingFields.length > 0) {
    status = 'Needs Verification';
  }

  return {
    status,
    warnings,
    missingFields,
    presentSignals,
    disclaimer:
      'CareerPilot provides informational risk indicators. It does not guarantee that a job or employer is genuine.',
  };
}
