import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNameToCodeMap,
  extractMasterCodes,
  fetchAllPayflowMasterNames,
  fetchAllPayflowMasterRecords,
  toMasterCode,
} from './payflowMasterLoader.js';

test('fetches all pages when totalPages exceeds 1 and deduplicates names', async () => {
  const calls = [];
  const listFn = async (resource, params) => {
    calls.push({ resource, params });
    if (params.page === 1) {
      return {
        data: {
          data: [{ name: 'ALPHA' }, { name: 'BETA' }],
          meta: { totalPages: 2 },
        },
      };
    }
    return {
      data: {
        data: [{ name: 'BETA' }, { name: 'GAMMA' }],
        meta: { totalPages: 2 },
      },
    };
  };

  const names = await fetchAllPayflowMasterNames(listFn, 'categories');
  assert.deepEqual(names, ['ALPHA', 'BETA', 'GAMMA']);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].params.pageSize, 1000);
  assert.equal(calls[0].params.sortField, 'name');
  assert.equal(calls[0].params.sortOrder, 'asc');
});

test('loads full vendor records including accountNumber and ifscCode across fallback pages', async () => {
  const all = Array.from({ length: 736 }, (_, i) => ({
    _id: `v_${i + 1}`,
    name: `VENDOR_${String(i + 1).padStart(3, '0')}`,
    accountNumber: `10000000${String(i + 1).padStart(4, '0')}`,
    ifscCode: 'HDFC0001234',
  }));
  const listFn = async (_resource, { page, pageSize }) => {
    if (pageSize > 100) {
      const err = new Error('Validation failed');
      err.response = { status: 400 };
      throw err;
    }
    const start = (page - 1) * pageSize;
    return {
      data: {
        data: all.slice(start, start + pageSize),
        meta: { totalPages: Math.ceil(all.length / pageSize) },
      },
    };
  };

  const vendors = await fetchAllPayflowMasterRecords(listFn, 'vendors');
  assert.equal(vendors.length, 736);
  assert.equal(vendors[0].name, 'VENDOR_001');
  assert.equal(vendors[735].accountNumber, '100000000736');
  assert.equal(vendors[735].ifscCode, 'HDFC0001234');
});

test('extractMasterCodes returns sorted deduplicated company and branch codes only', () => {
  const codes = extractMasterCodes([
    { name: 'Uttarakhand', code: 'UK' },
    { name: 'Delhi', code: 'DL' },
    { name: 'Delhi Dup', code: 'DL' },
    { name: 'Fallback Co', code: '' },
  ]);
  assert.deepEqual(codes, ['DL', 'Fallback Co', 'UK']);
});

test('buildNameToCodeMap and toMasterCode map full names and existing codes to codes', () => {
  const companyMap = buildNameToCodeMap([
    { name: 'NotoFire', code: 'NOTO' },
    { name: 'Atlanta (L)', code: 'ATCL' },
  ]);
  const branchMap = buildNameToCodeMap([
    { name: 'Uttar Pradesh', code: 'UP' },
    { name: 'Uttarakhand', code: 'UK' },
  ]);
  assert.equal(toMasterCode('NotoFire', companyMap), 'NOTO');
  assert.equal(toMasterCode('ATCL', companyMap), 'ATCL');
  assert.equal(toMasterCode('Uttar Pradesh', branchMap), 'UP');
  assert.equal(toMasterCode('Unknown', branchMap), 'Unknown');
});
