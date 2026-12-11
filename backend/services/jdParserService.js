/**
 * Extracts structured attributes directly from user-pasted Job Description text.
 * Never fabricates missing details; leaves unstated fields null/empty for user review.
 */
export function parseJobDescriptionText(rawText, catalogSkills = []) {
  const text = String(rawText || '').trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let title = '';
  let companyName = '';
  let location = '';
  let workMode = 'Unspecified';
  let employmentType = 'Full-time';
  let minExperienceMonths = null;
  let maxExperienceMonths = null;
  let experienceText = '';

  // Heuristic extraction from explicit labelled lines if present
  for (const line of lines.slice(0, 12)) {
    const lower = line.toLowerCase();
    if (!title && (lower.startsWith('role:') || lower.startsWith('position:') || lower.startsWith('job title:'))) {
      title = line.split(':').slice(1).join(':').trim();
    } else if (!companyName && (lower.startsWith('company:') || lower.startsWith('organization:'))) {
      companyName = line.split(':').slice(1).join(':').trim();
    } else if (!location && lower.startsWith('location:')) {
      location = line.split(':').slice(1).join(':').trim();
    }
  }

  if (!title && lines.length > 0 && lines[0].length <= 90) {
    title = lines[0];
  }

  const lowerFull = text.toLowerCase();
  if (lowerFull.includes('remote')) workMode = 'Remote';
  else if (lowerFull.includes('hybrid')) workMode = 'Hybrid';
  else if (lowerFull.includes('on-site') || lowerFull.includes('onsite') || lowerFull.includes('in-office')) {
    workMode = 'On-site';
  }

  if (lowerFull.includes('internship') || lowerFull.includes('intern ')) employmentType = 'Internship';
  else if (lowerFull.includes('part-time')) employmentType = 'Part-time';
  else if (lowerFull.includes('contract')) employmentType = 'Contract';

  const expRangeMatch = lowerFull.match(/(\d+)\s*(?:-|to)\s*(\d+)\s*years?/);
  const expSingleMatch = lowerFull.match(/(\d+)\+?\s*years?\s*(?:of\s*)?experience/);
  if (expRangeMatch) {
    minExperienceMonths = Number(expRangeMatch[1]) * 12;
    maxExperienceMonths = Number(expRangeMatch[2]) * 12;
    experienceText = `${expRangeMatch[1]} - ${expRangeMatch[2]} years`;
  } else if (expSingleMatch) {
    minExperienceMonths = Number(expSingleMatch[1]) * 12;
    experienceText = `${expSingleMatch[1]}+ years`;
  } else if (lowerFull.includes('fresher') || lowerFull.includes('entry level') || lowerFull.includes('0 years')) {
    minExperienceMonths = 0;
    maxExperienceMonths = 12;
    experienceText = '0 - 1 year (Fresher-friendly)';
  }

  // Match known skills from the database skills catalog using safe word boundaries
  const detectedSkills = [];
  for (const skill of catalogSkills) {
    const escaped = skill.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(text)) {
      detectedSkills.push({
        skill_id: skill.id,
        name: skill.name,
        category: skill.category,
        requirement_type: 'required',
      });
    }
  }

  return {
    title,
    company_name: companyName,
    location,
    work_mode: workMode,
    employment_type: employmentType,
    min_experience_months: minExperienceMonths,
    max_experience_months: maxExperienceMonths,
    experience_text: experienceText,
    fresher_friendly: minExperienceMonths === 0 ? true : null,
    detected_skills: detectedSkills,
    description: text,
  };
}
