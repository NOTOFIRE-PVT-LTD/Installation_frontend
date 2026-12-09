import { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { appKeyFromUsersPath } from '../../routes/appUsersNav';
import { PERMISSION_KEYS } from '../../utils/constants';
import { shouldSyncLockedAppFilter } from './appScopedUsersFilter';

function countActorApps(permissions, isSuperAdmin) {
  if (isSuperAdmin) return 99;
  const perms = permissions || {};
  const keys = PERMISSION_KEYS.filter((k) => Boolean(perms[k]));
  if (perms.salespersonTracking || perms.contractorAttendance) keys.push('attendance');
  return new Set(keys).size;
}

/** Resolve locked app from /{app}/users; default apps= that app. Multi-app viewers can widen. */
export function useAppScopedUsers(queryParams, setFilter) {
  const { pathname } = useLocation();
  const { permissions, isSuperAdmin } = useAuth();
  const lockedApp = useMemo(() => appKeyFromUsersPath(pathname), [pathname]);
  const multiAppViewer = countActorApps(permissions, isSuperAdmin) > 1;

  const prevLockedRef = useRef(null);

  useEffect(() => {
    const prevLocked = prevLockedRef.current;
    prevLockedRef.current = lockedApp;
    // Initialize apps filter on route entry/switch without resetting page when already set
    if (shouldSyncLockedAppFilter(lockedApp, queryParams.apps, prevLocked)) {
      setFilter('apps', lockedApp);
    }
  }, [lockedApp, queryParams.apps, setFilter]);

  const scopedParams = useMemo(() => {
    if (!lockedApp) return queryParams;
    if (multiAppViewer && queryParams.apps) return queryParams;
    return { ...queryParams, apps: lockedApp };
  }, [lockedApp, queryParams, multiAppViewer]);

  return { lockedApp, scopedParams, multiAppViewer };
}
