import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';

/* Layout */
import AppLayout from './modules/layout/components/AppLayout';

/* Auth Pages */
import LoginPage from './modules/auth/pages/LoginPage';
import RegisterPage from './modules/auth/pages/RegisterPage';
import VerifyOtpPage from './modules/auth/pages/VerifyOtpPage';
import ForgotPasswordPage from './modules/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from './modules/auth/pages/ResetPasswordPage';

/* Feature Pages */
import DashboardPage from './modules/dashboard/pages/DashboardPage';
import RepositoryListPage from './modules/repositories/pages/RepositoryListPage';
import CreateRepositoryPage from './modules/repositories/pages/CreateRepositoryPage';
import RepositoryDetailPage from './modules/repositories/pages/RepositoryDetailPage';
import PullRequestListPage from './modules/pull-requests/pages/PullRequestListPage';
import PullRequestDetailPage from './modules/pull-requests/pages/PullRequestDetailPage';
import RulesPage from './modules/rules/pages/RulesPage';
import ContributorsPage from './modules/contributors/pages/ContributorsPage';
import ActivityPage from './modules/activity/pages/ActivityPage';
import AnalyticsPage from './modules/analytics/pages/AnalyticsPage';
import NotificationsPage from './modules/notifications/pages/NotificationsPage';
import SettingsPage from './modules/settings/pages/SettingsPage';
import AcceptInvitationPage from './modules/invitations/pages/AcceptInvitationPage';
import DeclineInvitationPage from './modules/invitations/pages/DeclineInvitationPage';

function AuthGuard({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function GuestGuard({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { fetchUser } = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<GuestGuard><LoginPage /></GuestGuard>} />
        <Route path="/register" element={<GuestGuard><RegisterPage /></GuestGuard>} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<GuestGuard><ForgotPasswordPage /></GuestGuard>} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Invitation Routes (work both logged in and out) */}
        <Route path="/invitation/accept/:token" element={<AcceptInvitationPage />} />
        <Route path="/invitation/decline/:token" element={<DeclineInvitationPage />} />

        {/* Protected Routes */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/repositories" element={<RepositoryListPage />} />
          <Route path="/repositories/new" element={<CreateRepositoryPage />} />
          <Route path="/repositories/:repoId" element={<RepositoryDetailPage />} />
          <Route path="/repositories/:repoId/pr/:prId" element={<PullRequestDetailPage />} />
          <Route path="/pull-requests" element={<PullRequestListPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/contributors" element={<ContributorsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
