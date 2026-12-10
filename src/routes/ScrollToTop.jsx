import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll to the top when the route path changes (not on query-string changes). */
export const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};
