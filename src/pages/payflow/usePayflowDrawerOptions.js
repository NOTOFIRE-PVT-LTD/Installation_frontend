import { useEffect, useState } from 'react';
import { payflowApi, payflowRequestApi } from '../../api/payflowApi';
import { PAYFLOW_FORM_MASTERS } from './payflowRequestFormSchema';
import { fetchAllPayflowMasterNames, fetchAllPayflowMasterRecords } from './payflowMasterLoader';

export function usePayflowDrawerOptions(open) {
  const [options, setOptions] = useState({});
  const [users, setUsers] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;

    fetchAllPayflowMasterRecords(payflowApi.list, 'vendors')
      .then((vendors) => {
        if (!cancelled) setVendorOptions(vendors);
      })
      .catch(() => {
        // typed vendors are still accepted as new entries
      });

    PAYFLOW_FORM_MASTERS.forEach(async ([resource, key]) => {
      try {
        const names = await fetchAllPayflowMasterNames(payflowApi.list, resource);
        if (!cancelled) setOptions((prev) => ({ ...prev, [key]: names }));
      } catch {
        // master lists are optional helpers
      }
    });

    payflowRequestApi
      .userOptions()
      .then(({ data }) => {
        if (!cancelled) setUsers(data.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [open]);

  const addVendorOption = (vendor) =>
    setVendorOptions((prev) => [vendor, ...prev.filter((v) => v._id !== vendor._id && v.name !== vendor.name)]);

  const addMasterOption = (key, name) =>
    setOptions((prev) => ({ ...prev, [key]: [name, ...(prev[key] || []).filter((n) => n !== name)] }));

  return { options, users, vendorOptions, addVendorOption, addMasterOption };
}
