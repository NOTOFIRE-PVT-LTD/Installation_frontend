import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PI_TERMS_METRICS,
  buildPiInfoRows,
  planTermsChunks,
} from './proformaInvoicePdfLayout.js';

describe('proformaInvoicePdfLayout', () => {
  it('labels the invoice date row as PI Date in the PDF header', () => {
    const rows = buildPiInfoRows({
      piDate: '2026-12-26T00:00:00.000Z',
      piNumber: 'VC/PI/QSHE/2026-27/0501',
      company: { gstin: '09AAHCV4330N1ZW' },
    });
    assert.equal(rows[0][0], 'PI Date:');
    assert.match(rows[0][1], /2026/);
    assert.deepEqual(rows[1], ['PI No.:', 'VC/PI/QSHE/2026-27/0501']);
    assert.deepEqual(rows[2], ['GST:', '09AAHCV4330N1ZW']);
  });

  it('starts long Terms & Conditions immediately below Net Amount and splits onto Page 2', () => {
    const lines = Array.from({ length: 55 }, (_, i) => `Term line ${i + 1}`);
    const startY = 148;
    const pageHeight = 297;
    const chunks = planTermsChunks(lines, startY, pageHeight);

    assert.equal(chunks.length, 2);
    assert.equal(chunks[0].addPage, false);
    assert.equal(chunks[0].y, startY);
    assert.equal(chunks[0].showTitle, true);
    assert.ok(chunks[0].y + chunks[0].height <= pageHeight - PI_TERMS_METRICS.pageBottomMargin);

    assert.equal(chunks[1].addPage, true);
    assert.equal(chunks[1].y, PI_TERMS_METRICS.pageTop);
    assert.equal(chunks[1].showTitle, false);
    assert.equal(chunks[0].lines.length + chunks[1].lines.length, lines.length);
  });

  it('keeps short Terms & Conditions in a single box right below Net Amount', () => {
    const lines = ['1. Freight extra.', '2. Valid for 15 days.'];
    const chunks = planTermsChunks(lines, 160, 297);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].addPage, false);
    assert.equal(chunks[0].y, 160);
    assert.equal(chunks[0].showTitle, true);
    assert.deepEqual(chunks[0].lines, lines);
  });

  it('skips blank separator lines at a page split so continuation starts cleanly', () => {
    const lines = Array.from({ length: 40 }, (_, i) => (i === 32 || i === 33 ? '' : `Line ${i + 1}`));
    const chunks = planTermsChunks(lines, 150, 297);
    assert.equal(chunks.length, 2);
    assert.notEqual(chunks[0].lines.at(-1), '');
    assert.notEqual(chunks[1].lines[0], '');
  });

  it('moves heading to next page when too little space remains to avoid an orphaned header', () => {
    const lines = ['Line 1', 'Line 2', 'Line 3'];
    const chunks = planTermsChunks(lines, 278, 297);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].addPage, true);
    assert.equal(chunks[0].y, PI_TERMS_METRICS.pageTop);
    assert.equal(chunks[0].showTitle, true);
  });
});
