import { faUsers } from '@fortawesome/free-solid-svg-icons';
import { ROLES } from '../utils/constants';

/** Admin-only Users link scoped under an app prefix (sidebar stays in-app). */
export function appUsersNavChild({ pathPrefix, permission, accent }) {
  const base = String(pathPrefix || '').replace(/\/$/, '');
  return {
    label: 'Users',
    path: `${base}/users`,
    icon: faUsers,
    permission,
    userPermission: permission,
    roles: [ROLES.ADMIN],
    accent: accent || { color: '#8b5cf6', bg: '#f3e8ff' },
  };
}

/** Attach Users under an app; expands sidebar so both app home + Users show. */
export function withAppUsersChild(item) {
  const prefix = String(item.path || '').split('?')[0];
  const usersChild = appUsersNavChild({
    pathPrefix: prefix,
    permission: item.permission,
    accent: item.accent,
  });
  const existing = item.children || [];
  if (item.expandChildrenInSidebar && existing.length) {
    return { ...item, children: [...existing, usersChild] };
  }
  const mainChild = {
    label: item.label,
    path: item.path,
    icon: item.icon,
    permission: item.permission,
    userPermission: item.userPermission,
    roles: item.roles,
    accent: item.accent,
  };
  return {
    ...item,
    expandChildrenInSidebar: true,
    children: [mainChild, ...existing, usersChild],
  };
}

/** path prefix → permission / apps= filter key */
export const APP_USERS_ROUTES = [
  { prefix: '/complaints', permission: 'complaints' },
  { prefix: '/attendance', permission: 'attendance' },
  { prefix: '/contractor-attendance', permission: 'contractorAttendance' },
  { prefix: '/shipping', permission: 'shipping' },
  { prefix: '/import-control', permission: 'importControl' },
  { prefix: '/payflow-requests', permission: 'payflowUser' },
  { prefix: '/payflow', permission: 'payflow' },
  { prefix: '/sales-travel-requests', permission: 'salesTravelRequests' },
  { prefix: '/projects', permission: 'projects' },
  { prefix: '/tenders', permission: 'tenders' },
  { prefix: '/inspections', permission: 'inspections' },
  { prefix: '/financial-documents', permission: 'financialDocuments' },
  { prefix: '/billing', permission: 'billing' },
  { prefix: '/accounts', permission: 'accounts' },
  { prefix: '/atlanta-payments', permission: 'atlantaPayments' },
];

export function appKeyFromUsersPath(pathname) {
  const path = String(pathname || '').split('?')[0];
  const hit = APP_USERS_ROUTES.find(
    (r) => path === `${r.prefix}/users` || path.startsWith(`${r.prefix}/users/`),
  );
  return hit?.permission || null;
}
