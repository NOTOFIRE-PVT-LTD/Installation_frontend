import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RestoreFromTrashOutlinedIcon from '@mui/icons-material/RestoreFromTrashOutlined';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PayflowRequestFormDrawer from './PayflowRequestFormDrawer';
import PayflowStatusActions from './PayflowStatusActions';
import { payflowRequestApi } from '../../api/payflowApi';
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';
import {
  PRIORITY_STYLES,
  REQUEST_STATUS_STYLES,
  formatInr,
} from './payflowRequestConfig';

const fmtDate = (d, opts = { day: '2-digit', month: 'short', year: 'numeric' }) =>
  d ? new Date(d).toLocaleDateString('en-IN', opts) : '—';

export function StatusPill({ status }) {
  const style = REQUEST_STATUS_STYLES[status] || REQUEST_STATUS_STYLES.Postponed;
  return (
    <Chip
      label={status}
      size="small"
      sx={{ bgcolor: style.bg, color: style.color, fontWeight: 600, height: 22, fontSize: '0.72rem' }}
    />
  );
}

function Row({ label, value, strong }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.75 }}>
      <Typography variant="body2" color="text.secondary" sx={strong ? { fontWeight: 700, color: 'text.primary' } : undefined}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 800 : 600, textAlign: 'right' }}>
        {value || '—'}
      </Typography>
    </Stack>
  );
}

function SectionTitle({ children }) {
  return (
    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1 }}>
      {children}
    </Typography>
  );
}

