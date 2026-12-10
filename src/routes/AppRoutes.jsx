import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Public Pages
import { HomePage } from '../pages/public/HomePage';
import { TrackComplaintPage } from '../pages/public/TrackComplaintPage';
import { AboutPage } from '../pages/public/AboutPage';
import { ContactPage } from '../pages/public/ContactPage';
import { FaqPage } from '../pages/public/FaqPage';

// Citizen Pages
import { RegisterPage } from '../pages/citizen/RegisterPage';
import { LoginPage } from '../pages/citizen/LoginPage';
import { CitizenDashboardPage } from '../pages/citizen/CitizenDashboardPage';
import { NewComplaintPage } from '../pages/citizen/NewComplaintPage';
import { MyComplaintsPage } from '../pages/citizen/MyComplaintsPage';

// Officer Pages
import { OfficerLoginPage } from '../pages/officer/OfficerLoginPage';
import { OfficerDashboardPage } from '../pages/officer/OfficerDashboardPage';
import { ComplaintVerificationPage } from '../pages/officer/ComplaintVerificationPage';

// Chairman Pages
import { ChairmanDashboardPage } from '../pages/chairman/ChairmanDashboardPage';

/**
 * Role guard. Sends the visitor to the right sign-in page (where the
 * one-click demo logins live) instead of showing another role's data.
 */
const RequireRole = ({ roles, redirectTo, children }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user || !roles.includes(user.role)) {
    return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  }
  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/track" element={<TrackComplaintPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FaqPage />} />

      {/* Citizen Routes */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/submit" element={<NewComplaintPage />} />
      <Route path="/complaint/new" element={<NewComplaintPage />} />
      <Route
        path="/citizen/dashboard"
        element={<RequireRole roles={['citizen']} redirectTo="/login"><CitizenDashboardPage /></RequireRole>}
      />
      <Route
        path="/citizen/my-complaints"
        element={<RequireRole roles={['citizen']} redirectTo="/login"><MyComplaintsPage /></RequireRole>}
      />

      {/* Officer Routes (the chairman may also view them for oversight) */}
      <Route path="/officer/login" element={<OfficerLoginPage />} />
      <Route
        path="/officer/dashboard"
        element={<RequireRole roles={['officer', 'chairman']} redirectTo="/officer/login"><OfficerDashboardPage /></RequireRole>}
      />
      <Route
        path="/officer/verification"
        element={<RequireRole roles={['officer', 'chairman']} redirectTo="/officer/login"><ComplaintVerificationPage /></RequireRole>}
      />

      {/* Chairman Routes */}
      <Route
        path="/chairman/dashboard"
        element={<RequireRole roles={['chairman']} redirectTo="/login"><ChairmanDashboardPage /></RequireRole>}
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
