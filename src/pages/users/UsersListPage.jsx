import { useEffect, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import AddIcon from '@mui/icons-material/Add';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers } from '@fortawesome/free-solid-svg-icons';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable/DataTable';
import { buildCsvColumns } from '../../components/common/DataTable/DataTable.helpers';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import UserFormDrawer from './UserFormDrawer';
import PermissionsDialog from './PermissionsDialog';
import SetPasswordDialog from './SetPasswordDialog';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { useAuth } from '../../hooks/useAuth';
import { usePortalAccess } from '../portal/usePortalAccess';
import { useTableQueryParams } from '../../hooks/useTableQueryParams';
import { fetchUsers } from '../../features/users/usersThunks';
import { exportToCsv } from '../../utils/csvExport';
import { ROLES, USER_STATUS, ADMIN_TYPES } from '../../utils/constants';
import { USERS_LIST_COLUMNS } from './usersListColumns';
import { filterAppOptionForActor } from './usersListMeta';
import { useAppScopedUsers } from './useAppScopedUsers';
import { useUsersListHandlers } from './useUsersListHandlers';

const ALL_APP_FILTERS = [
  { value: 'complaints', label: 'Complaint Resolution' },
  { value: 'attendance', label: 'Attendance & Visits' },
  { value: 'contractorAttendance', label: 'Contractor Attendance' },
  { value: 'projects', label: 'Projects' },
  { value: 'tenders', label: 'Tenders' },
  { value: 'billing', label: 'Billing' },
  { value: 'financialDocuments', label: 'Finance Docs' },
  { value: 'inspections', label: 'Inspections' },
  { value: 'accounts', label: 'Accounts' },
  { value: 'atlantaPayments', label: 'Atlanta Payments' },
  { value: 'payflow', label: 'Payflow' },
  { value: 'payflowUser', label: 'Payment Requests' },
  { value: 'salesTravelRequests', label: 'Sales Travel Request' },
  { value: 'shipping', label: 'Shipping Control' },
  { value: 'importControl', label: 'Import Control' },
];

