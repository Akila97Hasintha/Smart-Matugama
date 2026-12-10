import { localBackendRequest } from './localBackend';

const TOKEN_KEY = 'smart_mathugama_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let backendMode = 'detecting'; // 'server' | 'local'
const listeners = new Set();

const setMode = (mode) => {
  if (backendMode === mode) return;
  backendMode = mode;
  listeners.forEach((cb) => cb(mode));
};

export const getBackendMode = () => backendMode;
export const subscribeBackendMode = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

const shouldSkipServerProbe = () => {
  if (API_BASE) return false;
  if (typeof window === 'undefined') return false;
  // On GitHub Pages without VITE_API_URL, use local persistent backend directly
  return window.location.hostname.endsWith('github.io');
};

export const apiRequest = async (method, path, body = undefined) => {
  const token = getStoredToken();

  if (shouldSkipServerProbe() || backendMode === 'local') {
    setMode('local');
    return localBackendRequest(method, path, body, token);
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Static host returned HTML (e.g. 404.html) -> fallback to local backend engine
      setMode('local');
      return localBackendRequest(method, path, body, token);
    }

    const data = await res.json();
    setMode('server');

    if (!res.ok) {
      const error = new Error(data?.error || `Request failed (${res.status})`);
      error.status = res.status;
      throw error;
    }
    return data;
  } catch (err) {
    // If network/proxy error (backend server offline), seamlessly use local fallback
    if (err && typeof err.status === 'number') {
      throw err;
    }
    setMode('local');
    return localBackendRequest(method, path, body, token);
  }
};
