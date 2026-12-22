import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CLOUDINARY_PDF_BYTES,
  PDF_COMPRESSION_PRESETS,
  formatCloudinaryError,
  formatFileSizeMb,
  isPdfFile,
  needsPdfCompression,
  pickCompressionPresets,
} from './pdfCompressPresets.js';

describe('pdfCompressPresets', () => {
  it('detects PDF files by MIME type or .pdf extension', () => {
    assert.equal(isPdfFile({ type: 'application/pdf', name: 'checklist' }), true);
    assert.equal(isPdfFile({ type: '', name: 'Signed_Checklist.PDF' }), true);
    assert.equal(isPdfFile({ type: 'image/jpeg', name: 'photo.jpg' }), false);
    assert.equal(isPdfFile(null), false);
  });

  it('flags only PDFs larger than 9.5 MB for compression', () => {
    assert.equal(
      needsPdfCompression({ type: 'application/pdf', name: 'small.pdf', size: 5 * 1024 * 1024 }),
      false
    );
    assert.equal(
      needsPdfCompression({ type: 'application/pdf', name: 'exact.pdf', size: MAX_CLOUDINARY_PDF_BYTES }),
      false
    );
    assert.equal(
      needsPdfCompression({ type: 'application/pdf', name: 'scan.pdf', size: 34_745_679 }),
      true
    );
    assert.equal(
      needsPdfCompression({ type: 'video/mp4', name: 'commissioning.mp4', size: 40 * 1024 * 1024 }),
      false
    );
  });

  it('picks progressively tighter starting presets for larger page counts', () => {
    assert.equal(pickCompressionPresets(6).length, PDF_COMPRESSION_PRESETS.length);
    assert.equal(pickCompressionPresets(18).length, PDF_COMPRESSION_PRESETS.length - 1);
    assert.equal(pickCompressionPresets(45).length, PDF_COMPRESSION_PRESETS.length - 2);
    assert.equal(pickCompressionPresets(80).length, 1);
  });

  it('formats Cloudinary raw byte size errors into readable MB text', () => {
    assert.equal(formatFileSizeMb(34_745_679), '33.1 MB');
    assert.equal(
      formatCloudinaryError('File size too large. Got 34745679. Maximum is 10485760.'),
      'File size too large (33.1 MB). Maximum allowed is 10.0 MB.'
    );
    assert.equal(formatCloudinaryError('Invalid signature'), 'Invalid signature');
  });
});
