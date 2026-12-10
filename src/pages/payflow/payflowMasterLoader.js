const PREFERRED_PAGE_SIZE = 1000;
const FALLBACK_PAGE_SIZE = 100;

async function fetchMasterPage(listFn, resource, page, pageSize) {
  const { data } = await listFn(resource, {
    page,
    pageSize,
    sortField: 'name',
    sortOrder: 'asc',
  });
  return {
    items: Array.isArray(data?.data) ? data.data : [],
    totalPages: Math.max(Number(data?.meta?.totalPages) || 1, 1),
  };
}

async function fetchFirstPageWithFallback(listFn, resource) {
  try {
    const first = await fetchMasterPage(listFn, resource, 1, PREFERRED_PAGE_SIZE);
    return { ...first, pageSize: PREFERRED_PAGE_SIZE };
  } catch (err) {
    if (err?.response?.status !== 400) throw err;
    const first = await fetchMasterPage(listFn, resource, 1, FALLBACK_PAGE_SIZE);
    return { ...first, pageSize: FALLBACK_PAGE_SIZE };
  }
}

function dedupeByName(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = String(item?.name || '').trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Loads every page of a Payflow master resource and returns deduplicated records sorted A-Z. */
export async function fetchAllPayflowMasterRecords(listFn, resource) {
  const { items, totalPages, pageSize } = await fetchFirstPageWithFallback(listFn, resource);
  const rest = [];
  for (let page = 2; page <= totalPages; page += 1) {
    rest.push(fetchMasterPage(listFn, resource, page, pageSize));
  }
  const extraPages = rest.length ? await Promise.all(rest) : [];
  return dedupeByName([...items, ...extraPages.flatMap((p) => p.items)]);
}

/** Loads every page of a Payflow master resource and returns deduplicated names sorted A-Z. */
export async function fetchAllPayflowMasterNames(listFn, resource) {
  const records = await fetchAllPayflowMasterRecords(listFn, resource);
  return records.map((d) => d.name);
}

/** Extracts deduplicated sorted codes from company/branch records (falls back to name if code missing). */
export function extractMasterCodes(records) {
  const seen = new Set();
  return (records || [])
    .map((rec) => String(rec?.code || rec?.name || '').trim())
    .filter((code) => {
      const key = code.toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.localeCompare(b));
}

/** Builds a case-insensitive map from company/branch name (or code) to its code. */
export function buildNameToCodeMap(records) {
  const map = {};
  (records || []).forEach((rec) => {
    const code = String(rec?.code || '').trim();
    const name = String(rec?.name || '').trim();
    if (!code) return;
    if (name) map[name.toLowerCase()] = code;
    map[code.toLowerCase()] = code;
  });
  return map;
}

export function toMasterCode(value, codeMap) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  return codeMap?.[raw.toLowerCase()] || raw;
}
