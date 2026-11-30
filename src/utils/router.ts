import { useState, useEffect, useCallback } from 'react';

export type RoutePath =
  | '/'
  | '/itineraries'
  | '/pillars'
  | '/destinations'
  | '/about'
  | '/charity'
  | '/custom-safari'
  | '/contact'
  | string;

export function normalizePath(rawPath: string): string {
  if (!rawPath) return '/';
  const pathOnly = rawPath.split('?')[0].split('#')[0].trim();
  if (!pathOnly || pathOnly === '/') return '/';

  let cleaned = pathOnly.replace(/\/+$/, '') || '/';
  if (cleaned.endsWith('.html')) {
    cleaned = cleaned.slice(0, -5) || '/';
    if (cleaned === '/index') cleaned = '/';
  }
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function useRouter() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return normalizePath(window.location.pathname || '/');
    }
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname || '/'));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string, options?: { replace?: boolean; scroll?: boolean }) => {
    if (typeof window === 'undefined') return;

    const normalized = normalizePath(path);

    if (options?.replace) {
      window.history.replaceState({}, '', normalized);
    } else {
      window.history.pushState({}, '', normalized);
    }

    setCurrentPath(normalized);

    if (options?.scroll !== false) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, []);

  return { currentPath, navigate };
}
