import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RestoreFromTrashOutlinedIcon from '@mui/icons-material/RestoreFromTrashOutlined';
import { StatusPill } from './PayflowRequestDetail';
import { formatInr } from './payflowRequestConfig';
import { toMasterCode } from './payflowMasterLoader';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '—');

function compactIconBtnSx(color, bg, border, hoverBg) {
  return {
    '&&&': {
      width: '28px !important',
      height: '28px !important',
      minWidth: '28px !important',
      padding: '0 !important',
      borderRadius: '7px !important',
      background: `${bg} !important`,
      border: `1px solid ${border} !important`,
      boxShadow: 'none !important',
      color: `${color} !important`,
    },
    '&&&::before': { display: 'none' },
    '&&& .MuiSvgIcon-root': { color: `${color} !important`, fontSize: 16 },
    '&&&:hover': {
      background: `${hoverBg} !important`,
      borderColor: `${color} !important`,
      boxShadow: 'none !important',
    },
  };
}

const EDIT_ICON_BTN_SX = compactIconBtnSx('#2563eb', 'rgba(37, 99, 235, 0.08)', 'rgba(37, 99, 235, 0.3)', 'rgba(37, 99, 235, 0.16)');
const DANGER_ICON_BTN_SX = compactIconBtnSx('#dc2626', 'rgba(239, 68, 68, 0.08)', 'rgba(239, 68, 68, 0.28)', 'rgba(239, 68, 68, 0.16)');

const RESTORE_BTN_SX = {
  '&&&': {
    minHeight: '28px !important',
    padding: '2px 8px !important',
    borderRadius: '8px !important',
    fontSize: '0.72rem !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    background: 'rgba(16, 185, 129, 0.1) !important',
    color: '#047857 !important',
    border: '1px solid rgba(16, 185, 129, 0.35) !important',
    boxShadow: 'none !important',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root': { color: '#047857 !important', fontSize: 15 },
  '&&&:hover': { background: 'rgba(16, 185, 129, 0.18) !important', boxShadow: 'none !important' },
};

function EllipsisCell({ text }) {
  return (
    <Box title={text || ''} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
      {text || '—'}
    </Box>
  );
}

function TrashRowActions({ row, busy, onRestore, onPurge }) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Button
        size="small"
        variant="outlined"
        startIcon={<RestoreFromTrashOutlinedIcon fontSize="small" />}
        disabled={busy}
        onClick={(e) => { e.stopPropagation(); onRestore(row); }}
        sx={RESTORE_BTN_SX}
      >
        Restore
      </Button>
      <Tooltip title="Delete Permanently">
        <span>
          <IconButton size="small" disabled={busy} onClick={(e) => { e.stopPropagation(); onPurge(row); }} sx={DANGER_ICON_BTN_SX}>
            <DeleteForeverOutlinedIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}

function NormalRowActions({ row, isAdmin, busy, onEdit, onTrash }) {
  const canEdit = row.status === 'Pending' && Boolean(onEdit);
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
      {canEdit && (
        <Tooltip title="Edit Pending Request">
          <span>
            <IconButton size="small" disabled={busy} onClick={(e) => { e.stopPropagation(); onEdit(row); }} sx={EDIT_ICON_BTN_SX}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}
      {isAdmin && (
        <Tooltip title="Move to Trash">
          <span>
            <IconButton size="small" disabled={busy} onClick={(e) => { e.stopPropagation(); onTrash(row); }} sx={DANGER_ICON_BTN_SX}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Stack>
  );
}

export function buildPayflowRequestColumns({
  isAdmin,
  isTrashView,
  actionBusyId,
  companyCodes,
  branchCodes,
  onEdit,
  onRestore,
  onTrash,
  onPurge,
}) {
  const formatCompanyBranch = (row) =>
    [toMasterCode(row.company, companyCodes), toMasterCode(row.branch, branchCodes)].filter(Boolean).join(', ');

  return [
    { field: 'srNo', headerName: 'SR No.', width: 70 },
    { field: 'requestDate', headerName: 'Date', width: 90, valueFormatter: (v) => fmtDate(v) },
    {
      field: 'company',
      headerName: 'Company',
      width: 96,
      valueGetter: (_, row) => formatCompanyBranch(row),
      renderCell: (p) => <EllipsisCell text={p.value} />,
    },
    { field: 'vendor', headerName: 'Vendor', minWidth: 118, flex: 1.25, renderCell: (p) => <EllipsisCell text={p.value} /> },
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 112,
      flex: 1.15,
      valueGetter: (_, row) => [row.category, row.itemType].filter(Boolean).join(' • '),
      renderCell: (p) => <EllipsisCell text={p.value} />,
    },
    { field: 'totalOutstanding', headerName: 'Total O/S', width: 94, align: 'right', headerAlign: 'right', valueFormatter: (v) => formatInr(v) },
    { field: 'amount', headerName: 'Amount', width: 92, align: 'right', headerAlign: 'right', valueFormatter: (v) => formatInr(v) },
    { field: 'status', headerName: 'Status', width: 92, align: 'center', headerAlign: 'center', renderCell: (p) => <StatusPill status={p.value} /> },
    {
      field: 'requestedBy',
      headerName: 'Requested By',
      minWidth: 90,
      flex: 0.7,
      sortable: false,
      valueGetter: (_, row) => row.requestedBy?.name || '—',
      renderCell: (p) => <EllipsisCell text={p.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: isTrashView ? 128 : isAdmin ? 74 : 56,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }) => {
        const busy = actionBusyId === row._id;
        return isTrashView ? (
          <TrashRowActions row={row} busy={busy} onRestore={onRestore} onPurge={onPurge} />
        ) : (
          <NormalRowActions row={row} isAdmin={isAdmin} busy={busy} onEdit={onEdit} onTrash={onTrash} />
        );
      },
    },
  ];
}
