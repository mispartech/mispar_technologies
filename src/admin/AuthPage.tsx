/**
 * /auth — the hub's single sign-in page (it replaced /admin/login, which now
 * redirects here). Loaded on demand like the console itself.
 */
import { AdminSessionProvider } from './AdminSession';
import AdminLoginPage from './pages/AdminLoginPage';

export default function AuthPage() {
  return (
    <AdminSessionProvider>
      <AdminLoginPage />
    </AdminSessionProvider>
  );
}
