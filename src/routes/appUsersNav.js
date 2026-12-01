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

/**
 * App home + Users as two top-level siblings (not nested children).
 * Nested expandChildrenInSidebar was easy to miss inside scoped app sidebars.
 * Call sites must `.flatMap((item) => item)` or spread: `...withAppUsersChild(...)`.
 */
export function withAppUsersChild(item) {
  const prefix = String(item.path || '').split('?')[0];
  const usersChild = appUsersNavChild({
    pathPrefix: prefix,
    permission: item.permission,
    accent: item.accent,
  });
  const existing = item.children || [];
  if (item.expandChildrenInSidebar && existing.length) {
    return [
      { ...item, children: [...existing] },
      usersChild,
    ];
  }
  return [
    {
      ...item,
      children: undefined,
      expandChildrenInSidebar: undefined,
    },
    usersChild,
  ];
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
