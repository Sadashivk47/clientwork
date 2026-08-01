import axios from 'axios';
import { getAuthToken } from './auth';
import { Tool, Loan, User, DashboardStats, ActivityItem } from '../types';

const envApiUrl = import.meta.env.VITE_API_URL || import.meta.env.NEXT_PUBLIC_API_URL || '';
const API_BASE = envApiUrl
  ? (envApiUrl.endsWith('/api') ? envApiUrl : `${envApiUrl.replace(/\/$/, '')}/api`)
  : '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error message from backend
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(Array.isArray(message) ? message.join(', ') : message));
  }
);

export default api;

// Analytics Helper
export function logAnalytics(action: string, metadata?: Record<string, any>) {
  console.log(`[Analytics] User interacted with Tool Lending Library (${action})`, metadata || '');
}

// API Functions

// Auth
export async function loginApi(email: string, passwordHash: string) {
  const response = await api.post<{ token: string; user: User }>('/auth/login', { email, password: passwordHash });
  return response.data;
}

export async function registerApi(name: string, email: string, passwordHash: string, role: 'STAFF' | 'ADMIN' = 'STAFF') {
  const response = await api.post<{ token: string; user: User }>('/auth/register', { name, email, password: passwordHash, role });
  logAnalytics('User Registered', { email: response.data.user.email, role: response.data.user.role });
  return response.data;
}

export async function fetchMeApi() {
  const response = await api.get<User>('/auth/me');
  return response.data;
}

// Dashboard
export async function fetchDashboardStatsApi() {
  const response = await api.get<DashboardStats>('/dashboard/stats');
  return response.data;
}

export async function fetchRecentActivityApi() {
  const response = await api.get<ActivityItem[]>('/dashboard/activity');
  return response.data;
}

// Tools
export async function fetchToolsApi(params?: { search?: string; category?: string; status?: string; condition?: string }) {
  const response = await api.get<Tool[]>('/tools', { params });
  return response.data;
}

export async function fetchToolByIdApi(id: string) {
  const response = await api.get<Tool & { loanHistory: Loan[] }>(`/tools/${id}`);
  return response.data;
}

export async function createToolApi(data: Partial<Tool>) {
  const response = await api.post<Tool>('/tools', data);
  logAnalytics('Tool Created', { toolId: response.data.id, name: response.data.name });
  return response.data;
}

export async function updateToolApi(id: string, data: Partial<Tool>) {
  const response = await api.put<Tool>(`/tools/${id}`, data);
  logAnalytics('Tool Edited', { toolId: id, name: response.data.name });
  return response.data;
}

export async function deleteToolApi(id: string) {
  const response = await api.delete<{ message: string }>(`/tools/${id}`);
  logAnalytics('Tool Deleted', { toolId: id });
  return response.data;
}

// Loans
export async function fetchActiveLoansApi() {
  const response = await api.get<Loan[]>('/loans/active');
  return response.data;
}

export async function fetchLoanHistoryApi(params?: { search?: string }) {
  const response = await api.get<Loan[]>('/loans/history', { params });
  return response.data;
}

export async function checkoutToolApi(data: { toolId: string; borrowerName: string; borrowerContact?: string; dueDate: string; notes?: string }) {
  const response = await api.post<Loan>('/loans', data);
  logAnalytics('Tool Checkout', { loanId: response.data.id, toolId: data.toolId, borrower: data.borrowerName });
  return response.data;
}

export async function returnLoanApi(loanId: string, notes?: string) {
  const response = await api.put<Loan>(`/loans/${loanId}/return`, { notes });
  logAnalytics('Tool Checkin', { loanId, toolId: response.data.toolId });
  return response.data;
}

// Users / Staff
export async function fetchUsersApi() {
  const response = await api.get<User[]>('/users');
  return response.data;
}

export async function inviteStaffApi(data: { name: string; email: string; role: 'STAFF' | 'ADMIN'; permissions?: string[] }) {
  const response = await api.post<User>('/users/invite', data);
  logAnalytics('Staff Invited', { email: data.email, role: data.role });
  return response.data;
}
