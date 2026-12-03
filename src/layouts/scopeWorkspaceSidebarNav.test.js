import test from 'node:test';
import assert from 'node:assert/strict';
import { scopeWorkspaceSidebarNav } from './scopeWorkspaceSidebarNav.js';

const BASE_ITEMS = [
  { label: 'Home', path: '/home' },
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Users', path: '/users' },
  { label: 'Complaint Resolution', path: '/complaints/dashboard', permission: 'complaints' },
  { label: 'All Tickets', path: '/complaints', permission: 'complaints' },
  { label: 'Users', path: '/complaints/users', permission: 'complaints' },
  { label: 'Attendance', path: '/attendance', permission: 'attendance' },
  { label: 'Approvals', path: '/approvals', permission: 'claimApprovals' },
  { label: 'WhatsApp Logs', path: '/whatsapp-logs', permission: 'users' },
];

const HUB_APPS = [
  { label: 'Complaint Resolution', path: '/complaints/dashboard', permission: 'complaints' },
  { label: 'Attendance', path: '/attendance', permission: 'attendance' },
];

test('multi-app hub sidebar includes Dashboard, Users, and hub admin links', () => {
  const result = scopeWorkspaceSidebarNav(BASE_ITEMS, '/home', {
    bothApps: true,
    hubApps: HUB_APPS,
  });
  const paths = result.map((i) => i.path);
  assert.deepEqual(paths, [
    '/apps',
    '/dashboard',
    '/users',
    '/complaints/dashboard',
    '/attendance',
    '/approvals',
    '/whatsapp-logs',
  ]);
});

test('multi-app sidebar stays on hub when visiting /users', () => {
  const result = scopeWorkspaceSidebarNav(BASE_ITEMS, '/users', {
    bothApps: false,
    hubApps: HUB_APPS,
  });
  const paths = result.map((i) => i.path);
  assert.equal(paths[0], '/home');
  assert.ok(paths.includes('/users'));
  assert.ok(paths.includes('/attendance'));
});

test('single-app sidebar scopes strictly to that app without global /users', () => {
  const complaintOnlyItems = [
    { label: 'Home', path: '/home' },
    { label: 'Users', path: '/users' },
    { label: 'Complaint Resolution', path: '/complaints/dashboard', permission: 'complaints' },
    { label: 'All Tickets', path: '/complaints', permission: 'complaints' },
    { label: 'Users', path: '/complaints/users', permission: 'complaints' },
  ];
  const result = scopeWorkspaceSidebarNav(complaintOnlyItems, '/home', {
    bothApps: false,
    hubApps: [{ label: 'Complaint Resolution', path: '/complaints/dashboard', permission: 'complaints' }],
  });
  assert.deepEqual(
    result.map((i) => i.path),
    ['/complaints/dashboard', '/complaints', '/complaints/users'],
  );
  assert.equal(result[0].label, 'Dashboard');
});
