import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeDescriptionHistory,
  storageKeyForUser,
} from './payflowDescriptionHistory.js';

describe('payflowDescriptionHistory helpers', () => {
  it('merges recent local items ahead of server items and deduplicates case-insensitively', () => {
    const merged = mergeDescriptionHistory(
      ['COURIER CHARGES', '  '],
      ['courier charges', 'ATC GST AUDIT FY 23-24 - Professional Fees', 'FREIGHT']
    );
    assert.deepEqual(merged, [
      'COURIER CHARGES',
      'ATC GST AUDIT FY 23-24 - Professional Fees',
      'FREIGHT',
    ]);
  });

  it('caps merged history at the requested limit', () => {
    const merged = mergeDescriptionHistory(['A', 'B'], ['C', 'D'], 3);
    assert.deepEqual(merged, ['A', 'B', 'C']);
  });

  it('builds a user-scoped storage key and returns empty when userId is missing', () => {
    assert.equal(storageKeyForUser('abc123'), 'payflow_item_desc_history_abc123');
    assert.equal(storageKeyForUser(''), '');
    assert.equal(storageKeyForUser(null), '');
  });
});
