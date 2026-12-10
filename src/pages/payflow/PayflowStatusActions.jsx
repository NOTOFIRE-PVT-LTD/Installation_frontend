import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  ACTION_ORDER,
  STATUS_ACTIONS,
  buildBulkButtonSx,
} from './payflowRequestConfig';

const CANCEL_BTN_SX = {
  '&&&': {
    minHeight: '34px !important',
    padding: '6px 14px !important',
    borderRadius: '8px !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    background: '#ffffff !important',
    color: '#334155 !important',
    border: '1px solid #cbd5e1 !important',
    boxShadow: 'none !important',
  },
  '&&&::before': { display: 'none' },
};

function StatusConfirmDialog({ request, pendingStatus, remark, saving, onRemarkChange, onClose, onConfirm }) {
  const pendingAction = pendingStatus ? STATUS_ACTIONS[pendingStatus] : null;
  return (
    <Dialog open={Boolean(pendingStatus)} onClose={() => !saving && onClose()} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>
        {pendingAction?.label} request #{request.srNo}?
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Status will change from <b>{request.status}</b> to <b>{pendingStatus}</b>.
        </Typography>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={2}
          size="small"
          label={pendingAction?.needsRemark ? 'Remark (required)' : 'Remark (optional)'}
          value={remark}
          onChange={(e) => onRemarkChange(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={CANCEL_BTN_SX}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disableElevation
          onClick={onConfirm}
          disabled={saving || (pendingAction?.needsRemark && !remark.trim())}
          sx={pendingAction ? buildBulkButtonSx(pendingAction) : undefined}
        >
          {saving ? 'Saving…' : 'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function PayflowStatusActions({
  request,
  pendingStatus,
  remark,
  saving,
  onOpenAction,
  onRemarkChange,
  onCloseDialog,
  onConfirmStatus,
}) {
  const actions = ACTION_ORDER.filter((s) => request.allowedStatuses?.includes(s));

  return (
    <>
      <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mt: 4 }}>
        {actions.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            This request is {request.status.toLowerCase()} — no further actions available.
          </Typography>
        ) : (
          actions.map((s) => {
            const a = STATUS_ACTIONS[s];
            return (
              <Button
                key={s}
                variant="contained"
                disableElevation
                onClick={() => onOpenAction(s)}
                sx={buildBulkButtonSx(a)}
              >
                {a.label}
              </Button>
            );
          })
        )}
      </Stack>

      <StatusConfirmDialog
        request={request}
        pendingStatus={pendingStatus}
        remark={remark}
        saving={saving}
        onRemarkChange={onRemarkChange}
        onClose={onCloseDialog}
        onConfirm={onConfirmStatus}
      />
    </>
  );
}
