import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { appKeyFromUsersPath } from '../../routes/appUsersNav';

/** Resolve locked app from /{app}/users and force list apps= filter. */
export function useAppScopedUsers(queryParams, setFilter) {
  const { pathname } = useLocation();
  const lockedApp = useMemo(() => appKeyFromUsersPath(pathname), [pathname]);

  useEffect(() => {
    if (!lockedApp) return;
    setFilter('apps', lockedApp);
  }, [lockedApp, setFilter]);

  const scopedParams = useMemo(() => {
    if (!lockedApp) return queryParams;
    return { ...queryParams, apps: lockedApp };
  }, [lockedApp, queryParams]);

  return { lockedApp, scopedParams };
}