export default function UsersListPage() {
  const dispatch = useAppDispatch();
  const { user: currentUser, isPlatformOwner, isSuperAdmin, permissions } = useAuth();
  const { access: portalAccess } = usePortalAccess(true);
  const canLoginAsUser = Boolean(portalAccess?.pnl && portalAccess?.workspace);
  const { items, total, status } = useAppSelector((state) => state.users);
  const table = useTableQueryParams({ filterKeys: ['role', 'status', 'apps'] });
  const { lockedApp, scopedParams, multiAppViewer } = useAppScopedUsers(table.queryParams, table.setFilter);
  const h = useUsersListHandlers({ scopedParams, canLoginAsUser });

  const appFilterOptions = useMemo(() => {
    if (isSuperAdmin || isPlatformOwner) return ALL_APP_FILTERS;
    return ALL_APP_FILTERS.filter((opt) => filterAppOptionForActor(opt.value, currentUser, permissions));
  }, [currentUser, isPlatformOwner, isSuperAdmin, permissions]);

  useEffect(() => {
    dispatch(fetchUsers(scopedParams));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(scopedParams)]);

  const columns = USERS_LIST_COLUMNS.map((col) =>
    col.field !== 'status' ? col : {
      ...col,
      renderCell: (params) => {
        const active = params.value === USER_STATUS.ACTIVE;
        return (
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Switch size="small" checked={active} onChange={() => h.handleToggleStatus(params.row)} />
            <Chip
              size="small"
              label={active ? 'Active' : 'Inactive'}
              sx={{
                height: 20, fontWeight: 600, border: 'none',
                bgcolor: active ? '#ecfdf5' : '#f1f5f9',
                color: active ? '#059669' : '#64748b',
                '& .MuiChip-label': { px: 0.75, fontSize: '0.625rem' },
              }}
            />
          </Stack>
        );
      },
    });

  const tableFilters = [
    {
      field: 'role', label: 'Role',
      options: [
        { value: ADMIN_TYPES.SUPER_ADMIN, label: 'Super Admin' },
        { value: ROLES.ADMIN, label: 'Admin' },
        { value: ROLES.USER, label: 'User' },
      ],
    },
    { field: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
  ];
  // Locked app defaults to this app; multi-app viewers can widen to other apps' staff
  if (!lockedApp || multiAppViewer) {
    tableFilters.push({ field: 'apps', label: 'Apps', multiple: true, options: appFilterOptions });
  }

  return (
    <>
      <PageHeader
        title={(
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{
              width: 28, height: 28, borderRadius: '8px', fontSize: 12,
              bgcolor: 'rgba(212, 163, 78, 0.2)', color: '#583714',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            >
              <FontAwesomeIcon icon={faUsers} />
            </Box>
            <span>Users</span>
          </Stack>
        )}
        subtitle={lockedApp ? 'Manage users for this app' : 'Manage admins and installers'}
      />
      <DataTable
        columns={columns}
        rows={items}
        totalCount={total}
        page={table.page}
        pageSize={table.pageSize}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        sortModel={table.sortField ? { field: table.sortField, sort: table.sortOrder } : null}
        onSortChange={(model) => model && table.setSort(model.field, model.sort)}
        searchValue={table.search}
        onSearchChange={table.setSearch}
        toolbarStart={(
          <Stack direction="row" spacing={1} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
            <Button
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              variant="contained"
              onClick={h.handleCreate}
              sx={{
                flex: { xs: 1, md: '0 0 auto' },
                background: 'linear-gradient(90deg, #FFE997 0%, #D4A34E 60%, #A37836 100%)',
                color: '#3A230B', borderRadius: '10px', fontWeight: 800, textTransform: 'none',
                px: { xs: 1.5, sm: 2 }, minHeight: 38, whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(88, 55, 20, 0.2)',
                '&:hover': { background: 'linear-gradient(90deg, #FFF0B3 0%, #DEA954 60%, #B8853D 100%)' },
              }}
            >
              Add User
            </Button>
            <TextField
              select size="small" label="Staff" value={table.filters.role || ''}
              onChange={(e) => table.setFilter('role', e.target.value)}
              sx={{
                flex: { xs: 1, md: '0 0 auto' }, minWidth: { xs: 110, md: 180 },
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#FFFDF8', borderRadius: '10px', minHeight: 38,
                  '& fieldset': { borderColor: 'rgba(212, 163, 78, 0.4)' },
                },
              }}
            >
              <MenuItem value="">All Staff</MenuItem>
              <MenuItem value={ADMIN_TYPES.SUPER_ADMIN}>Super Admins</MenuItem>
              <MenuItem value={ROLES.USER}>Salespeople & Field Staff</MenuItem>
              <MenuItem value={ROLES.ADMIN}>Admins & Coordinators</MenuItem>
            </TextField>
          </Stack>
        )}
        filters={tableFilters}
        filterValues={table.filters}
        onFilterChange={table.setFilter}
        actions={h.actions}
        onExportCsv={() => exportToCsv('users', items, buildCsvColumns(USERS_LIST_COLUMNS))}
        loading={status === 'loading'}
        emptyMessage="No users found"
        storageKey={lockedApp ? `users-${lockedApp}` : 'users'}
      />
      <UserFormDrawer
        open={h.dialogState.open}
        mode={h.dialogState.mode}
        user={h.dialogState.user}
        lockedApp={lockedApp}
        submitting={h.submitting}
        onClose={h.closeDialog}
        onSubmit={h.handleSubmit}
      />
      <PermissionsDialog
        open={Boolean(h.permissionsUser)}
        user={h.permissionsUser}
        submitting={h.submitting}
        onClose={() => h.setPermissionsUser(null)}
        onSubmit={h.handlePermissionsSubmit}
      />
      <SetPasswordDialog
        open={Boolean(h.setPasswordUser)}
        user={h.setPasswordUser}
        submitting={h.submitting}
        onClose={() => h.setSetPasswordUser(null)}
        onSubmit={h.handleSetPasswordSubmit}
      />
      <ConfirmDialog
        open={Boolean(h.confirmDelete)}
        title="Delete User"
        message={`Are you sure you want to delete "${h.confirmDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={h.handleDelete}
        onClose={() => h.setConfirmDelete(null)}
      />
    </>
  );
}
