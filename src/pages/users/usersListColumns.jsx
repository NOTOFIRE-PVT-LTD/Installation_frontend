import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import { formatDate } from '../../utils/formatters';
import { avatarColor, getDesignationInfo, getUserAppAccess } from './usersListMeta';

export const USERS_LIST_COLUMNS = [
  {
    field: 'profileImage',
    headerName: '',
    sortable: false,
    filterable: false,
    width: 48,
    minWidth: 48,
    maxWidth: 48,
    disableColumnMenu: true,
    renderCell: (params) => {
      const color = avatarColor(params.row.name);
      return (
        <Avatar
          src={params.row.profileImage?.url}
          sx={{
            width: 30,
            height: 30,
            fontSize: '0.75rem',
            fontWeight: 700,
            bgcolor: `${color}18`,
            color,
            border: `1px solid ${color}33`,
          }}
        >
          {params.row.name?.[0]?.toUpperCase()}
        </Avatar>
      );
    },
  },
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
    minWidth: 140,
    renderCell: (params) => (
      <Typography sx={{ fontWeight: 600, fontSize: '0.75rem' }} noWrap title={params.row.name}>
        {params.row.name || '—'}
      </Typography>
    ),
  },
  {
    field: 'email',
    headerName: 'Email',
    flex: 1.2,
    minWidth: 180,
    renderCell: (params) => (
      <Typography sx={{ fontSize: '0.75rem' }} noWrap title={params.row.email}>
        {params.row.email || '—'}
      </Typography>
    ),
  },
  {
    field: 'mobileNumber',
    headerName: 'Mobile',
    width: 140,
    minWidth: 130,
    flex: 0,
    renderCell: (params) => (
      <Typography sx={{ fontSize: '0.75rem' }} noWrap title={params.row.mobileNumber}>
        {params.row.mobileNumber || '—'}
      </Typography>
    ),
  },
  {
    field: 'role',
    headerName: 'Role / Designation',
    width: 170,
    minWidth: 150,
    flex: 0,
    valueGetter: (_value, row) => row?.role || '',
    renderCell: (params) => {
      const info = getDesignationInfo(params.row);
      return (
        <Chip
          size="small"
          label={info.label}
          sx={{
            background: info.bg,
            color: info.color,
            fontWeight: 700,
            border: info.border,
            height: 22,
            boxShadow: info.isSuper ? '0 2px 6px rgba(88, 55, 20, 0.15)' : 'none',
            '& .MuiChip-label': { px: 0.85, fontSize: '0.6875rem' },
          }}
        />
      );
    },
  },
  {
    field: 'appAccess',
    headerName: 'App Access',
    flex: 1.8,
    minWidth: 240,
    sortable: false,
    renderCell: (params) => {
      const apps = getUserAppAccess(params.row);
      if (apps[0]?.isSuper) {
        return (
          <Chip
            size="small"
            label={apps[0].label}
            sx={{
              background: 'linear-gradient(90deg, #FFE997 0%, #D4A34E 100%)',
              color: '#3A230B',
              fontWeight: 800,
              fontSize: '0.6875rem',
              height: 22,
              border: '1px solid #C99846',
              boxShadow: '0 2px 6px rgba(88, 55, 20, 0.15)',
            }}
          />
        );
      }
      return (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ py: 0.5 }}>
          {apps.slice(0, 4).map((app) => (
            <Chip
              key={app.label}
              size="small"
              label={app.label}
              sx={{
                height: 20,
                fontSize: '0.625rem',
                fontWeight: 700,
                bgcolor: app.bg,
                color: app.color,
                border: `1px solid ${app.color}33`,
                '& .MuiChip-label': { px: 0.7 },
              }}
            />
          ))}
          {apps.length > 4 && (
            <Tooltip title={apps.slice(4).map((a) => a.label).join(', ')}>
              <Chip
                size="small"
                label={`+${apps.length - 4}`}
                sx={{
                  height: 20,
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(212, 163, 78, 0.15)',
                  color: '#583714',
                  '& .MuiChip-label': { px: 0.5 },
                }}
              />
            </Tooltip>
          )}
        </Stack>
      );
    },
  },
  { field: 'status', headerName: 'Status', width: 150, minWidth: 140, flex: 0 },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 120,
    minWidth: 110,
    flex: 0,
    valueFormatter: (value) => formatDate(value),
  },
];
