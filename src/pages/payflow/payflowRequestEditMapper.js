import { toMasterCode } from './payflowMasterLoader.js';

const PERSON_FIELDS = ['priceCheckBy', 'quantityCheckedBy', 'qualityCheckedBy', 'purchaseOwner'];

export function toInputDateValue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function personKey(person) {
  const id = person?.user?._id || person?.user;
  if (id) return String(id);
  const email = String(person?.email || '').trim().toLowerCase();
  if (email) return `legacy:${email}`;
  const name = String(person?.name || '').trim();
  return name ? `legacy:${name.toLowerCase()}` : '';
}

/** Ensures existing request reviewers stay selectable in dropdowns even before/without userOptions match. */
export function mergeRequestUsers(users = [], request = null) {
  const list = [...(users || [])];
  if (!request) return list;
  const byId = new Set(list.map((u) => String(u._id)));
  const byEmail = new Set(list.map((u) => String(u.email || '').trim().toLowerCase()).filter(Boolean));

  PERSON_FIELDS.forEach((field) => {
    const p = request[field];
    const name = p?.user?.name || p?.name || '';
    const email = p?.user?.email || p?.email || '';
    if (!name && !email) return;
    const id = p?.user?._id || p?.user;
    if (id && byId.has(String(id))) return;
    if (email && byEmail.has(email.toLowerCase())) return;
    const syntheticId = personKey(p);
    if (!syntheticId || byId.has(syntheticId)) return;
    byId.add(syntheticId);
    list.push({ _id: syntheticId, name: name || email, email });
  });
  return list;
}

function resolvePersonSelectValue(person, users = []) {
  if (!person) return '';
  const id = person?.user?._id || person?.user;
  if (id) return String(id);
  const email = String(person?.email || '').trim().toLowerCase();
  if (email) {
    const found = users.find((u) => String(u.email || '').trim().toLowerCase() === email);
    if (found) return String(found._id);
  }
  const name = String(person?.name || '').trim().toLowerCase();
  if (name) {
    const found = users.find((u) => String(u.name || '').trim().toLowerCase() === name);
    if (found) return String(found._id);
  }
  return personKey(person);
}

function mapBills(request) {
  if (Array.isArray(request.bills) && request.bills.length > 0) {
    return request.bills.map((b) => ({
      billNumber: b.billNumber || '',
      billDate: toInputDateValue(b.billDate),
    }));
  }
  if (request.billNumber || request.billDate) {
    return [{ billNumber: request.billNumber || '', billDate: toInputDateValue(request.billDate) }];
  }
  return [{ billNumber: '', billDate: '' }];
}

/** Converts an existing Pending PayflowPaymentRequest doc into form defaults for editing. */
export function mapRequestToFormValues(request, { companyCodes = {}, branchCodes = {}, users = [] } = {}) {
  const mergedUsers = mergeRequestUsers(users, request);
  const hasExplicitOutstanding =
    Number(request.totalOutstanding) > 0 ||
    (request.totalOutstanding === 0 && Number(request.balanceAmount) === -Number(request.amount) && /advance/i.test(String(request.payAgainst || '')));

  return {
    vendor: request.vendor || '',
    isNewVendor: false,
    vendorAccountNumber: request.vendorAccountNumber || '',
    vendorIfsc: request.vendorIfsc || '',
    company: toMasterCode(request.company, companyCodes),
    branch: toMasterCode(request.branch, branchCodes),
    category: request.category || '',
    subcategory: request.subcategory || '',
    itemType: request.itemType || '',
    totalOutstanding: hasExplicitOutstanding ? String(request.totalOutstanding) : '',
    bankName: request.bankName || '',
    paymentMode: request.paymentMode || '',
    priority: request.priority || 'Medium',
    payAgainst: request.payAgainst || 'Tax Invoice',
    creditDays: request.creditDays != null ? String(request.creditDays) : '',
    amount: request.amount != null ? String(request.amount) : '',
    priceCheckBy: resolvePersonSelectValue(request.priceCheckBy, mergedUsers),
    quantityCheckedBy: resolvePersonSelectValue(request.quantityCheckedBy, mergedUsers),
    qualityCheckedBy: resolvePersonSelectValue(request.qualityCheckedBy, mergedUsers),
    purchaseOwner: resolvePersonSelectValue(request.purchaseOwner, mergedUsers),
    description: request.description || '',
    department: request.department || '',
    endUse: request.endUse || '',
    lpr: request.lpr || '',
    ioa: request.ioa || '',
    cpp: request.cpp != null ? String(request.cpp) : '',
    bills: mapBills(request),
  };
}