export default function PayflowRequestDetail({ requestId, isAdmin = false, onBack, onChanged }) {
  const dispatch = useAppDispatch();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmTrash, setConfirmTrash] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [trashBusy, setTrashBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await payflowRequestApi.get(requestId);
      setRequest(data.data);
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to load payment request', severity: 'error' }));
      onBack();
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  useEffect(() => {
    load();
  }, [load]);

  const openAction = (status) => {
    setRemark('');
    setPendingStatus(status);
  };

  const confirmStatus = async () => {
    setSaving(true);
    try {
      const { data } = await payflowRequestApi.changeStatus(requestId, { status: pendingStatus, remark });
      setRequest(data.data);
      dispatch(showSnackbar({ message: data.message }));
      setPendingStatus(null);
      onChanged?.();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to update status', severity: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleMoveToTrash = async () => {
    setTrashBusy(true);
    try {
      await payflowRequestApi.moveToTrash(requestId);
      dispatch(showSnackbar({ message: 'Payment request moved to trash' }));
      setConfirmTrash(false);
      onChanged?.();
      onBack();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to move request to trash', severity: 'error' }));
    } finally {
      setTrashBusy(false);
    }
  };

  const handleRestore = async () => {
    setTrashBusy(true);
    try {
      const { data } = await payflowRequestApi.restore(requestId);
      setRequest(data.data);
      dispatch(showSnackbar({ message: 'Payment request restored from trash' }));
      onChanged?.();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to restore request', severity: 'error' }));
    } finally {
      setTrashBusy(false);
    }
  };

  const handleDeletePermanently = async () => {
    setTrashBusy(true);
    try {
      await payflowRequestApi.deletePermanently(requestId);
      dispatch(showSnackbar({ message: 'Payment request permanently deleted' }));
      setConfirmPurge(false);
      onChanged?.();
      onBack();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to permanently delete request', severity: 'error' }));
    } finally {
      setTrashBusy(false);
    }
  };

  const handleSaveEdit = async (values) => {
    setEditSaving(true);
    try {
      const { data } = await payflowRequestApi.update(requestId, values);
      setRequest(data.data);
      dispatch(showSnackbar({ message: 'Payment request updated' }));
      setEditOpen(false);
      onChanged?.();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || 'Failed to update payment request', severity: 'error' }));
    } finally {
      setEditSaving(false);
    }
  };

  if (loading && !request) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!request) return null;

  const priority = PRIORITY_STYLES[request.priority] || PRIORITY_STYLES.Medium;
  const balance = request.balanceAmount ?? Math.max((request.totalOutstanding || 0) - (request.amount || 0), 0);
  const bills = request.bills?.length ? request.bills : request.billNumber ? [{ billNumber: request.billNumber, billDate: request.billDate }] : [];
  const people = [
    ['Price Check Guaranteed By', request.priceCheckBy],
    ['Quantity Checked By', request.quantityCheckedBy],
    ['Quality Checked By', request.qualityCheckedBy],
    ['Purchase Owner', request.purchaseOwner],
  ].map(([label, person]) => [
    label,
    {
      name: person?.user?.name || person?.name || '',
      email: person?.user?.email || person?.email || '',
    },
  ]).filter(([, person]) => person.name || person.email);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} sx={{ mb: 2.5, maxWidth: 900 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Button startIcon={<ArrowBackIcon />} color="inherit" onClick={onBack} sx={{ fontWeight: 600 }}>
            Back
          </Button>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Payment Details
          </Typography>
          {request.isDeleted && (
            <Chip label="In Trash" color="error" size="small" sx={{ fontWeight: 700 }} />
          )}
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          {request.status === 'Pending' && !request.isDeleted && (
            <Button
              variant="contained"
              disableElevation
              startIcon={<EditOutlinedIcon />}
              onClick={() => setEditOpen(true)}
              sx={{
                '&&&': {
                  minHeight: '34px !important',
                  padding: '6px 14px !important',
                  borderRadius: '8px !important',
                  fontWeight: '600 !important',
                  textTransform: 'none !important',
                  background: '#2563eb !important',
                  color: '#ffffff !important',
                  border: '1px solid #1d4ed8 !important',
                  boxShadow: 'none !important',
                },
                '&&&::before': { display: 'none' },
                '&&& .MuiSvgIcon-root': { color: '#ffffff !important' },
                '&&&:hover': { background: '#1d4ed8 !important', boxShadow: '0 4px 10px rgba(37,99,235,0.22) !important' },
              }}
            >
              Edit Request
            </Button>
          )}
          {isAdmin && (
            request.isDeleted ? (
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<RestoreFromTrashOutlinedIcon />}
                  disabled={trashBusy}
                  onClick={handleRestore}
                  sx={{ fontWeight: 600 }}
                >
                  Restore from Trash
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<DeleteForeverOutlinedIcon />}
                  disabled={trashBusy}
                  onClick={() => setConfirmPurge(true)}
                  sx={{ fontWeight: 600 }}
                >
                  Delete Permanently
                </Button>
              </Stack>
            ) : (
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                disabled={trashBusy}
                onClick={() => setConfirmTrash(true)}
                sx={{ fontWeight: 600 }}
              >
                Delete (Move to Trash)
              </Button>
            )
          )}
        </Stack>
      </Stack>

      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, maxWidth: 900 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
          <Box>
            <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.2 }}>{request.vendor}</Typography>
            <Box sx={{ mt: 0.75 }}>
              <StatusPill status={request.status} />
              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                SR No. {request.srNo}
              </Typography>
            </Box>
          </Box>
          <Stack alignItems="flex-end" spacing={0.75}>
            <Chip label={`${request.priority} Priority`} size="small" sx={{ bgcolor: priority.bg, color: priority.color, fontWeight: 700 }} />
            <Typography variant="body2" color="text.secondary">
              {fmtDate(request.requestDate, { month: 'short', day: '2-digit', year: 'numeric' })}
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <SectionTitle>Item Description</SectionTitle>
        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 2, py: 1.5, mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {request.description || '—'}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <Box>
            <SectionTitle>Payment Details</SectionTitle>
            <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 2, py: 1.5 }}>
              <Row label="Vendor Name:" value={request.vendor} />
              <Row label="Account Number:" value={request.vendorAccountNumber} />
              <Row label="IFSC Code:" value={request.vendorIfsc} />
              <Row label="Category:" value={request.category} />
              <Row label="Subcategory:" value={request.subcategory} />
              <Row label="Item Type:" value={request.itemType} />
              <Row label="Company/Branch:" value={`${request.company}, ${request.branch}`} />
              <Row label="Total Outstanding:" value={formatInr(request.totalOutstanding)} />
              <Row label="Pay Against:" value={request.payAgainst} />
              <Row label="Credit Days:" value={request.creditDays != null ? `${request.creditDays} days` : ''} />
              <Row label="Bank Name:" value={request.bankName} />
              <Row label="Payment Mode:" value={request.paymentMode} />
              <Row label="Payment Amount:" value={formatInr(request.amount)} strong />
              <Divider sx={{ my: 0.75 }} />
              <Row label="Balance Amount:" value={formatInr(balance)} />
            </Box>
          </Box>
          <Box>
            <SectionTitle>Bill Information</SectionTitle>
            <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 2, py: 1.5 }}>
              {bills.length === 0 && <Row label="Bills:" value="" />}
              {bills.map((b, i) => (
                <Box key={i}>
                  {i > 0 && <Divider sx={{ my: 0.75 }} />}
                  <Row label={`Bill Number${bills.length > 1 ? ` ${i + 1}` : ''}:`} value={b.billNumber} />
                  <Row label="Bill Date:" value={b.billDate ? fmtDate(b.billDate) : '—'} />
                </Box>
              ))}
            </Box>
            <Box sx={{ mt: 3 }}>
              <SectionTitle>Other Details</SectionTitle>
              <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 2, py: 1.5 }}>
                <Row label="Department:" value={request.department} />
                <Row label="End Use:" value={request.endUse} />
                <Row label="LPR:" value={request.lpr} />
                <Row label="IOA:" value={request.ioa} />
                <Row label="CPP (days):" value={request.cpp != null ? String(request.cpp) : ''} />
              </Box>
            </Box>
          </Box>
        </Box>

        {people.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <SectionTitle>Additional Details</SectionTitle>
            <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 1.5, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {people.map(([label, p]) => (
                <Paper key={label} sx={{ p: 2, borderRadius: 2, minWidth: 220 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {label}
                  </Typography>
                  <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {p.email}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        )}

        {request.attachments?.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <SectionTitle>Attachments</SectionTitle>
            <Stack spacing={0.5}>
              {request.attachments.map((a, i) => (
                <Typography key={i} variant="body2">
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.name || `Attachment ${i + 1}`}
                  </a>
                </Typography>
              ))}
            </Stack>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        <SectionTitle>Requested By</SectionTitle>
        <Typography variant="body2">{request.requestedBy?.name || '—'}</Typography>
        <Typography variant="caption" color="text.secondary">
          {request.requestedBy?.email}
        </Typography>

        {request.history?.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <SectionTitle>Status History</SectionTitle>
            <Stack spacing={1}>
              {[...request.history].reverse().map((h, i) => (
                <Stack key={i} direction="row" spacing={1.5} alignItems="baseline" flexWrap="wrap">
                  <StatusPill status={h.to} />
                  <Typography variant="caption" color="text.secondary">
                    {fmtDate(h.at, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {h.by?.name ? ` · ${h.by.name}` : ''}
                  </Typography>
                  {h.remark && <Typography variant="body2">— {h.remark}</Typography>}
                </Stack>
              ))}
            </Stack>
          </Box>
        )}

        <PayflowStatusActions
          request={request}
          pendingStatus={pendingStatus}
          remark={remark}
          saving={saving}
          onOpenAction={openAction}
          onRemarkChange={setRemark}
          onCloseDialog={() => setPendingStatus(null)}
          onConfirmStatus={confirmStatus}
        />
      </Paper>

      <PayflowRequestFormDrawer
        open={editOpen}
        initialRequest={request}
        submitting={editSaving}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSaveEdit}
      />

      <ConfirmDialog
        open={confirmTrash}
        title={`Move Request #${request.srNo} to Trash?`}
        message={`This payment request (${request.vendor} — ${formatInr(request.amount)}) will be moved to Trash and will not be permanently deleted. You can restore it anytime from Trash.`}
        confirmLabel="Move to Trash"
        confirmColor="error"
        loading={trashBusy}
        onConfirm={handleMoveToTrash}
        onClose={() => !trashBusy && setConfirmTrash(false)}
      />

      <ConfirmDialog
        open={confirmPurge}
        title={`Delete Request #${request.srNo} Permanently?`}
        message={`This payment request (${request.vendor} — ${formatInr(request.amount)}) will be permanently deleted from the database. This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        confirmColor="error"
        loading={trashBusy}
        onConfirm={handleDeletePermanently}
        onClose={() => !trashBusy && setConfirmPurge(false)}
      />
    </Box>
  );
}
