import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_SCAN_PAGES, selectScanPageNumbers } from './pdfScanRender.js';

describe('pdfScanRender.selectScanPageNumbers', () => {
  it('selects all pages for a pure scanned PDF with zero text tokens', () => {
    const pages = [[], [], []];
    assert.deepEqual(selectScanPageNumbers(pages, ''), [1, 2, 3]);
  });

  it('caps scanned pages at MAX_SCAN_PAGES for huge scanned PDFs', () => {
    const pages = Array.from({ length: 18 }, () => []);
    const selected = selectScanPageNumbers(pages, '');
    assert.equal(selected.length, MAX_SCAN_PAGES);
    assert.equal(selected[0], 1);
    assert.equal(selected[selected.length - 1], MAX_SCAN_PAGES);
  });

  it('treats sparse watermark/page-number-only PDFs as scans', () => {
    const pages = [[{ text: 'Page 1 of 2' }], [{ text: 'Page 2 of 2' }]];
    assert.deepEqual(selectScanPageNumbers(pages, '--- Page 1 ---\nPage 1 of 2'), [1, 2]);
  });

  it('renders scanned BOQ pages in a hybrid PDF with a digital cover letter', () => {
    const coverTokens = [
      {
        text: 'GOVERNMENT OF INDIA MINISTRY OF RAILWAYS LETTER OF ACCEPTANCE FOR SUPPLY AND INSTALLATION OF FIRE ALARM SYSTEM AT STATIONS UNDER DIVISION',
      },
    ];
    const pages = [coverTokens, [], []];
    const extracted = `--- Page 1 ---\n${coverTokens[0].text}`;
    assert.deepEqual(selectScanPageNumbers(pages, extracted), [2, 3]);
  });

  it('renders even a single scanned BOQ page when digital pages have no table rows', () => {
    const prose = {
      text: 'This Letter of Acceptance is issued in favour of the contractor for execution of work as per general conditions of contract and approved specifications.',
    };
    const pages = [[prose], [prose], [prose], []];
    const extracted = `--- Page 1 ---\n${prose.text}\n--- Page 2 ---\n${prose.text}\n--- Page 3 ---\n${prose.text}`;
    assert.deepEqual(selectScanPageNumbers(pages, extracted), [4]);
  });

  it('keeps digital table PDFs on the fast text-only path even with one trailing blank/stamp page', () => {
    const tablePage = [
      { text: '1 | Monitor Module | 10 | 50000' },
      { text: '2 | Control Module | 12 | 60000' },
      { text: '3 | Isolator Module | 8 | 24000' },
      { text: '4 | Hooter Cum Strobe | 15 | 45000' },
    ];
    const pages = [tablePage, tablePage, tablePage, []];
    const extracted = [1, 2, 3]
      .map((n) => `--- Page ${n} ---\n${tablePage.map((t) => t.text).join('\n')}`)
      .join('\n\n');
    assert.deepEqual(selectScanPageNumbers(pages, extracted), []);
  });

  it('returns empty array when every page has full selectable text', () => {
    const tokens = [{ text: 'Schedule A | Item Description | Qty | Bid Amount | 125000' }];
    assert.deepEqual(selectScanPageNumbers([tokens, tokens, tokens], 'Schedule A | 125000'), []);
  });
});
