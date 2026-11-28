import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('careercampus_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Auth API Calls
export const signupApi = async (userData) => (await api.post('/auth/signup', userData)).data;
export const loginApi = async (credentials) => (await api.post('/auth/login', credentials)).data;
export const getMeApi = async () => (await api.get('/auth/me')).data;

// Profile API Calls
export const getProfile = async () => (await api.get('/profile')).data;
export const updateProfile = async (data) => (await api.put('/profile', data)).data;

// Features API Calls
export const askChat = async (query) => (await api.post('/chat', { query })).data;

export const checkEligibility = async (company_name = null) => 
  (await api.post('/placement/check-eligibility', { company_name })).data;

export const compareCompanies = async (company_names) => 
  (await api.post('/placement/compare', { company_names })).data;

export const getCompanies = async () => (await api.get('/companies')).data;

export const getCareerRoadmap = async (target_role, current_skill_level = "Beginner", preparation_time = "3 Months") => 
  (await api.post('/career/roadmap', { target_role, current_skill_level, preparation_time })).data;

export const generateInterviewPrep = async (target_role, topic = "All Topics", difficulty = "Intermediate") => 
  (await api.post('/interview/generate', { target_role, topic, difficulty })).data;

export const getResumeGuidance = async (target_role, skills, projects = "") => 
  (await api.post('/resume/guidance', { target_role, skills, projects })).data;

export const getDocuments = async () => (await api.get('/documents')).data;

export const uploadDocument = async (formData) => 
  (await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })).data;

export const deleteDocument = async (docId) => (await api.delete(`/documents/${docId}`)).data;
export const reprocessDocument = async (docId) => (await api.post(`/documents/${docId}/reprocess`)).data;

export const getKBStatus = async () => (await api.get('/knowledge-base/status')).data;
export const rebuildKBIndex = async () => (await api.post('/knowledge-base/rebuild')).data;

export const testRetrieval = async (query, top_k = 5) => 
  (await api.post('/retrieval/test', { query, top_k })).data;

export const getAdminDashboard = async () =>
  (await api.get('/admin/dashboard')).data;
export const getAdminStudents = async () =>
  (await api.get('/admin/students')).data;
export const getAdminUsers = async () =>
  (await api.get('/admin/admins')).data;
export const createAdminUser = async (data) =>
  (await api.post('/admin/admins', data)).data;
export const updateStudentStatus = async (studentId, account_status) =>
  (await api.patch(`/admin/students/${studentId}/status`, { account_status })).data;
export const createCompany = async (company) =>
  (await api.post('/companies', company)).data;
export const updateCompany = async (companyId, company) =>
  (await api.put(`/companies/${companyId}`, company)).data;
export const deleteCompany = async (companyId) =>
  (await api.delete(`/companies/${companyId}`)).data;

export const analyzeResumePdf = async (targetRole, file) => {
  const formData = new FormData();
  formData.append('target_role', targetRole);
  formData.append('file', file);
  return (await api.post('/resume/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })).data;
};
export const getCareerHistory = async () =>
  (await api.get('/career/history')).data;
export const getInterviewHistory = async () =>
  (await api.get('/interview/history')).data;
export const getResumeHistory = async () =>
  (await api.get('/resume/history')).data;

export default api;
