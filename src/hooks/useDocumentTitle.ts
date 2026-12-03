import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Route to title mapping
const routeTitles: Record<string, string> = {
  '/': 'Mispar Technologies - AI Products for Africa',
  '/admin': 'Admin | Mispar Technologies',
  '/admin/login': 'Admin sign in | Mispar Technologies',
};

export const useDocumentTitle = (customTitle?: string) => {
  const location = useLocation();

  useEffect(() => {
    const title = customTitle || routeTitles[location.pathname] || 'Mispar Technologies';
    document.title = title;
  }, [location.pathname, customTitle]);
};

export default useDocumentTitle;
