/**
 * The global admin console, mounted at /admin/* and loaded on demand so the
 * marketing site's bundle doesn't carry it. Everything is behind AdminGuard;
 * sign-in lives at /auth (AuthPage), and /admin/login redirects there.
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminGuard from './AdminGuard';
import AdminLayout from './AdminLayout';
import { adminConfig } from './adminConfig';
import { AdminSessionProvider } from './AdminSession';
import { COMING_SOON_SECTIONS } from './comingSoonSections';
import AuditLogPage from './pages/AuditLogPage';
import ComingSoonPage from './pages/ComingSoonPage';
import FaceEnginePage from './pages/FaceEnginePage';
import OrganizationDetailPage from './pages/OrganizationDetailPage';
import OrganizationsPage from './pages/OrganizationsPage';
import OverviewPage from './pages/OverviewPage';
import PlaceholderPage from './pages/PlaceholderPage';
import PublicStatsPage from './pages/PublicStatsPage';
import StaffPage from './pages/StaffPage';
import SystemHealthPage from './pages/SystemHealthPage';
import UsersPage from './pages/UsersPage';
import VerticalPage from './pages/VerticalPage';

export default function AdminApp() {
  return (
    <AdminSessionProvider>
      <Routes>
        <Route path="login" element={<Navigate to="/auth" replace />} />
        <Route
          element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="verticals" element={<Navigate to={adminConfig.fixedDomain ?? 'school'} replace />} />
          <Route path="verticals/:vertical" element={<VerticalPage />} />
          <Route path="organizations" element={<OrganizationsPage />} />
          <Route path="organizations/:id" element={<OrganizationDetailPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="face-engine" element={<FaceEnginePage />} />
          <Route path="system-health" element={<SystemHealthPage />} />
          <Route path="health" element={<Navigate to="/admin/system-health" replace />} />
          <Route path="audit-log" element={<AuditLogPage />} />
          <Route path="public-stats" element={<PublicStatsPage />} />
          <Route path="staff" element={<StaffPage />} />
          {Object.entries(COMING_SOON_SECTIONS).map(([path, section]) => (
            <Route key={path} path={path} element={<ComingSoonPage section={section} />} />
          ))}
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Routes>
    </AdminSessionProvider>
  );
}
