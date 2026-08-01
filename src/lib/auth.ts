import { User } from '../types';

const TOKEN_KEY = 'tool_library_auth_token';
const USER_KEY = 'tool_library_user';

// Default mock initial user for instant seamless preview experience on first load
export const defaultUser: User = {
  id: 'usr-admin-1',
  name: 'Marcus Thorne',
  email: 'admin@toollibrary.io',
  role: 'ADMIN',
  createdAt: new Date().toISOString(),
  lastActive: 'Active now',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBmojC0dJMhonMe00K58pzFqlW4dzw0qLnzTLU6ZgkDrpAaMXBT5mk4N7DZNTgwS44JWpjawOAVtR6tjgNJVTLnJR7_tki8w93A6QFsZY63rdoFJB11HDNV130NmPZjUyCo1vNNjbzvOuctsgYeU-sXE_eV8m0TGCgqeLVe_0PlGd04ffHSkwezyB8TXi2Z2piqDFxXlJROYyqz95_UX8iPlRUnnNoeqN-BtRCn4ES92y14jXj03EfOig',
};

export const defaultToken = 'mock-jwt-token-usr-admin-1';

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  } catch (e) {
    console.error('Failed to set auth token in localStorage:', e);
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
}

export function setCurrentUser(user: User | null) {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch (e) {
    console.error('Failed to set current user in localStorage:', e);
  }
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error('Failed to clear auth in localStorage:', e);
  }
}
