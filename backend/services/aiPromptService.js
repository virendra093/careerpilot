import { z } from 'zod';

/**
 * Strict schema for validating JSON responses imported from Claude.ai or another external LLM.
 */
export const importedAiAnalysisSchema = z.object({
  compatibility_analysis: z.object({
    summary: z.string().min(10, 'compatibility_analysis.summary is required.'),
    strengths: z.array(z.string()).default([]),
    gaps_and_risks: z.array(z.string()).default([]),
  }),
  eligibility_assessment: z.object({
    verdict: z.enum(['Eligible', 'Possibly Eligible', 'Not Eligible', 'Insufficient Information']),
    reasoning: z.string().min(5, 'eligibility_assessment.reasoning is required.'),
  }),
  matching_skills: z.array(z.string()).default([]),
  missing_skills: z.array(z.string()).default([]),
  resume_improvement_suggestions: z.array(z.string()).default([]),
  project_relevance_suggestions: z.array(z.string()).default([]),
  technical_interview_questions: z
    .array(
      z.object({
        question: z.string(),
        focus_area: z.string().optional().default('Core Concept'),
        what_interviewer_looks_for: z.string().optional().default(''),
      })
    )
    .default([]),
  hr_interview_questions: z
    .array(
      z.object({
        question: z.string(),
        guidance: z.string().optional().default(''),
      })
    )
    .default([]),
  customized_application_message: z.string().min(10, 'customized_application_message is required.'),
  learning_roadmap: z
    .array(
      z.object({
        skill: z.string(),
        priority: z.enum(['High', 'Medium', 'Low']).default('Medium'),
        action_steps: z.array(z.string()).min(1),
      })
    )
    .default([]),
});

export const SAMPLE_AI_RESPONSE = {
  compatibility_analysis: {
    summary:
      'Your core Java, SQL, and Git skills match the primary backend expectations. Adding hands-on Spring Boot and unit testing examples will strengthen your readiness.',
    strengths: [
      'Demonstrated relational database experience with MySQL',
      'Core Java and REST API foundations match entry-level requirements',
    ],
    gaps_and_risks: [
      'Spring Boot is listed as preferred and is not yet in your skill profile',
    ],
  },
  eligibility_assessment: {
    verdict: 'Eligible',
    reasoning:
      'The role accepts 0 to 1 year of experience and your graduation year matches the stated eligibility window.',
  },
  matching_skills: ['Java', 'MySQL', 'REST APIs', 'Git'],
  missing_skills: ['Spring Boot', 'JUnit'],
  resume_improvement_suggestions: [
    'Highlight parameterized SQL query optimization and REST API endpoints in your top project bullet points.',
    'Move your Backend API project ahead of coursework summaries.',
  ],
  project_relevance_suggestions: [
    'Emphasize how you structured database foreign keys, transactions, and input validation in your academic or personal backend project.',
  ],
  technical_interview_questions: [
    {
      question: 'How do parameterized SQL queries prevent SQL injection compared to string concatenation?',
      focus_area: 'Database Security',
      what_interviewer_looks_for: 'Clear explanation of prepared statements separating SQL structure from bound parameter values.',
    },
    {
      question: 'Explain the difference between PUT and PATCH in RESTful APIs.',
      focus_area: 'REST APIs',
      what_interviewer_looks_for: 'Understanding of idempotency and full vs partial resource updates.',
    },
  ],
  hr_interview_questions: [
    {
      question: 'Why are you interested in a backend engineering role as a fresher?',
      guidance: 'Connect your genuine interest in data modeling and API reliability to a real project you built.',
    },
  ],
  customized_application_message:
    'Hello Hiring Team, I am a Computer Science graduate with hands-on project experience in Java, REST APIs, and MySQL relational schema design. I noticed your Junior Backend Engineer role emphasizes clean SQL practices and API reliability, which align directly with the systems I have built. I would welcome the opportunity to interview for this position.',
  learning_roadmap: [
    {
      skill: 'Spring Boot',
      priority: 'High',
      action_steps: [
        'Build a small 3-endpoint CRUD service connected to MySQL',
        'Practice dependency injection and request validation',
      ],
    },
  ],
};

