import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldSyncLockedAppFilter } from './appScopedUsersFilter.js';

test('initializes locked app filter when apps query param is missing', () => {
  assert.equal(shouldSyncLockedAppFilter('payflow', undefined, null), true);
  assert.equal(shouldSyncLockedAppFilter('payflowUser', '', null), true);
});

test('does not re-apply locked app filter when already set (preserves pagination)', () => {
  assert.equal(shouldSyncLockedAppFilter('payflow', 'payflow', 'payflow'), false);
  assert.equal(shouldSyncLockedAppFilter('payflow', 'payflow', null), false);
  assert.equal(shouldSyncLockedAppFilter('payflowUser', 'payflowUser', 'payflowUser'), false);
});

test('preserves widened multi-app filter on same route but resets when switching app routes', () => {
  assert.equal(shouldSyncLockedAppFilter('payflow', 'payflow,tenders', 'payflow'), false);
  assert.equal(shouldSyncLockedAppFilter('payflowUser', 'payflow', 'payflow'), true);
  assert.equal(shouldSyncLockedAppFilter(null, 'payflow', 'payflow'), false);
});
