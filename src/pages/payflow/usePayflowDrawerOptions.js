import { useEffect, useRef, useState } from 'react';
import { payflowApi, payflowRequestApi } from '../../api/payflowApi';
import { PAYFLOW_FORM_MASTERS } from './payflowRequestFormSchema';

export function usePayflowDrawerOptions(open) {
  const [options, setOptions] = useState({});
  const [users, setUsers] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);
  const vendorTimer = useRef(null);

  const searchVendors = (term) => {
    clearTimeout(vendorTimer.current);
    vendorTimer.current = setTimeout(async () => {
      try {
        const { data } = await payflowApi.list('vendors', { pageSize: 20, search: term || undefined });
        setVendorOptions(data.data);
      } catch {
        // typed vendors are still accepted as new entries
      }
    }, 250);
  };

  useEffect(() => {
    if (!open) return undefined;
    searchVendors('');
    PAYFLOW_FORM_MASTERS.forEach(async ([resource, key]) => {
      try {
        const { data } = await payflowApi.list(resource, { pageSize: 100 });
        setOptions((prev) => ({ ...prev, [key]: data.data.map((d) => d.name) }));
      } catch {
        // master lists are optional helpers
      }
    });
    payflowRequestApi.userOptions().then(({ data }) => setUsers(data.data)).catch(() => {});
    return () => clearTimeout(vendorTimer.current);
  }, [open]);

  const addVendorOption = (vendor) =>
    setVendorOptions((prev) => [vendor, ...prev.filter((v) => v._id !== vendor._id && v.name !== vendor.name)]);

  const addMasterOption = (key, name) =>
    setOptions((prev) => ({ ...prev, [key]: [name, ...(prev[key] || []).filter((n) => n !== name)] }));

  return { options, users, vendorOptions, searchVendors, addVendorOption, addMasterOption };
}
