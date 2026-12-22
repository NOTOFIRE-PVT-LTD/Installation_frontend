const STORAGE_PREFIX = 'payflow_item_desc_history_';
const MAX_HISTORY_ITEMS = 100;

export function storageKeyForUser(userId) {
  const safeId = String(userId || '').trim();
  return safeId ? `${STORAGE_PREFIX}${safeId}` : '';
}

export function mergeDescriptionHistory(localItems = [], serverItems = [], limit = MAX_HISTORY_ITEMS) {
  const seen = new Set();
  const merged = [];
  for (const raw of [...(localItems || []), ...(serverItems || [])]) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(trimmed);
    if (merged.length >= limit) break;
  }
  return merged;
}

export function readLocalDescriptionHistory(userId) {
  const key = storageKeyForUser(userId);
  if (!key || typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? mergeDescriptionHistory(parsed, []) : [];
  } catch {
    return [];
  }
}

export function saveLocalDescriptionHistory(userId, description) {
  const trimmed = String(description || '').trim();
  const existing = readLocalDescriptionHistory(userId);
  if (!trimmed) return existing;
  const updated = mergeDescriptionHistory([trimmed], existing);
  const key = storageKeyForUser(userId);
  if (key && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }
  return updated;
}
