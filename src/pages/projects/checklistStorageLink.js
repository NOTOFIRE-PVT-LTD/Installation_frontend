const BARE_DOMAIN_RE = /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/?#].*)?$/i;

export function normalizeDriveLink(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (BARE_DOMAIN_RE.test(raw)) return `https://${raw}`;
  return raw;
}

export function toSafeOpenUrl(value) {
  const normalized = normalizeDriveLink(value);
  if (!normalized || normalized.length > 2048) return '';
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function isValidOptionalDriveLink(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return true;
  return Boolean(toSafeOpenUrl(raw));
}