/**
 * Builds a strict, grounded prompt for Claude.ai (or another external assistant)
 * without fabricating candidate experience or skills.
 */
export function buildClaudeCareerPrompt({ profile, skills, job, jobSkills, resume }) {
  const safeProfile = profile || {};
  const requiredSkills = (jobSkills || [])
    .filter((s) => s.requirement_type === 'required')
    .map((s) => s.name);
  const preferredSkills = (jobSkills || [])
    .filter((s) => s.requirement_type === 'preferred')
    .map((s) => s.name);

  const candidateData = {
    full_name: safeProfile.full_name || 'Not provided',
    education: {
      degree: safeProfile.graduation_degree || 'Not provided',
      branch: safeProfile.branch || 'Not provided',
      graduation_year: safeProfile.graduation_year || 'Not provided',
      cgpa_or_percentage: safeProfile.cgpa_percentage || 'Not provided',
    },
    experience_months: Number(safeProfile.experience_months ?? 0),
    is_fresher: Boolean(safeProfile.is_fresher ?? true),
    preferred_roles: safeProfile.preferred_roles || 'Not provided',
    summary: safeProfile.summary || 'Not provided',
    verified_skills: (skills || []).map((s) => ({
      name: s.name,
      category: s.category,
      proficiency: s.proficiency_level,
      years_experience: Number(s.years_experience ?? 0),
    })),
    selected_resume: resume
      ? {
          title: resume.title,
          role_category: resume.role_category,
          description: resume.description || 'No description provided',
          filename: resume.original_filename,
        }
      : 'No resume selected',
  };

  const jobData = {
    title: job.title,
    company: job.company_name,
    location: job.location || 'Not specified',
    work_mode: job.work_mode || 'Unspecified',
    employment_type: job.employment_type || 'Full-time',
    experience_requirement: job.experience_text || `${job.min_experience_months ?? 'Unspecified'} months`,
    required_skills: requiredSkills,
    preferred_skills: preferredSkills,
    description: job.description,
  };

  return `You are an honest, practical technical career coach helping a candidate prepare for a job application.

STRICT INTEGRITY RULES:
1. NEVER invent candidate work experience, job titles, degrees, or certifications that are not present below.
2. NEVER add technical skills that are not listed in the candidate's verified_skills array.
3. NEVER fabricate metrics, achievements, or past project results.
4. Base every gap and recommendation strictly on the provided candidate and job data.
5. Return ONLY valid JSON (no markdown fences, no commentary outside JSON) matching the exact schema below.

CANDIDATE DATA:
${JSON.stringify(candidateData, null, 2)}

TARGET JOB DATA:
${JSON.stringify(jobData, null, 2)}

REQUIRED OUTPUT JSON SCHEMA:
{
  "compatibility_analysis": {
    "summary": "string",
    "strengths": ["string"],
    "gaps_and_risks": ["string"]
  },
  "eligibility_assessment": {
    "verdict": "Eligible | Possibly Eligible | Not Eligible | Insufficient Information",
    "reasoning": "string"
  },
  "matching_skills": ["string"],
  "missing_skills": ["string"],
  "resume_improvement_suggestions": ["string"],
  "project_relevance_suggestions": ["string"],
  "technical_interview_questions": [
    {
      "question": "string",
      "focus_area": "string",
      "what_interviewer_looks_for": "string"
    }
  ],
  "hr_interview_questions": [
    {
      "question": "string",
      "guidance": "string"
    }
  ],
  "customized_application_message": "string",
  "learning_roadmap": [
    {
      "skill": "string",
      "priority": "High | Medium | Low",
      "action_steps": ["string"]
    }
  ]
}`;
}
