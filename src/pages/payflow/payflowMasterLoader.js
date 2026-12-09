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
