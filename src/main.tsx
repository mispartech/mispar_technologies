
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// After a deploy, a tab opened on the previous build asks for code-split files
// that no longer exist (blank page, "Failed to fetch dynamically imported
// module"). Reload once to pick up the new build; the flag stops a reload loop.
const RELOAD_FLAG = 'mispar:reloaded-for-new-build';
window.addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem(RELOAD_FLAG)) return;
  event.preventDefault();
  sessionStorage.setItem(RELOAD_FLAG, '1');
  window.location.reload();
});
// Clear the flag once the page has worked for a while, so a later deploy can reload again.
window.setTimeout(() => sessionStorage.removeItem(RELOAD_FLAG), 30_000);

createRoot(document.getElementById("root")!).render(<App />);
