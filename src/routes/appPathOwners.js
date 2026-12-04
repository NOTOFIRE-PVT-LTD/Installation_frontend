import { isSuperAdminUser } from './navUser.js';

// Path → owning app permission. Blocks nav/config mistakes that hang one app's
// screens under another app's permission (e.g. Phone Intake under attendance).
const APP_PATH_OWNERS = [
  { prefix: '/complaints', permission: 'complaints' },
  // Audit Logs is accessible via auditLogs OR complaints (complaint admins stay in Complaints sidebar)
  { prefix: '/audit-logs', permission: 'auditLogs' },
  { prefix: '/attendance', permission: 'attendance' },
  { prefix: '/salesperson-tracking', permission: 'attendance' },
  { prefix: '/visits', permission: 'attendance' },
  { prefix: '/leave', permission: 'attendance' },
  { prefix: '/expenses', permission: 'attendance' },
  { prefix: '/my-approvals', permission: 'attendance' },
  { prefix: '/shipping', permission: 'shipping' },
  { prefix: '/import-control', permission: 'importControl' },
  { prefix: '/lead-track', permission: 'leadTrack' },
  { prefix: '/contractor-attendance', permission: 'contractorAttendance' },
  { prefix: '/payflow-requests', permission: 'payflowUser' },
  { prefix: '/payflow', permission: 'payflow' },
  { prefix: '/sales-travel-requests', permission: 'salesTravelRequests' },
  { prefix: '/projects', permission: 'projects' },
  { prefix: '/tenders', permission: 'tenders' },
  { prefix: '/inspections', permission: 'inspections' },
  { prefix: '/financial-documents', permission: 'financialDocuments' },
  { prefix: '/call-letters', permission: 'financialDocuments' },
  { prefix: '/billing', permission: 'billing' },
  { prefix: '/quotations', permission: 'quotations' },
  { prefix: '/proforma-invoices', permission: 'proformaInvoices' },
  { prefix: '/delivery-challans', permission: 'deliveryChallans' },
  { prefix: '/items-master', permission: 'itemsMaster' },
  { prefix: '/stock-items', permission: 'stockItems' },
  { prefix: '/bom', permission: 'bom' },
  { prefix: '/accounts', permission: 'accounts' },
  { prefix: '/atlanta-payments', permission: 'atlantaPayments' },
  // Admin utility — do not dump full menu when opened
  { prefix: '/whatsapp-logs', permission: 'users' },
];

export function pathOwnerPermission(path) {
  const base = String(path || '').split('?')[0];
  const hit = APP_PATH_OWNERS.find((o) => base === o.prefix || base.startsWith(`${o.prefix}/`));
  return hit?.permission || null;
}

function isAttendanceFamilyPermission(key) {
  return key === 'attendance' || key === 'salespersonTracking';
}

/** True when this permission bag grants the owning app for a path. */
export function userHasAppPermission(permissions, ownerKey) {
  if (!ownerKey) return true;
  if (ownerKey === 'attendance') {
    return Boolean(permissions?.attendance || permissions?.salespersonTracking);
  }
  if (ownerKey === 'contractorAttendance') {
    return Boolean(permissions?.contractorAttendance);
  }
  if (ownerKey === 'auditLogs') {
    return Boolean(permissions?.auditLogs || permissions?.complaints);
  }
  return Boolean(permissions?.[ownerKey]);
}

/**
 * Keep non–Super Admin users inside apps they were granted.
 * Never soft-allow Attendance/Complaints/Shipping paths just because the URL looks familiar.
 */
export function canStayOnWorkspacePath(pathname, user, permissions, navItems = []) {
  if (!user) return false;
  if (user?.portalSource === 'pnl') return false;
  if (isSuperAdminUser(user)) return true;
  const path = String(pathname || '');
  if (path === '/profile' || path === '/home' || path === '/dashboard' || path === '/403' || path === '/404') {
    return true;
  }

  const owner = pathOwnerPermission(path);
  if (owner) return userHasAppPermission(permissions, owner);

  return navItems.some((item) => {
    const itemPath = String(item.path || '').split('?')[0];
    return path === itemPath || path.startsWith(`${itemPath}/`);
  });
}

/** True when a nav item's path belongs to app A but its permission flag is for app B. */
export function navItemCrossesAppBoundary(item) {
  const owner = pathOwnerPermission(item?.path);
  if (!owner || item?.permission == null) return false;
  if (owner === 'attendance') return !isAttendanceFamilyPermission(item.permission);
  // Audit Logs lives under /audit-logs (complaints owner) with permission auditLogs + userPermission complaints
  if (item.permission === owner || item.userPermission === owner) return false;
  return true;
}

export function assertNavAppBoundaries(items) {
  const walk = (list) => {
    for (const item of list || []) {
      if (navItemCrossesAppBoundary(item)) {
        // eslint-disable-next-line no-console
        console.error(
          `[RBAC] "${item.label}" (${item.path}) is owned by "${pathOwnerPermission(item.path)}" but permission="${item.permission}" — apps must not mix`
        );
      }
      if (item.children?.length) walk(item.children);
    }
  };
  walk(items);
}