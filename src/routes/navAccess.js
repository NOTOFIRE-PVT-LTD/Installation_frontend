import { ROLES } from '../utils/constants';
import { navItemCrossesAppBoundary, pathOwnerPermission } from './appPathOwners';
import { NAV_ITEMS } from './navItems';
import { isSuperAdminUser } from './navUser';

/** Own-only / user-flow must not see Users management links. */
function isOwnOnlyForOwner(permissions, ownerKey) {
  if (ownerKey === 'salesTravelRequests') return Boolean(permissions?.salesTravelRequestsOwnOnly);
  if (ownerKey === 'atlantaPayments') return Boolean(permissions?.atlantaPaymentsOwnOnly);
  if (ownerKey === 'quotations') return Boolean(permissions?.quotationsOwnOnly);
  return false;
}

function blocksUsersNavForOwnOnly(item, permissions) {
  const path = String(item?.path || '').split('?')[0];
  if (path === '/users' || item?.permission === 'users') {
    // Soft users comes only from real app admins; own-only should not have permissions.users
    return false;
  }
  if (!path.endsWith('/users') || path === '/users') return false;
  const owner = pathOwnerPermission(path);
  return Boolean(owner && isOwnOnlyForOwner(permissions, owner));
}

/** Sidebar app heading for Admin/User multi-app menus (Super Admin stays flat). */
const APP_SECTION_LABELS = {
  attendance: 'Attendance',
  salespersonTracking: 'Attendance',
  contractorAttendance: 'Contractor Attendance',
  complaints: 'Complaints',
  shipping: 'Shipping Control',
  importControl: 'Import Control',
  leadTrack: 'LeadTrack',
  dashboard: 'Dashboard',
  users: 'Users',
  projects: 'Projects',
  tenders: 'Tender',
  inspections: 'Inspection',
  financialDocuments: 'Financial Document',
  billing: 'Billing',
  quotations: 'Quotations',
  proformaInvoices: 'Proforma Invoices',
  deliveryChallans: 'Delivery Challans',
  atlantaPayments: 'Atlanta Payments',
  payflow: 'Payflow',
  payflowUser: 'Payment Requests',
  salesTravelRequests: 'Sales Travel Request',
  itemsMaster: 'Items Master',
  stockItems: 'Stock Items',
  bom: 'BOM',
  accounts: 'Accounts',
  claimApprovals: 'Approvals',
  numbers: 'Numbers',
  auditLogs: 'Audit Logs',
};

export function navAppSection(item) {
  if (item?.section) return item.section;
  const owner = pathOwnerPermission(item?.path);
  if (owner && APP_SECTION_LABELS[owner]) return APP_SECTION_LABELS[owner];
  const key = item?.permission || item?.userPermission;
  if (key && APP_SECTION_LABELS[key]) return APP_SECTION_LABELS[key];
  return item?.label || null;
}

function expandSidebarChildren(item, user, permissions) {
  const kids = item.children.filter((child) => isNavItemAllowed(child, user, permissions));
  if (kids.length) {
    return kids.map((child) => ({ ...child, section: item.label }));
  }
  return null;
}

/** Flatten expandChildrenInSidebar kids (e.g. app home + Users) for every role. */
function expandNavItem(item, user, permissions) {
  if (!isNavItemAllowed(item, user, permissions)) return [];
  if (item.expandChildrenInSidebar && item.children?.length) {
    const expandedKids = expandSidebarChildren(item, user, permissions);
    if (expandedKids) return expandedKids;
  }
  return [{ ...item, section: navAppSection(item) }];
}

function stripSingleAppSections(expanded) {
  const sections = new Set(expanded.map((i) => i.section).filter(Boolean));
  if (sections.size <= 1) {
    return expanded.map(({ section: _section, ...rest }) => rest);
  }
  return expanded;
}

export function expandNavItems(items, user, permissions) {
  const superAdmin = isSuperAdminUser(user);
  const expanded = items.flatMap((item) => expandNavItem(item, user, permissions));
  if (superAdmin) return expanded;
  return stripSingleAppSections(expanded);
}

function evaluateAdminNavPermission(item, permissions, isSuperAdmin) {
  if (isSuperAdmin) return true;
  if (item.permission == null) return !item.superAdminOnly;
  if (item.permission === 'attendance' || item.permission === 'salespersonTracking') {
    return Boolean(permissions?.attendance || permissions?.salespersonTracking);
  }
  if (item.permission === 'contractorAttendance') {
    return Boolean(permissions?.contractorAttendance || permissions?.attendance);
  }
  if (item.permission === 'complaints') {
    return Boolean(permissions?.complaints);
  }
  // Mirror PermissionGate: e.g. Audit Logs via auditLogs OR complaints
  if (item.userPermission) {
    return Boolean(permissions?.[item.permission] || permissions?.[item.userPermission]);
  }
  return Boolean(permissions?.[item.permission]);
}

