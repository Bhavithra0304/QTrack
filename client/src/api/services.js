import api from './axios';

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const getUsers = () => api.get('/auth/users');
export const updateUser = (id, data) => api.put(`/auth/users/${id}`, data);

// Organizations
export const getOrganizations = () => api.get('/organizations');
export const getOrganization = (id) => api.get(`/organizations/${id}`);
export const createOrganization = (data) => api.post('/organizations', data);
export const updateOrganization = (id, data) => api.put(`/organizations/${id}`, data);
export const deleteOrganization = (id) => api.delete(`/organizations/${id}`);

// Departments
export const getDepartments = (orgId) => api.get(`/departments${orgId ? `?organization=${orgId}` : ''}`);
export const getDepartment = (id) => api.get(`/departments/${id}`);
export const createDepartment = (data) => api.post('/departments', data);
export const updateDepartment = (id, data) => api.put(`/departments/${id}`, data);
export const deleteDepartment = (id) => api.delete(`/departments/${id}`);

// Counters
export const getCounters = (params) => api.get('/counters', { params });
export const createCounter = (data) => api.post('/counters', data);
export const updateCounter = (id, data) => api.put(`/counters/${id}`, data);
export const deleteCounter = (id) => api.delete(`/counters/${id}`);

// Tokens
export const generateToken = (data) => api.post('/tokens/generate', data);
export const getMyTokens = () => api.get('/tokens/my');
export const getTokenById = (id) => api.get(`/tokens/${id}`);
export const getDepartmentQueue = (deptId) => api.get(`/tokens/queue/${deptId}`);
export const callNextToken = (data) => api.post('/tokens/call-next', data);
export const updateTokenStatus = (id, data) => api.put(`/tokens/${id}/status`, data);
export const cancelToken = (id) => api.put(`/tokens/${id}/cancel`);

// Analytics
export const getOverviewStats = () => api.get('/analytics/overview');
export const getDepartmentStats = () => api.get('/analytics/departments');
export const getHourlyStats = () => api.get('/analytics/hourly');
export const getPriorityStats = () => api.get('/analytics/priority');
