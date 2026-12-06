/**
 * The global admin console, mounted at /admin/* and loaded on demand so the
 * marketing site's bundle doesn't carry it. Everything except /admin/login is
 * behind AdminGuard.
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminGuard from './AdminGuard';
import AdminLayout from './AdminLayout';
import { adminConfig } from './adminConfig';
import { AdminSessionProvider } from './AdminSession';
import { ADMIN_COMING_SOON_NAV, ADMIN_NAV } from './nav';
import AdminLoginPage from './pages/AdminLoginPage';
import OrganizationDetailPage from './pages/OrganizationDetailPage';
import OrganizationsPage from './pages/OrganizationsPage';
import OverviewPage from './pages/OverviewPage';
import PlaceholderPage from './pages/PlaceholderPage';
import VerticalPage from './pages/VerticalPage';

/** Sections with a real page; the rest of ADMIN_NAV is a placeholder until its phase lands. */
const BUILT = new Set(['', 'verticals', 'organizations']);

export default function AdminApp() {
  return (
    <AdminSessionProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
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
          {ADMIN_NAV.filter((item) => !BUILT.has(item.path)).map((item) => (
            <Route key={item.path} path={item.path} element={<PlaceholderPage title={item.label} />} />
          ))}
          {ADMIN_COMING_SOON_NAV.map((item) => (
            <Route key={item.path} path={item.path} element={<PlaceholderPage title={item.label} comingSoon />} />
          ))}
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Routes>
    </AdminSessionProvider>
  );
}
