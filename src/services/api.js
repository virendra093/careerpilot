import axios from 'axios';

let authTokenInMemory = null;
let uiPreviewModeInMemory = false;

export function setAuthToken(token) {
  authTokenInMemory = token || null;
}

export function getAuthToken() {
  return authTokenInMemory;
}

export function setUiPreviewMode(enabled) {
  uiPreviewModeInMemory = Boolean(enabled);
}

export function isUiPreviewMode() {
  return uiPreviewModeInMemory;
}

/**
 * Honest empty-state responses for GET requests when exploring the frontend UI
 * without an active MySQL / TiDB Cloud connection. Never returns fake saved records.
 */
function buildEmptyPreviewResponse(config) {
  const url = String(config.url || '');
  let data = {};

  if (url === '/profile') {
    data = { profile: { email: 'preview@unsaved-mode.local', is_fresher: true, experience_months: 0 }, completionPercentage: 0 };
  } else if (url.startsWith('/skills/catalog')) {
    data = { skills: [] };
  } else if (url === '/skills') {
    data = { skills: [] };
  } else if (url.startsWith('/jobs')) {
    data = { jobs: [] };
  } else if (url.startsWith('/saved-jobs')) {
    data = { savedJobs: [] };
  } else if (url.startsWith('/applications')) {
    data = { applications: [] };
  } else if (url.startsWith('/resumes')) {
    data = { resumes: [] };
  } else if (url.startsWith('/ai/analyses')) {
    data = { analyses: [] };
  } else if (url.startsWith('/ai/sample-format')) {
    data = {
      sample: {
        compatibility_analysis: { summary: 'Example structure only', strengths: [], gaps_and_risks: [] },
        eligibility_assessment: { verdict: 'Insufficient Information', reasoning: 'Connect MySQL to store real analyses.' },
        matching_skills: [],
        missing_skills: [],
        resume_improvement_suggestions: [],
        project_relevance_suggestions: [],
        technical_interview_questions: [],
        hr_interview_questions: [],
        customized_application_message: 'Example draft message format.',
        learning_roadmap: [],
      },
    };
  } else if (url.startsWith('/reminders')) {
    data = { reminders: [] };
  } else if (url.startsWith('/interviews')) {
    data = { interviews: [] };
  } else if (url.startsWith('/notifications')) {
    data = { notifications: [], unreadCount: 0 };
  } else if (url.startsWith('/analytics/dashboard')) {
    data = {
      cards: {
        totalJobsSaved: 0,
        totalApplications: 0,
        applicationsThisMonth: 0,
        interviewsScheduled: 0,
        offersReceived: 0,
        rejections: 0,
        pendingFollowUps: 0,
      },
      insights: [],
    };
  } else if (url.startsWith('/analytics/applications')) {
    data = {
      byMonth: [],
      byStatus: [],
      byRole: [],
      conversion: { total_applied: 0, reached_assessment_or_interview: 0, reached_interview: 0, offers: 0 },
      rejectionReasons: [],
    };
  } else if (url.startsWith('/analytics/skills')) {
    data = { skillsTracker: [], presentSkills: [], missingSkills: [], preferredRoleSkills: [] };
  }

  return Promise.resolve({
    data: { success: true, message: 'UI preview empty state (database not connected).', data },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });
}

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (authTokenInMemory) {
    config.headers.Authorization = `Bearer ${authTokenInMemory}`;
  }
  return config;
});

// Intercept UI Preview Mode requests gracefully without faking persistence
const rawGet = api.get.bind(api);
api.get = (url, config = {}) => {
  if (uiPreviewModeInMemory && !authTokenInMemory && url !== '/health') {
    return buildEmptyPreviewResponse({ ...config, url, method: 'get' });
  }
  return rawGet(url, config);
};

function guardPreviewWrite(methodFn) {
  return (url, data, config = {}) => {
    if (
      uiPreviewModeInMemory &&
      !authTokenInMemory &&
      !url.startsWith('/auth/') &&
      !url.startsWith('/public/')
    ) {
      const err = new Error(
        'Database is not connected (UI Preview Mode). Configure MySQL 8 or TiDB Cloud in your environment variables to save records.'
      );
      err.status = 503;
      err.code = 'DB_NOT_CONFIGURED';
      err.setupRequired = true;
      return Promise.reject(err);
    }
    return methodFn(url, data, config);
  };
}

api.post = guardPreviewWrite(api.post.bind(api));
api.put = guardPreviewWrite(api.put.bind(api));
const rawDelete = api.delete.bind(api);
api.delete = (url, config = {}) => {
  if (uiPreviewModeInMemory && !authTokenInMemory) {
    const err = new Error(
      'Database is not connected (UI Preview Mode). Configure MySQL 8 or TiDB Cloud in your environment variables to modify records.'
    );
    err.status = 503;
    err.code = 'DB_NOT_CONFIGURED';
    err.setupRequired = true;
    return Promise.reject(err);
  }
  return rawDelete(url, config);
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const payload = error?.response?.data;
    const formatted = new Error(
      payload?.message || error.message || 'An unexpected network error occurred.'
    );
    formatted.status = error?.response?.status || error?.status || 0;
    formatted.code = payload?.code || error?.code || 'NETWORK_ERROR';
    formatted.setupRequired = Boolean(payload?.setupRequired ?? error?.setupRequired);
    formatted.errors = payload?.errors || [];
    return Promise.reject(formatted);
  }
);

export default api;
