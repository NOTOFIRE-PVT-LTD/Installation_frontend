import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import SearchIcon from '@mui/icons-material/Search';

const ACTIONS = ['ALL', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'LOGIN', 'LOGOUT'];

const fieldSx = {
  bgcolor: 'transparent',
  '& .MuiOutlinedInput-root': {
    bgcolor: '#FFFDF8',
    borderRadius: '10px',
    '& fieldset': { borderColor: 'rgba(212, 163, 78, 0.4)' },
  },
};

export default function AuditLogsFilters({
  search,
  action,
  startDate,
  endDate,
  onSearch,
  onAction,
  onStartDate,
  onEndDate,
}) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
      <TextField
        size="small"
        placeholder="Search user, ticket, description…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        sx={{ width: { xs: '100%', sm: 280 }, ...fieldSx }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        select
        size="small"
        label="Action"
        value={action}
        onChange={(e) => onAction(e.target.value)}
        sx={{ minWidth: 150, ...fieldSx }}
      >
        {ACTIONS.map((a) => (
          <MenuItem key={a} value={a}>{a === 'ALL' ? 'All actions' : a}</MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        type="date"
        label="From"
        value={startDate}
        onChange={(e) => onStartDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        sx={{ minWidth: 150, ...fieldSx }}
      />
      <TextField
        size="small"
        type="date"
        label="To"
        value={endDate}
        onChange={(e) => onEndDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        sx={{ minWidth: 150, ...fieldSx }}
      />
    </Stack>
  );
}
