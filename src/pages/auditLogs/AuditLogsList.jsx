import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import { formatDateTime } from '../../utils/formatters';

const ACTION_SX = {
  CREATE: { color: '#16a34a', bg: '#dcfce7' },
  UPDATE: { color: '#2563eb', bg: '#dbeafe' },
  DELETE: { color: '#dc2626', bg: '#fee2e2' },
  LOGIN: { color: '#7c3aed', bg: '#f3e8ff' },
  STATUS_CHANGE: { color: '#d97706', bg: '#fef3c7' },
  OTHER: { color: '#475569', bg: '#f1f5f9' },
};

const cardSx = {
  p: 1.75,
  borderRadius: '14px',
  border: '1px solid #E2D3BE',
  background: 'linear-gradient(135deg, #FFFDF8 0%, #FDF7EB 100%)',
  cursor: 'pointer',
  '&:hover': { borderColor: '#D4A34E', boxShadow: '0 8px 20px rgba(88, 55, 20, 0.12)' },
};

function ActionChip({ action }) {
  const sx = ACTION_SX[action] || ACTION_SX.OTHER;
  return (
    <Chip size="small" label={action || 'ACTION'} sx={{ bgcolor: sx.bg, color: sx.color, fontWeight: 800, height: 22, fontSize: '0.65rem' }} />
  );
}

function LogRow({ log, onOpen }) {
  return (
    <Paper elevation={0} sx={cardSx} onClick={() => onOpen(log)}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar sx={{ bgcolor: '#D4A34E', color: '#3A230B', fontWeight: 800, width: 40, height: 40 }}>
          {(log.userName || '?')[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <ActionChip action={log.action} />
            <Chip size="small" label={log.module || 'System'} sx={{ height: 22, fontWeight: 700, fontSize: '0.65rem' }} />
            {log.entityName ? (
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#583714' }}>
                {log.entityName}
              </Typography>
            ) : null}
          </Stack>
          <Typography sx={{ fontWeight: 800, color: '#241404', mt: 0.35 }} noWrap>
            {log.description || 'Action performed'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#7C6752' }} noWrap display="block">
            By {log.userName || 'System'}
            {log.userEmail ? ` (${log.userEmail})` : ''}
            {' • '}
            {formatDateTime(log.createdAt)}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

export default function AuditLogsList({ loading, rows, onOpen }) {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={28} sx={{ color: '#C99846' }} />
      </Box>
    );
  }
  if (!rows.length) {
    return (
      <Paper variant="outlined" sx={{ p: 6, textAlign: 'center', borderRadius: '14px', borderColor: '#E2D3BE' }}>
        <Typography sx={{ fontWeight: 700, color: '#3A230B' }}>No audit entries yet.</Typography>
        <Typography variant="body2" sx={{ color: '#7C6752', mt: 1 }}>
          New user creates, ticket assigns, and status changes will appear here.
        </Typography>
      </Paper>
    );
  }
  return (
    <Stack spacing={1}>
      {rows.map((log) => (
        <LogRow key={log._id} log={log} onOpen={onOpen} />
      ))}
    </Stack>
  );
}
