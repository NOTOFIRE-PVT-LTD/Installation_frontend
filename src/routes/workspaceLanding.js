import { pathOwnerPermission } from './appPathOwners.js';
import { isSuperAdminUser } from './navUser.js';

export const OUTSIDE_HUB_TOOL_PATHS = ['/dashboard', '/approvals', '/numbers', '/audit-logs'];

function basePath(path) {
  return String(path || '').split('?')[0];
}

export function itemsForOwner(items, owner) {
  return (items || [])
    .filter((item) => item.path !== '/home' && item.path !== '/apps')
    .filter((item) => {
      if (item.userPermission === owner) return true;
      const itemOwner = pathOwnerPermission(item.path);
      if (itemOwner) return itemOwner === owner;
      return item.permission === owner;
    });
}

/** True when a single-app user also has allowed hub tools outside that app's sidebar. */
export function hasOutsideHubTools(items, hubApps) {
  if (!hubApps || hubApps.length !== 1) return false;
  const owner = pathOwnerPermission(hubApps[0]?.path);
  const inAppPaths = new Set(
    (owner ? itemsForOwner(items, owner) : hubApps).map((i) => basePath(i.path)),
  );
  const hasAppUsers = Array.from(inAppPaths).some((p) => p !== '/users' && p.endsWith('/users'));
  return (items || []).some((item) => {
    const p = basePath(item.path);
    if (inAppPaths.has(p)) return false;
    if (p === '/users') return !hasAppUsers;
    return OUTSIDE_HUB_TOOL_PATHS.includes(p);
  });
}

/** Single-app mode hides the /home chooser only when the user has 1 app and no outside tools. */
export function isSingleAppMode(items, hubApps) {
  return (hubApps || []).length === 1 && !hasOutsideHubTools(items, hubApps);
}

function hasAttendanceAccess(permissions) {
  return Boolean(permissions?.attendance || permissions?.salespersonTracking);
}

function firstAllowedFallbackPath(allowedItems) {
  const item = (allowedItems || []).find((entry) => {
    const p = basePath(entry?.path);
    return p && p !== '/home' && p !== '/apps' && !p.endsWith('/users');
  });
  return item ? item.path : '/profile';
}

export function resolveWorkspaceLandingPath(
  user,
  permissions,
  { apps = [], allowedItems = [] } = {},
) {
  if (!user) return '/login';
  if (isSuperAdminUser(user)) return '/dashboard';

  const singleApp = isSingleAppMode(allowedItems, apps);
  if (user.role !== 'Admin' && user.jobRole === 'SALESPERSON' && hasAttendanceAccess(permissions)) {
    return '/attendance';
  }
  if (user.adminType === 'SALES_COORDINATOR' && hasAttendanceAccess(permissions) && singleApp) {
    return '/attendance';
  }
  if (permissions?.salesTravelRequests && !permissions?.tenders && singleApp) {
    return '/sales-travel-requests';
  }
  if (permissions?.complaints && (user.role !== 'Admin' || singleApp)) {
    return '/complaints/dashboard';
  }
  if (apps.length > 1) return '/home';
  if (apps.length === 1) return singleApp ? apps[0].path : '/home';
  return firstAllowedFallbackPath(allowedItems);
}
