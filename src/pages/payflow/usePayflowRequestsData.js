import { useCallback, useEffect, useMemo, useState } from 'react';
import { payflowApi, payflowRequestApi } from '../../api/payflowApi';
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';
import { buildNameToCodeMap, fetchAllPayflowMasterRecords } from './payflowMasterLoader';

export function usePayflowCodeMaps() {
  const [maps, setMaps] = useState({ companyCodes: {}, branchCodes: {} });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAllPayflowMasterRecords(payflowApi.list, 'companies').catch(() => []),
      fetchAllPayflowMasterRecords(payflowApi.list, 'branches').catch(() => []),
    ]).then(([companies, branches]) => {
      if (!cancelled) {
        setMaps({
          companyCodes: buildNameToCodeMap(companies),
          branchCodes: buildNameToCodeMap(branches),
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return maps;
}

export function usePayflowRequestsData({ queryParams, status, isTrashView }) {
  const dispatch = useAppDispatch();
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [trashCount, setTrashCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const params = useMemo(
    () => ({ ...queryParams, ...(isTrashView ? { trash: 'true' } : status !== 'All' ? { status } : {}) }),
    [queryParams, status, isTrashView]
  );
  const paramsKey = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await payflowRequestApi.list(params);
      setRows(data.data);
      setTotal(data.meta.total);
      if (typeof data.meta?.trashCount === 'number') setTrashCount(data.meta.trashCount);
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to fetch payment requests', severity: 'error' }));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { rows, total, trashCount, loading, load };
}

export function usePayflowRowActions({ load, onChanged }) {
  const dispatch = useAppDispatch();
  const [confirmTrashRow, setConfirmTrashRow] = useState(null);
  const [confirmPurgeRow, setConfirmPurgeRow] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);

  const runAction = useCallback(
    async (id, fn, successMsg, errorMsg, onDone) => {
      setActionBusyId(id);
      try {
        await fn();
        dispatch(showSnackbar({ message: successMsg }));
        onDone?.();
        load();
        onChanged?.();
      } catch (err) {
        dispatch(showSnackbar({ message: err.response?.data?.message || errorMsg, severity: 'error' }));
      } finally {
        setActionBusyId(null);
      }
    },
    [dispatch, load, onChanged]
  );

  const handleMoveToTrash = () =>
    confirmTrashRow &&
    runAction(
      confirmTrashRow._id,
      () => payflowRequestApi.moveToTrash(confirmTrashRow._id),
      `Payment request #${confirmTrashRow.srNo} moved to trash`,
      'Failed to move request to trash',
      () => setConfirmTrashRow(null)
    );

  const handleRestore = (row) =>
    runAction(row._id, () => payflowRequestApi.restore(row._id), `Payment request #${row.srNo} restored from trash`, 'Failed to restore request');

  const handleDeletePermanently = () =>
    confirmPurgeRow &&
    runAction(
      confirmPurgeRow._id,
      () => payflowRequestApi.deletePermanently(confirmPurgeRow._id),
      `Payment request #${confirmPurgeRow.srNo} permanently deleted`,
      'Failed to permanently delete request',
      () => setConfirmPurgeRow(null)
    );

  return {
    confirmTrashRow,
    confirmPurgeRow,
    actionBusyId,
    setConfirmTrashRow,
    setConfirmPurgeRow,
    handleMoveToTrash,
    handleRestore,
    handleDeletePermanently,
  };
}

export function usePayflowRequestForm({ initialOpen = false, load, onChanged }) {
  const dispatch = useAppDispatch();
  const [formOpen, setFormOpen] = useState(initialOpen);
  const [editingRequest, setEditingRequest] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditingRequest(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRequest(null);
  };

  const openEdit = useCallback(
    async (row) => {
      try {
        const { data } = await payflowRequestApi.get(row._id);
        setEditingRequest(data.data);
        setFormOpen(true);
      } catch (err) {
        dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to load payment request', severity: 'error' }));
      }
    },
    [dispatch]
  );

  const handleSave = async (values) => {
    setSubmitting(true);
    try {
      if (editingRequest?._id) {
        await payflowRequestApi.update(editingRequest._id, values);
        dispatch(showSnackbar({ message: 'Payment request updated' }));
      } else {
        await payflowRequestApi.create(values);
        dispatch(showSnackbar({ message: 'Payment request created' }));
      }
      closeForm();
      load();
      onChanged?.();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to save payment request', severity: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return { formOpen, editingRequest, submitting, openCreate, openEdit, closeForm, handleSave };
}
