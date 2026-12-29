import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveContractorFromTender } from './projectTenderPrefill.js';

describe('resolveContractorFromTender', () => {
  it('keeps manual contractor when selected tender has no contractorName', () => {
    const result = resolveContractorFromTender({
      currentContractor: 'NOTOFIRE',
      tenderContractor: '',
      lastTenderContractor: '',
    });
    assert.equal(result.contractor, 'NOTOFIRE');
  });

  it('keeps manual contractor even when selected tender has a different contractorName', () => {
    const result = resolveContractorFromTender({
      currentContractor: 'NOTOFIRE',
      tenderContractor: 'ABC Infra',
      lastTenderContractor: '',
    });
    assert.equal(result.contractor, 'NOTOFIRE');
  });

  it('auto-fills contractor from tender when contractor field is blank', () => {
    const result = resolveContractorFromTender({
      currentContractor: '',
      tenderContractor: 'ABC Infra',
      lastTenderContractor: '',
    });
    assert.deepEqual(result, {
      contractor: 'ABC Infra',
      nextLastTenderContractor: 'ABC Infra',
    });
  });

  it('updates auto-filled contractor when switching to another tender with a contractor', () => {
    const result = resolveContractorFromTender({
      currentContractor: 'ABC Infra',
      tenderContractor: 'XYZ Rail',
      lastTenderContractor: 'ABC Infra',
    });
    assert.deepEqual(result, {
      contractor: 'XYZ Rail',
      nextLastTenderContractor: 'XYZ Rail',
    });
  });

  it('preserves contractor if user manually edited an auto-filled value before switching tenders', () => {
    const result = resolveContractorFromTender({
      currentContractor: 'NOTOFIRE',
      tenderContractor: 'XYZ Rail',
      lastTenderContractor: 'ABC Infra',
    });
    assert.equal(result.contractor, 'NOTOFIRE');
  });
});
