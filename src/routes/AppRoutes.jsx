import React from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { defaultDashboardFor } from '../data/roles';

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

// Officer & Chairman & Admin Pages
import { OfficerLoginPage } from '../pages/officer/OfficerLoginPage';
import { OfficerDashboardPage } from '../pages/officer/OfficerDashboardPage';
import { ComplaintVerificationPage } from '../pages/officer/ComplaintVerificationPage';
import { ChairmanDashboardPage } from '../pages/chairman/ChairmanDashboardPage';
import { AdminStaffPage } from '../pages/admin/AdminStaffPage';

const AccessDeniedView = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  return (
    <div className="page-container-narrow">
      <div className="card text-center space-y-4">
        <h1 className="text-2xl font-bold text-ink">
          {lang === 'si' ? 'ප්‍රවේශ අවසර නොමැත' : 'Access Restricted'}
        </h1>
        <p className="text-base text-ink-muted">
          {lang === 'si'
            ? 'මෙම පිටුවට පිවිසීමට ඔබගේ ගිණුමට අදාළ අවසරය නොමැත. කරුණාකර පරිපාලකගෙන් විමසන්න.'
            : 'Your current role does not have permission to view this portal. Contact the System Administrator if you need access.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to={defaultDashboardFor(user)} className="btn-primary">
            {lang === 'si' ? 'මගේ පුවරුවට යන්න' : 'Go to My Portal'}
          </Link>
          <Link to="/" className="btn-secondary">
            {lang === 'si' ? 'මුල් පිටුව' : 'Home'}
          </Link>
        </div>
      </div>
    </div>
  );
};

const RequireCitizen = ({ children }) => {
  const { user, authReady, roleKey } = useAuth();
  const location = useLocation();
  if (!authReady) return null;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roleKey !== 'citizen') {
    return <AccessDeniedView />;
  }
  return children;
};

const RequireStaffPermission = ({ permissions, children }) => {
  const { user, authReady, canAny } = useAuth();
  const location = useLocation();
  if (!authReady) return null;
  if (!user) {
    return <Navigate to="/staff/login" replace state={{ from: location.pathname }} />;
  }
  if (!canAny(permissions)) {
    return <AccessDeniedView />;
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

      {/* Citizen Auth & Routes */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/submit" element={<NewComplaintPage />} />
      <Route path="/complaint/new" element={<NewComplaintPage />} />
      <Route
        path="/citizen/dashboard"
        element={
          <RequireCitizen>
            <CitizenDashboardPage />
          </RequireCitizen>
        }
      />
      <Route
        path="/citizen/my-complaints"
        element={
          <RequireCitizen>
            <MyComplaintsPage />
          </RequireCitizen>
        }
      />

      {/* Staff & Admin Auth */}
      <Route path="/staff/login" element={<OfficerLoginPage />} />
      <Route path="/officer/login" element={<OfficerLoginPage />} />

      {/* Staff Portals guarded by RBAC permissions */}
      <Route
        path="/officer/dashboard"
        element={
          <RequireStaffPermission permissions={['complaints.update', 'complaints.view_all']}>
            <OfficerDashboardPage />
          </RequireStaffPermission>
        }
      />
      <Route
        path="/officer/verification"
        element={
          <RequireStaffPermission permissions={['complaints.verify']}>
            <ComplaintVerificationPage />
          </RequireStaffPermission>
        }
      />
      <Route
        path="/chairman/dashboard"
        element={
          <RequireStaffPermission permissions={['analytics.view']}>
            <ChairmanDashboardPage />
          </RequireStaffPermission>
        }
      />
      <Route
        path="/admin/staff"
        element={
          <RequireStaffPermission permissions={['staff.manage', 'staff.view']}>
            <AdminStaffPage />
          </RequireStaffPermission>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
