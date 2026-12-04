import { ROLES } from '../../utils/constants';

const AVATAR_COLORS = ['#85581A', '#0369A1', '#15803D', '#7C3AED', '#B45309', '#0F766E', '#8A3B14'];

export function avatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

const SUPER_STYLE = {
  color: '#3A230B',
  bg: 'linear-gradient(135deg, #FFE997 0%, #D4A34E 100%)',
  border: '1px solid #C99846',
  isSuper: true,
};

const APP_ACCESS_BADGES = [
  { key: 'contractorAttendance', label: 'Contractor Attendance', color: '#b45309', bg: '#fffbeb' },
  { key: 'billing', label: 'Billing', color: '#475569', bg: '#F1F5F9' },
  { key: 'quotations', label: 'Quotations', color: '#4f46e5', bg: '#eef2ff' },
  { key: 'proformaInvoices', label: 'Proforma Invoices', color: '#0369a1', bg: '#e0f2fe' },
  { key: 'deliveryChallans', label: 'Delivery Challans', color: '#0e7490', bg: '#ecfeff' },
  { key: 'financialDocuments', label: 'Finance Docs', color: '#0F766E', bg: '#F0FDFA' },
  { key: 'inspections', label: 'Inspections', color: '#B45309', bg: '#FEF3C7' },
  { key: 'accounts', label: 'Accounts', color: '#6B21A8', bg: '#FAF5FF' },
  { key: 'itemsMaster', label: 'Items Master', color: '#db2777', bg: '#fdf2f8' },
  { key: 'stockItems', label: 'Stock Items', color: '#ea580c', bg: '#fff7ed' },
  { key: 'bom', label: 'BOM', color: '#0284c7', bg: '#e0f2fe' },
  { key: 'atlantaPayments', label: 'Atlanta Payments', color: '#047857', bg: '#ECFDF5' },
  { key: 'salesTravelRequests', label: 'Sales Travel', color: '#0369A1', bg: '#E0F2FE' },
  { key: 'shipping', label: 'Shipping', color: '#B45309', bg: '#FEF3C7' },
  { key: 'importControl', label: 'Import Control', color: '#4338CA', bg: '#EEF2FF' },
  { key: 'leadTrack', label: 'LeadTrack', color: '#563310', bg: '#FAE2B4' },
  { key: 'auditLogs', label: 'Audit Logs', color: '#6366f1', bg: '#eef2ff' },
];

function hasFlag(row, permKey, fallback) {
  if (row?.permissions && typeof row.permissions === 'object') {
    return Boolean(row.permissions[permKey]);
  }
  return Boolean(fallback);
}

function getAdminDesignation(row) {
  const hasComplaints = hasFlag(row, 'complaints', row.adminType === 'COMPLAINT_COORDINATOR');
  const hasAttendance =
    hasFlag(row, 'attendance', row.adminType === 'SALES_COORDINATOR') ||
    Boolean(row?.permissions?.salespersonTracking);
  const hasTenders = hasFlag(row, 'tenders', row.adminType === 'TENDER_COORDINATOR');

  if (hasComplaints && !hasAttendance) {
    return {
      label: 'Admin · Complaint Resolution',
      color: '#8A3B14',
      bg: 'rgba(212, 163, 78, 0.22)',
      border: '1px solid rgba(212, 163, 78, 0.5)',
    };
  }
  if (hasAttendance && !hasComplaints) {
    return {
      label: 'Admin · Attendance & Sales',
      color: '#583714',
      bg: 'rgba(88, 55, 20, 0.12)',
      border: '1px solid rgba(88, 55, 20, 0.3)',
    };
  }
  if (hasTenders && !hasComplaints && !hasAttendance) {
    return { label: 'Admin · Tenders', color: '#4338CA', bg: '#EEF2FF', border: '1px solid #C7D2FE' };
  }
  return {
    label: 'Admin',
    color: '#583714',
    bg: 'rgba(212, 163, 78, 0.18)',
    border: '1px solid rgba(212, 163, 78, 0.35)',
  };
}

export function getDesignationInfo(row) {
  if (row?.adminType === 'SUPER_ADMIN' || row?.email === 'super.admin@demo.local' || row?.email === 'admin@nfsite.com') {
    return { label: 'Super Admin', ...SUPER_STYLE };
  }
  if (row?.appSuperAdmin) {
    const app = hasFlag(row, 'complaints', row.adminType === 'COMPLAINT_COORDINATOR')
      ? 'Complaint Resolution'
      : hasFlag(row, 'attendance', row.adminType === 'SALES_COORDINATOR')
        ? 'Attendance'
        : hasFlag(row, 'tenders', row.adminType === 'TENDER_COORDINATOR')
          ? 'Tenders'
          : 'App';
    return { label: `Super Admin · ${app}`, ...SUPER_STYLE };
  }
  if (row?.role === ROLES.ADMIN) return getAdminDesignation(row);
  if (row?.jobRole === 'SALESPERSON') {
    return { label: 'Salesperson', color: '#15803D', bg: '#DCFCE7', border: '1px solid #BBF7D0' };
  }
  return { label: 'Field Engineer', color: '#0369A1', bg: '#E0F2FE', border: '1px solid #BAE6FD' };
}

export function getUserAppAccess(row) {
  if (row?.adminType === 'SUPER_ADMIN' || row?.email === 'super.admin@demo.local' || row?.email === 'admin@nfsite.com') {
    return [{ label: 'All Apps (Full Access)', isSuper: true }];
  }
  const p = row?.permissions || {};
  const apps = [];
  const hasAtt =
    hasFlag(row, 'attendance', row?.jobRole === 'SALESPERSON' || row?.adminType === 'SALES_COORDINATOR') ||
    Boolean(p.salespersonTracking);
  if (hasAtt) apps.push({ label: 'Attendance', color: '#85581A', bg: 'rgba(212, 163, 78, 0.16)' });
  if (hasFlag(row, 'complaints', row?.adminType === 'COMPLAINT_COORDINATOR')) {
    apps.push({ label: 'Complaint Resolution', color: '#8A3B14', bg: '#FDF3EC' });
  }
  if (p.projects || (row.role !== ROLES.ADMIN && p.projects !== false)) {
    apps.push({ label: 'Projects', color: '#0369A1', bg: '#F0F9FF' });
  }
  if (hasFlag(row, 'tenders', row?.adminType === 'TENDER_COORDINATOR')) {
    apps.push({ label: 'Tenders', color: '#4338CA', bg: '#EEF2FF' });
  }
  if (p.payflow || p.payflowUser) apps.push({ label: 'Payflow', color: '#0F766E', bg: '#F0FDFA' });
  APP_ACCESS_BADGES.forEach((badge) => {
    if (p[badge.key]) apps.push({ label: badge.label, color: badge.color, bg: badge.bg });
  });
  return apps.length ? apps : [{ label: 'Standard Access', color: '#64748B', bg: '#F8FAFC' }];
}

export function filterAppOptionForActor(key, user, permissions) {
  if (permissions && typeof permissions === 'object') {
    if (key === 'attendance') return Boolean(permissions.attendance || permissions.salespersonTracking);
    return Boolean(permissions[key]);
  }
  if (key === 'complaints') return user?.adminType === 'COMPLAINT_COORDINATOR';
  if (key === 'attendance') return user?.adminType === 'SALES_COORDINATOR';
  if (key === 'tenders') return user?.adminType === 'TENDER_COORDINATOR';
  return false;
}
