import axios from 'axios';

let inMemoryToken: string | null = null;

export const setFrontendAuthToken = (token: string | null) => {
  inMemoryToken = token;
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});

// Analytics Helper
function logAnalytics(action: string, data?: any) {
  console.log(`[Analytics] User interacted with Tool Lending Library (${action})`, data || '');
}

export default api;

// API Methods
export const apiLogin = async (email: string, passwordHash: string) => {
  const res = await api.post('/auth/login', { email, password: passwordHash });
  return res.data;
};

export const apiGetTools = async (params?: any) => {
  const res = await api.get('/tools', { params });
  return res.data;
};

export const apiGetToolById = async (id: string) => {
  const res = await api.get(`/tools/${id}`);
  return res.data;
};

export const apiCreateTool = async (data: any) => {
  const res = await api.post('/tools', data);
  logAnalytics('tool created', res.data);
  return res.data;
};

export const apiUpdateTool = async (id: string, data: any) => {
  const res = await api.put(`/tools/${id}`, data);
  logAnalytics('tool edited', res.data);
  return res.data;
};

export const apiDeleteTool = async (id: string) => {
  const res = await api.delete(`/tools/${id}`);
  logAnalytics('tool deleted', { id });
  return res.data;
};

export const apiCheckoutTool = async (data: any) => {
  const res = await api.post('/loans', data);
  logAnalytics('checkout', res.data);
  return res.data;
};

export const apiReturnLoan = async (loanId: string) => {
  const res = await api.put(`/loans/${loanId}/return`);
  logAnalytics('checkin', res.data);
  return res.data;
};

export const apiGetActiveLoans = async () => {
  const res = await api.get('/loans/active');
  return res.data;
};

export const apiGetLoanHistory = async (params?: any) => {
  const res = await api.get('/loans/history', { params });
  return res.data;
};

export const apiGetUsers = async () => {
  const res = await api.get('/users');
  return res.data;
};

export const apiInviteStaff = async (data: any) => {
  const res = await api.post('/users/invite', data);
  logAnalytics('staff invited', res.data);
  return res.data;
};
