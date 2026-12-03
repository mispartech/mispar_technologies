/**
 * The global admin console, mounted at /admin/* and loaded on demand so the
 * marketing site's bundle doesn't carry it. Everything except /admin/login is
 * behind AdminGuard.
 */
import { Route, Routes } from 'react-router-dom';
import AdminGuard from './AdminGuard';
import AdminLayout from './AdminLayout';
import { AdminSessionProvider } from './AdminSession';
import { ADMIN_COMING_SOON_NAV, ADMIN_NAV } from './nav';
import AdminLoginPage from './pages/AdminLoginPage';
import PlaceholderPage from './pages/PlaceholderPage';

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
          {ADMIN_NAV.map((item) =>
            item.path ? (
              <Route key={item.path} path={item.path} element={<PlaceholderPage title={item.label} />} />
            ) : (
              <Route key="overview" index element={<PlaceholderPage title={item.label} />} />
            ),
          )}
          {ADMIN_COMING_SOON_NAV.map((item) => (
            <Route key={item.path} path={item.path} element={<PlaceholderPage title={item.label} comingSoon />} />
          ))}
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Routes>
    </AdminSessionProvider>
  );
}
