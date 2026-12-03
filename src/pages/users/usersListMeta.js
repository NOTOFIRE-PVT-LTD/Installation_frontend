import { ROLES } from '../../utils/constants';

const AVATAR_COLORS = ['#85581A', '#0369A1', '#15803D', '#7C3AED', '#B45309', '#0F766E', '#8A3B14'];

export function avatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function getDesignationInfo(row) {
  if (row?.adminType === 'SUPER_ADMIN' || row?.email === 'super.admin@demo.local' || row?.email === 'admin@nfsite.com') {
    return {
      label: 'Super Admin',
      color: '#3A230B',
      bg: 'linear-gradient(135deg, #FFE997 0%, #D4A34E 100%)',
      border: '1px solid #C99846',
      isSuper: true,
    };
  }
  if (row?.appSuperAdmin) {
    const app =
      row.adminType === 'COMPLAINT_COORDINATOR' || row.permissions?.complaints
        ? 'Complaint Resolution'
        : row.adminType === 'SALES_COORDINATOR' || row.permissions?.attendance
          ? 'Attendance'
          : row.adminType === 'TENDER_COORDINATOR' || row.permissions?.tenders
            ? 'Tenders'
            : 'App';
    return {
      label: `Super Admin · ${app}`,
      color: '#3A230B',
      bg: 'linear-gradient(135deg, #FFE997 0%, #D4A34E 100%)',
      border: '1px solid #C99846',
      isSuper: true,
    };
  }
  if (row?.role === ROLES.ADMIN) {
    if (row.adminType === 'COMPLAINT_COORDINATOR' || (row.permissions?.complaints && !row.permissions?.salespersonTracking)) {
      return {
        label: 'Admin · Complaint Resolution',
        color: '#8A3B14',
        bg: 'rgba(212, 163, 78, 0.22)',
        border: '1px solid rgba(212, 163, 78, 0.5)',
      };
    }
    if (row.adminType === 'SALES_COORDINATOR' || (row.permissions?.attendance && !row.permissions?.complaints)) {
      return {
        label: 'Admin · Attendance & Sales',
        color: '#583714',
        bg: 'rgba(88, 55, 20, 0.12)',
        border: '1px solid rgba(88, 55, 20, 0.3)',
      };
    }
    if (row.adminType === 'TENDER_COORDINATOR' || row.permissions?.tenders) {
      return {
        label: 'Admin · Tenders',
        color: '#4338CA',
        bg: '#EEF2FF',
        border: '1px solid #C7D2FE',
      };
    }
    return {
      label: 'Admin',
      color: '#583714',
      bg: 'rgba(212, 163, 78, 0.18)',
      border: '1px solid rgba(212, 163, 78, 0.35)',
    };
  }
  if (row?.jobRole === 'SALESPERSON') {
    return {
      label: 'Salesperson',
      color: '#15803D',
      bg: '#DCFCE7',
      border: '1px solid #BBF7D0',
    };
  }
  return {
    label: 'Field Engineer',
    color: '#0369A1',
    bg: '#E0F2FE',
    border: '1px solid #BAE6FD',
  };
}

export function getUserAppAccess(row) {
  if (row?.adminType === 'SUPER_ADMIN' || row?.email === 'super.admin@demo.local' || row?.email === 'admin@nfsite.com') {
    return [{ label: 'All Apps (Full Access)', isSuper: true }];
  }
  const p = row?.permissions || {};
  const apps = [];
  if (p.attendance || p.salespersonTracking || row?.jobRole === 'SALESPERSON' || row?.adminType === 'SALES_COORDINATOR') {
    apps.push({ label: 'Attendance', color: '#85581A', bg: 'rgba(212, 163, 78, 0.16)' });
  }
  if (p.contractorAttendance) apps.push({ label: 'Contractor Attendance', color: '#b45309', bg: '#fffbeb' });
  if (p.complaints || row?.adminType === 'COMPLAINT_COORDINATOR') {
    apps.push({ label: 'Complaint Resolution', color: '#8A3B14', bg: '#FDF3EC' });
  }
  if (p.projects || (row.role !== ROLES.ADMIN && p.projects !== false)) {
    apps.push({ label: 'Projects', color: '#0369A1', bg: '#F0F9FF' });
  }
  if (p.tenders || row?.adminType === 'TENDER_COORDINATOR') {
    apps.push({ label: 'Tenders', color: '#4338CA', bg: '#EEF2FF' });
  }
  if (p.billing) apps.push({ label: 'Billing', color: '#475569', bg: '#F1F5F9' });
  if (p.financialDocuments) apps.push({ label: 'Finance Docs', color: '#0F766E', bg: '#F0FDFA' });
  if (p.inspections) apps.push({ label: 'Inspections', color: '#B45309', bg: '#FEF3C7' });
  if (p.accounts) apps.push({ label: 'Accounts', color: '#6B21A8', bg: '#FAF5FF' });
  if (p.atlantaPayments) apps.push({ label: 'Atlanta Payments', color: '#047857', bg: '#ECFDF5' });
  if (p.payflow || p.payflowUser) apps.push({ label: 'Payflow', color: '#0F766E', bg: '#F0FDFA' });
  if (p.salesTravelRequests) apps.push({ label: 'Sales Travel', color: '#0369A1', bg: '#E0F2FE' });
  if (p.shipping) apps.push({ label: 'Shipping', color: '#B45309', bg: '#FEF3C7' });
  if (p.importControl) apps.push({ label: 'Import Control', color: '#4338CA', bg: '#EEF2FF' });
  if (apps.length === 0) return [{ label: 'Standard Access', color: '#64748B', bg: '#F8FAFC' }];
  return apps;
}

export function filterAppOptionForActor(key, user, permissions) {
  if (key === 'complaints') return user?.adminType === 'COMPLAINT_COORDINATOR' || Boolean(permissions?.complaints);
  if (key === 'attendance') {
    return user?.adminType === 'SALES_COORDINATOR' || Boolean(permissions?.attendance || permissions?.salespersonTracking);
  }
  if (key === 'tenders') return user?.adminType === 'TENDER_COORDINATOR' || Boolean(permissions?.tenders);
  return Boolean(permissions?.[key]);
}
