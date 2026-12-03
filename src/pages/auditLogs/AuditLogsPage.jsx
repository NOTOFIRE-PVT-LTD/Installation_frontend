import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TablePagination from '@mui/material/TablePagination';
import { auditLogApi } from '../../api/auditLogApi';
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';
import { apiErrorMessage } from '../quotations/quotationUtils';
import AuditLogDetailDrawer from './AuditLogDetailDrawer';
import AuditLogsFilters from './AuditLogsFilters';
import AuditLogsList from './AuditLogsList';

export default function AuditLogsPage() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, pageSize, sortField: 'createdAt', sortOrder: 'desc' };
      if (search.trim()) params.search = search.trim();
      if (action !== 'ALL') params.action = action;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await auditLogApi.list(params);
      setRows(res.data?.data || []);
      setTotal(res.data?.meta?.total || 0);
    } catch (err) {
      dispatch(showSnackbar({ message: apiErrorMessage(err, 'Failed to load audit logs'), severity: 'error' }));
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [dispatch, search, action, startDate, endDate, page, pageSize]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const resetPage = (fn) => (value) => {
    setPage(1);
    fn(value);
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: 'primary.main' }}>Audit Logs</Typography>
        <Typography sx={{ fontSize: '0.75rem', color: 'primary.dark' }}>
          Who created users, assigned tickets, changed status — full activity trail.
        </Typography>
      </Box>

      <AuditLogsFilters
        search={search}
        action={action}
        startDate={startDate}
        endDate={endDate}
        onSearch={resetPage(setSearch)}
        onAction={resetPage(setAction)}
        onStartDate={resetPage(setStartDate)}
        onEndDate={resetPage(setEndDate)}
      />

      <AuditLogsList loading={loading} rows={rows} onOpen={setSelected} />

      <TablePagination
        component="div"
        count={total}
        page={Math.max(page - 1, 0)}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[10, 25, 50, 100]}
        onPageChange={(_e, next) => setPage(next + 1)}
        onRowsPerPageChange={(e) => {
          setPageSize(Number(e.target.value));
          setPage(1);
        }}
        sx={{ mt: 1, borderTop: '1px solid #E2D3BE', bgcolor: 'transparent' }}
      />

      <AuditLogDetailDrawer open={Boolean(selected)} log={selected} onClose={() => setSelected(null)} />
    </Box>
  );
}
