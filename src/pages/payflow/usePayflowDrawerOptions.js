import { useEffect, useState } from 'react';
import { payflowApi, payflowRequestApi } from '../../api/payflowApi';
import { useAuth } from '../../hooks/useAuth';
import { PAYFLOW_FORM_MASTERS } from './payflowRequestFormSchema';
import {
  buildNameToCodeMap,
  extractMasterCodes,
  fetchAllPayflowMasterNames,
  fetchAllPayflowMasterRecords,
} from './payflowMasterLoader';
import {
  mergeDescriptionHistory,
  readLocalDescriptionHistory,
  saveLocalDescriptionHistory,
} from './payflowDescriptionHistory';

const CODE_ONLY_RESOURCES = new Set(['companies', 'branches']);

function loadMasterOptions(isCancelled, setOptions, setCodeMaps) {
  PAYFLOW_FORM_MASTERS.forEach(async ([resource, key]) => {
    try {
      if (CODE_ONLY_RESOURCES.has(resource)) {
        const records = await fetchAllPayflowMasterRecords(payflowApi.list, resource);
        if (isCancelled()) return;
        setOptions((prev) => ({ ...prev, [key]: extractMasterCodes(records) }));
        const mapKey = resource === 'companies' ? 'companyCodes' : 'branchCodes';
        setCodeMaps((prev) => ({ ...prev, [mapKey]: buildNameToCodeMap(records) }));
        return;
      }
      const names = await fetchAllPayflowMasterNames(payflowApi.list, resource);
      if (!isCancelled()) setOptions((prev) => ({ ...prev, [key]: names }));
    } catch {
      // master lists are optional helpers
    }
  });
}

function loadDrawerData(userId, isCancelled, setters) {
  fetchAllPayflowMasterRecords(payflowApi.list, 'vendors')
    .then((vendors) => { if (!isCancelled()) setters.setVendorOptions(vendors); })
    .catch(() => {});

  loadMasterOptions(isCancelled, setters.setOptions, setters.setCodeMaps);

  const local = readLocalDescriptionHistory(userId);
  if (local.length) setters.setDescriptionHistory(local);
  payflowRequestApi
    .descriptionHistory()
    .then(({ data }) => {
      if (!isCancelled()) {
        const merged = mergeDescriptionHistory(readLocalDescriptionHistory(userId), data?.data || []);
        setters.setDescriptionHistory(merged);
      }
    })
    .catch(() => {});

  payflowRequestApi
    .userOptions()
    .then(({ data }) => { if (!isCancelled()) setters.setUsers(data.data); })
    .catch(() => {});
}

export function usePayflowDrawerOptions(open) {
  const { user } = useAuth();
  const userId = user?._id || user?.id || '';
  const [options, setOptions] = useState({});
  const [codeMaps, setCodeMaps] = useState({ companyCodes: {}, branchCodes: {} });
  const [users, setUsers] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [descriptionHistory, setDescriptionHistory] = useState([]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    loadDrawerData(userId, () => cancelled, { setOptions, setCodeMaps, setUsers, setVendorOptions, setDescriptionHistory });
    return () => { cancelled = true; };
  }, [open, userId]);

  const addVendorOption = (v) => setVendorOptions((p) => [v, ...p.filter((x) => x._id !== v._id && x.name !== v.name)]);
  const addMasterOption = (k, n) => setOptions((p) => ({ ...p, [k]: [n, ...(p[k] || []).filter((x) => x !== n)] }));
  const rememberDescription = (desc) => {
    const updated = saveLocalDescriptionHistory(userId, desc);
    setDescriptionHistory((prev) => mergeDescriptionHistory(updated, prev));
  };

  return { options, codeMaps, users, vendorOptions, descriptionHistory, addVendorOption, addMasterOption, rememberDescription };
}
