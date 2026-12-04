import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStayOnWorkspacePath,
  pathOwnerPermission,
} from './appPathOwners.js';
import {
  isSingleAppMode,
  resolveWorkspaceLandingPath,
} from './workspaceLanding.js';
import { scopeWorkspaceSidebarNav } from '../layouts/scopeWorkspaceSidebarNav.js';

const PAYFLOW_AND_AUDIT_ITEMS = [
  { label: 'Home', path: '/home', permission: null },
  { label: 'Audit Logs', path: '/audit-logs', permission: 'auditLogs', userPermission: 'complaints' },
  { label: 'Payment Requests', path: '/payflow-requests', permission: 'payflowUser', userPermission: 'payflowUser' },
];

test('stale COMPLAINT_COORDINATOR with complaints=false lands on /home, not /complaints/dashboard', () => {
  const jatin = { role: 'Admin', adminType: 'COMPLAINT_COORDINATOR', jobRole: 'INSTALLER' };
  const perms = { complaints: false, auditLogs: true, payflowUser: true };
  const hubApps = [PAYFLOW_AND_AUDIT_ITEMS[2]];

  const landing = resolveWorkspaceLandingPath(jatin, perms, {
    apps: hubApps,
    allowedItems: PAYFLOW_AND_AUDIT_ITEMS,
  });
  assert.equal(landing, '/home');
  assert.equal(isSingleAppMode(PAYFLOW_AND_AUDIT_ITEMS, hubApps), false);
  assert.equal(canStayOnWorkspacePath('/audit-logs', jatin, perms, PAYFLOW_AND_AUDIT_ITEMS), true);
  assert.equal(canStayOnWorkspacePath('/payflow-requests', jatin, perms, PAYFLOW_AND_AUDIT_ITEMS), true);
  assert.equal(canStayOnWorkspacePath('/complaints/dashboard', jatin, perms, PAYFLOW_AND_AUDIT_ITEMS), false);
});

test('non-complaints admin on /audit-logs keeps hub sidebar with Payment Requests and Home', () => {
  const hubApps = [PAYFLOW_AND_AUDIT_ITEMS[2]];
  const onAudit = scopeWorkspaceSidebarNav(PAYFLOW_AND_AUDIT_ITEMS, '/audit-logs', {
    bothApps: false,
    hubApps,
  });
  assert.deepEqual(
    onAudit.map((i) => i.path),
    ['/home', '/payflow-requests', '/audit-logs'],
  );

  const onPayflow = scopeWorkspaceSidebarNav(PAYFLOW_AND_AUDIT_ITEMS, '/payflow-requests', {
    bothApps: false,
    hubApps,
  });
  assert.deepEqual(
    onPayflow.map((i) => i.path),
    ['/home', '/payflow-requests'],
  );
});

test('pure complaint coordinator stays inside Complaints sidebar even on /audit-logs', () => {
  const gaurav = { role: 'Admin', adminType: 'COMPLAINT_COORDINATOR' };
  const perms = { complaints: true, users: true, auditLogs: true };
  const items = [
    { label: 'Home', path: '/home', permission: null },
    { label: 'Users', path: '/users', permission: 'users' },
    { label: 'Complaint Resolution', path: '/complaints/dashboard', permission: 'complaints' },
    { label: 'All Tickets', path: '/complaints', permission: 'complaints' },
    { label: 'Users', path: '/complaints/users', permission: 'complaints' },
    { label: 'Audit Logs', path: '/audit-logs', permission: 'auditLogs', userPermission: 'complaints' },
  ];
  const hubApps = [items[2]];

  assert.equal(
    resolveWorkspaceLandingPath(gaurav, perms, { apps: hubApps, allowedItems: items }),
    '/complaints/dashboard',
  );
  const onAudit = scopeWorkspaceSidebarNav(items, '/audit-logs', { bothApps: false, hubApps });
  assert.deepEqual(
    onAudit.map((i) => i.path),
    ['/complaints/dashboard', '/complaints', '/complaints/users', '/audit-logs'],
  );
  assert.equal(canStayOnWorkspacePath('/audit-logs', gaurav, { complaints: true }, items), true);
});

test('salesperson with attendance revoked does not loop on /attendance', () => {
  const user = { role: 'User', jobRole: 'SALESPERSON' };
  const perms = { attendance: false, salespersonTracking: false, payflowUser: true };
  const payflowApp = { label: 'Payment Requests', path: '/payflow-requests', permission: 'payflowUser' };

  const landing = resolveWorkspaceLandingPath(user, perms, {
    apps: [payflowApp],
    allowedItems: [{ label: 'Home', path: '/home' }, payflowApp],
  });
  assert.equal(landing, '/payflow-requests');
});

test('inventory and billing standalone modules have path owners and valid single-app landing', () => {
  assert.equal(pathOwnerPermission('/items-master'), 'itemsMaster');
  assert.equal(pathOwnerPermission('/stock-items'), 'stockItems');
  assert.equal(pathOwnerPermission('/bom'), 'bom');
  assert.equal(pathOwnerPermission('/quotations'), 'quotations');
  assert.equal(pathOwnerPermission('/proforma-invoices'), 'proformaInvoices');
  assert.equal(pathOwnerPermission('/delivery-challans'), 'deliveryChallans');
  assert.equal(pathOwnerPermission('/call-letters'), 'financialDocuments');

  const prince = { role: 'Admin' };
  const itemsMasterApp = { label: 'Items Master', path: '/items-master', permission: 'itemsMaster' };
  assert.equal(
    resolveWorkspaceLandingPath(prince, { itemsMaster: true }, {
      apps: [itemsMasterApp],
      allowedItems: [{ label: 'Home', path: '/home' }, itemsMasterApp],
    }),
    '/items-master',
  );
});

test('auditLogs-only admin lands directly on /audit-logs instead of /profile', () => {
  const admin = { role: 'Admin', adminType: 'GENERAL_ADMIN' };
  const auditOnly = [
    { label: 'Home', path: '/home', permission: null },
    { label: 'Audit Logs', path: '/audit-logs', permission: 'auditLogs', userPermission: 'complaints' },
  ];
  assert.equal(
    resolveWorkspaceLandingPath(admin, { auditLogs: true }, { apps: [], allowedItems: auditOnly }),
    '/audit-logs',
  );
});
