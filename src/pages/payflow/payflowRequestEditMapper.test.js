import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mapRequestToFormValues,
  mergeRequestUsers,
  toInputDateValue,
} from './payflowRequestEditMapper.js';

test('toInputDateValue formats ISO timestamps to YYYY-MM-DD', () => {
  assert.equal(toInputDateValue('2026-12-09T00:00:00.000Z').startsWith('2026-12-'), true);
  assert.equal(toInputDateValue(null), '');
  assert.equal(toInputDateValue('invalid'), '');
});

test('mapRequestToFormValues maps legacy company/branch names to codes and fills bills & reviewers', () => {
  const req = {
    vendor: 'GEETANJALI POWERTRONICS',
    vendorAccountNumber: '1234567890',
    vendorIfsc: 'HDFC0001234',
    company: 'NotoFire',
    branch: 'Uttar Pradesh',
    category: 'CONNECTOR',
    subcategory: 'PIN',
    itemType: 'Raw Materials',
    bankName: 'HDFC Bank',
    paymentMode: 'NEFT',
    priority: 'High',
    payAgainst: 'Tax Invoice',
    creditDays: 30,
    totalOutstanding: 50000,
    amount: 48144,
    balanceAmount: 1856,
    description: 'Connectors batch',
    priceCheckBy: { user: { _id: 'u1', name: 'Daya RND', email: 'daya@example.com' } },
    purchaseOwner: { name: 'Legacy Person', email: 'legacy@example.com' },
    bills: [{ billNumber: 'BILL-1', billDate: '2026-12-09T00:00:00.000Z' }],
  };

  const values = mapRequestToFormValues(req, {
    companyCodes: { notofire: 'NOTO' },
    branchCodes: { 'uttar pradesh': 'UP' },
    users: [{ _id: 'u1', name: 'Daya RND', email: 'daya@example.com' }],
  });

  assert.equal(values.company, 'NOTO');
  assert.equal(values.branch, 'UP');
  assert.equal(values.creditDays, '30');
  assert.equal(values.totalOutstanding, '50000');
  assert.equal(values.amount, '48144');
  assert.equal(values.priceCheckBy, 'u1');
  assert.equal(values.purchaseOwner, 'legacy:legacy@example.com');
  assert.equal(values.bills.length, 1);
  assert.equal(values.bills[0].billNumber, 'BILL-1');

  const merged = mergeRequestUsers([{ _id: 'u1', name: 'Daya RND', email: 'daya@example.com' }], req);
  assert.equal(merged.length, 2);
  assert.equal(merged[1]._id, 'legacy:legacy@example.com');
});
