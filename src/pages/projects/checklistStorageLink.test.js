import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeDriveLink,
  toSafeOpenUrl,
  isValidOptionalDriveLink,
} from './checklistStorageLink.js';

describe('checklistStorageLink helpers', () => {
  it('returns empty string for blank inputs and treats blank as valid optional', () => {
    assert.equal(normalizeDriveLink('   '), '');
    assert.equal(toSafeOpenUrl(''), '');
    assert.equal(isValidOptionalDriveLink(''), true);
    assert.equal(isValidOptionalDriveLink(null), true);
  });

  it('auto-prepends https:// to bare Google Drive domain links', () => {
    const raw = 'drive.google.com/drive/folders/1AbC_dEf?usp=sharing';
    assert.equal(
      normalizeDriveLink(raw),
      'https://drive.google.com/drive/folders/1AbC_dEf?usp=sharing'
    );
    assert.equal(
      toSafeOpenUrl(raw),
      'https://drive.google.com/drive/folders/1AbC_dEf?usp=sharing'
    );
    assert.equal(isValidOptionalDriveLink(raw), true);
  });

  it('preserves full https:// Google Drive links', () => {
    const link = 'https://drive.google.com/file/d/12345/view?usp=drive_link';
    assert.equal(toSafeOpenUrl(link), link);
    assert.equal(isValidOptionalDriveLink(link), true);
  });

  it('rejects javascript: URLs and non-URL plain text', () => {
    assert.equal(toSafeOpenUrl('javascript:alert(1)'), '');
    assert.equal(isValidOptionalDriveLink('javascript:alert(1)'), false);
    assert.equal(toSafeOpenUrl('not a link'), '');
    assert.equal(isValidOptionalDriveLink('not a link'), false);
  });
});