function evaluateUserNavPermission(item, permissions) {
  const key = item.userPermission || item.permission;
  if (!key) return true;
  if (key === 'attendance' || key === 'salespersonTracking') {
    return Boolean(permissions?.attendance || permissions?.salespersonTracking);
  }
  if (key === 'contractorAttendance') {
    return Boolean(permissions?.contractorAttendance || permissions?.attendance);
  }
  if (key === 'complaints') return Boolean(permissions?.complaints);
  return Boolean(permissions?.[key]);
}

export function isNavItemAllowed(item, user, permissions) {
  if (!user) return false;
  if (navItemCrossesAppBoundary(item)) return false;
  if (blocksUsersNavForOwnOnly(item, permissions)) return false;

  const isSuperAdmin = isSuperAdminUser(user);
  if (!isSuperAdmin && item.superAdminOnly) return false;
  if (!item.roles.includes(user?.role)) return false;
  if (item.jobRole && user?.jobRole !== item.jobRole) return false;
  if (item.permission === 'payflow' && permissions?.payflowUser && !permissions?.payflow) return false;

  // Payflow users only get Payment Requests, not the full Payflow module.
  if (item.permission === 'payflow' && permissions?.payflowUser && !permissions?.payflow) {
    return false;
  }

  if (user?.role === ROLES.ADMIN) {
    return evaluateAdminNavPermission(item, permissions, isSuperAdmin);
  }
  return evaluateUserNavPermission(item, permissions);
}

export function flattenNavItems(items = NAV_ITEMS) {
  return items.flatMap((item) => [item, ...(item.children || [])]);
}

/** Per-app Users routes (`/sales-travel-requests/users`); keep global `/users` on hub. */
export function isPerAppUsersPath(path) {
  const p = String(path || '').split('?')[0];
  return p !== '/users' && p.endsWith('/users');
}

const HUB_EXCLUDE_PATHS = new Set([
  '/dashboard',
  '/users',
  '/whatsapp-logs',
  '/numbers',
  '/approvals',
  '/audit-logs',
  '/complaints/desk',
]);

/** Real Workspace apps on /home — one tile per owning permission (no utilities). */
export function listWorkspaceApps(user, permissions) {
  const raw = NAV_ITEMS.filter((item) => {
    const p = String(item.path || '').split('?')[0];
    if (p === '/home' || p === '/apps') return false;
    if (item.bothAppsOnly || p.includes('?')) return false;
    if (isPerAppUsersPath(p) || HUB_EXCLUDE_PATHS.has(p)) return false;
    if (!pathOwnerPermission(p)) return false;
    return isNavItemAllowed(item, user, permissions);
  });
  const seen = new Set();
  return raw.filter((item) => {
    const owner = pathOwnerPermission(item.path) || item.permission;
    if (!owner || seen.has(owner)) return false;
    seen.add(owner);
    return true;
  });
}

function resolveComplaintsLanding(user, permissions) {
  if (user.role !== ROLES.ADMIN && permissions?.complaints) {
    return '/complaints/dashboard';
  }
  if (user.adminType === 'COMPLAINT_COORDINATOR') return '/complaints/dashboard';
  return null;
}

export function getDefaultLandingPath(user, permissions) {
  if (!user) return '/login';
  // Do NOT always return /apps — that bounces Open Workspace back to the chooser
  // (and can loop for workspace-only users). Login uses applyPortalLanding for /apps.
  if (isSuperAdminUser(user)) return '/dashboard';
  if (user.jobRole === 'SALESPERSON') return '/attendance';
  if (user.adminType === 'SALES_COORDINATOR') return '/attendance';
  if (permissions?.salesTravelRequests && !permissions?.tenders) {
    return '/sales-travel-requests';
  }

  const complaintsPath = resolveComplaintsLanding(user, permissions);
  if (complaintsPath) return complaintsPath;

  const apps = listWorkspaceApps(user, permissions);
  if (apps.length > 1) return '/home';
  if (apps.length === 1) return apps[0].path;

  return '/profile';
}

function findBestNavPathMatch(pathname) {
  return flattenNavItems()
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
}

export function canOpenPath(pathname, user, permissions) {
  if (!pathname || pathname === '/login' || pathname === '/403' || pathname === '/404') return false;
  if (pathname === '/' || pathname === '/profile' || pathname === '/home') return true;
  if (isSuperAdminUser(user)) return true;

  const match = findBestNavPathMatch(pathname);
  return match ? isNavItemAllowed(match, user, permissions) : false;
}
