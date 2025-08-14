const API_BASE_URL = 'http://localhost:3002';

export const API_ENDPOINTS = {
  auth: {
    login: `${API_BASE_URL}/api/auth/login`,
    register: `${API_BASE_URL}/api/auth/register`,
    logout: `${API_BASE_URL}/api/auth/logout`,
  },
  setup: {
    users: `${API_BASE_URL}/api/setup/users`,
    academicYear: `${API_BASE_URL}/api/setup/academic-year`,
    programs: `${API_BASE_URL}/api/setup/programs`,
  },
  dashboard: `${API_BASE_URL}/api/dashboard`,
  reports: `${API_BASE_URL}/api/reports`,
  analytics: `${API_BASE_URL}/api/analytics`,
  departments: `${API_BASE_URL}/api/departments`,
  faculty: `${API_BASE_URL}/api/faculty`,
};

export default API_ENDPOINTS;