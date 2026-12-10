import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  apiRequest,
  getBackendMode,
  getStoredToken,
  setStoredToken,
  subscribeBackendMode
} from '../services/api';
import { hasAnyPermission, hasPermission, isStaffRole, normalizeRole } from '../data/roles';

const AuthContext = createContext();
const AUTH_USER_KEY = 'smart_mathugama_auth';

const readSavedUser = () => {
  try {
    const saved = localStorage.getItem(AUTH_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSavedUser);
  const [authReady, setAuthReady] = useState(false);
  const [backendMode, setBackendMode] = useState(getBackendMode);

  useEffect(() => subscribeBackendMode(setBackendMode), []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  }, [user]);

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthReady(true);
      return null;
    }
    try {
      const res = await apiRequest('GET', '/api/auth/me');
      setUser(res.user);
      setAuthReady(true);
      return res.user;
    } catch {
      setStoredToken('');
      setUser(null);
      setAuthReady(true);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const requestCitizenOtp = async (phone) => {
    return apiRequest('POST', '/api/auth/citizen/request-otp', { phone });
  };

  const verifyCitizenOtp = async ({ phone, otp, fullName, gnDivision, village, road }) => {
    const res = await apiRequest('POST', '/api/auth/citizen/verify-otp', {
      phone,
      otp,
      fullName,
      gnDivision,
      village,
      road
    });
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const registerCitizen = async (citizenData) => {
    const res = await apiRequest('POST', '/api/auth/citizen/register', citizenData);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const updateProfile = async (profileData) => {
    const res = await apiRequest('PATCH', '/api/auth/profile', profileData);
    setUser(res.user);
    return res.user;
  };

  const loginStaff = async (identifier, password) => {
    const res = await apiRequest('POST', '/api/auth/staff/login', { identifier, password });
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setStoredToken('');
    setUser(null);
  };

  // Demo quick-switch helper used by PrototypeNoticeBanner
  const switchRole = async (role) => {
    if (!role || role === 'guest') {
      logout();
      return null;
    }
    if (role === 'citizen') {
      const otpRes = await requestCitizenOtp('0771234567');
      return verifyCitizenOtp({ phone: '0771234567', otp: otpRes.demoOtp });
    }
    if (role === 'admin') {
      return loginStaff('admin@matugama.ps.gov.lk', 'admin123');
    }
    if (role === 'chairman') {
      return loginStaff('chairman@matugama.ps.gov.lk', 'chairman123');
    }
    if (role === 'field_officer') {
      return loginStaff('works.kamal@ps.gov.lk', 'officer123');
    }
    // verification_officer or legacy 'officer'
    return loginStaff('officer.nimal@ps.gov.lk', 'officer123');
  };

  const can = (permission) => hasPermission(user, permission);
  const canAny = (permissions) => hasAnyPermission(user, permissions);
  const isStaff = Boolean(user && isStaffRole(user.role));
  const roleKey = user ? normalizeRole(user.role) : 'guest';

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        backendMode,
        roleKey,
        isStaff,
        can,
        canAny,
        requestCitizenOtp,
        verifyCitizenOtp,
        registerCitizen,
        updateProfile,
        loginStaff,
        refreshMe,
        logout,
        switchRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
