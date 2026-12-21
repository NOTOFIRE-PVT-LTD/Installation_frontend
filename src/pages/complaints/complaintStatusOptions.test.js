import { test } from 'node:test';
import assert from 'node:assert/strict';
import { complaintStatusOptions, normalizeComplaintStatus } from './complaintUtils.js';

test('legacy Resolved matches the canonical status', () => {
  assert.equal(normalizeComplaintStatus('Resolved'), 'RESOLVED');
  assert.deepEqual(
    complaintStatusOptions('Resolved').map((opt) => opt.value),
    ['RESOLVED', 'CLOSED', 'REOPENED'],
  );
});

test('super admin can still pick the worker statuses', () => {
  const values = complaintStatusOptions('RESOLVED', { isSuperAdmin: true }).map((opt) => opt.value);
  assert.ok(values.includes('IN_PROGRESS'));
  assert.ok(values.includes('PENDING'));
});
