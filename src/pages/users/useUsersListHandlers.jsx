import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import LockResetIcon from '@mui/icons-material/LockResetOutlined';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LoginIcon from '@mui/icons-material/LoginOutlined';
import { useAppDispatch } from '../../app/hooks';
import { useAuth } from '../../hooks/useAuth';
import {
  createUser, updateUser, deleteUser, toggleUserStatus,
  setUserPassword, updateUserPermissions, impersonateUser, fetchUsers,
} from '../../features/users/usersThunks';
import { startImpersonation } from '../../features/auth/authSlice';
import { showSnackbar } from '../../features/ui/uiSlice';
import { USER_STATUS, ADMIN_TYPES } from '../../utils/constants';
import { getDefaultLandingPath } from '../../routes/routeConfig';
import { clearPortalAccessCache } from '../portal/usePortalAccess';

export function useUsersListHandlers({ scopedParams, canLoginAsUser }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user: currentUser, isPlatformOwner } = useAuth();
  const [dialogState, setDialogState] = useState({ open: false, mode: 'create', user: null });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [permissionsUser, setPermissionsUser] = useState(null);
  const [setPasswordUser, setSetPasswordUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => dispatch(fetchUsers(scopedParams));
  const handleCreate = () => setDialogState({ open: true, mode: 'create', user: null });
  const handleEdit = (user) => setDialogState({ open: true, mode: 'edit', user });
  const handleView = (user) => setDialogState({ open: true, mode: 'view', user });
  const closeDialog = () => setDialogState({ open: false, mode: 'create', user: null });

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (dialogState.mode === 'create') {
        await dispatch(createUser(formData)).unwrap();
        dispatch(showSnackbar({ message: 'User created successfully' }));
      } else {
        await dispatch(updateUser({ id: dialogState.user._id, formData })).unwrap();
        dispatch(showSnackbar({ message: 'User updated successfully' }));
      }
      closeDialog();
      refresh();
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Something went wrong', severity: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteUser(confirmDelete._id)).unwrap();
      dispatch(showSnackbar({ message: 'User deleted' }));
      setConfirmDelete(null);
      refresh();
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Failed to delete user', severity: 'error' }));
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === USER_STATUS.ACTIVE ? USER_STATUS.INACTIVE : USER_STATUS.ACTIVE;
    try {
      await dispatch(toggleUserStatus({ id: user._id, status: newStatus })).unwrap();
      dispatch(showSnackbar({ message: `User ${newStatus === 'active' ? 'activated' : 'deactivated'}` }));
      refresh();
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Failed to update status', severity: 'error' }));
    }
  };

  const handleSetPasswordSubmit = async (password) => {
    setSubmitting(true);
    try {
      const message = await dispatch(setUserPassword({ id: setPasswordUser._id, password })).unwrap();
      dispatch(showSnackbar({ message: message || `Password updated for ${setPasswordUser.name}` }));
      setSetPasswordUser(null);
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Failed to set password', severity: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleImpersonate = async (user) => {
    try {
      const result = await dispatch(impersonateUser(user._id)).unwrap();
      clearPortalAccessCache();
      dispatch(startImpersonation(result));
      navigate(getDefaultLandingPath(result.user, result.permissions), { replace: true });
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Failed to log in as this user', severity: 'error' }));
    }
  };

  const handlePermissionsSubmit = async (values) => {
    setSubmitting(true);
    try {
      await dispatch(updateUserPermissions({ id: permissionsUser._id, permissions: values })).unwrap();
      dispatch(showSnackbar({ message: 'Permissions updated' }));
      setPermissionsUser(null);
      refresh();
    } catch (err) {
      dispatch(showSnackbar({ message: err || 'Failed to update permissions', severity: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  const actions = [
    { label: 'View', icon: <VisibilityIcon fontSize="small" />, onClick: handleView },
    { label: 'Edit', icon: <EditIcon fontSize="small" />, onClick: handleEdit },
    {
      label: 'Set Password',
      icon: <LockResetIcon fontSize="small" />,
      show: (row) => {
        const targetSuper = row.adminType === ADMIN_TYPES.SUPER_ADMIN || row.appSuperAdmin;
        if (!targetSuper) return true;
        if (isPlatformOwner) return true;
        return String(row._id) === String(currentUser?._id);
      },
      onClick: setSetPasswordUser,
    },
    {
      label: 'Permissions',
      icon: <AdminPanelSettingsIcon fontSize="small" />,
      show: (row) => row.adminType !== ADMIN_TYPES.SUPER_ADMIN,
      onClick: setPermissionsUser,
    },
    {
      label: 'Login as this user',
      icon: <LoginIcon fontSize="small" color="primary" />,
      show: (row) => canLoginAsUser && row.status === USER_STATUS.ACTIVE,
      onClick: handleImpersonate,
    },
    {
      label: 'Delete',
      icon: <DeleteIcon fontSize="small" color="error" />,
      show: (row) => {
        if (String(row._id) === String(currentUser?._id)) return false;
        if (row.adminType === ADMIN_TYPES.SUPER_ADMIN) return false;
        if (row.appSuperAdmin && !isPlatformOwner && currentUser?.adminType !== ADMIN_TYPES.SUPER_ADMIN) return false;
        return true;
      },
      onClick: setConfirmDelete,
      danger: true,
    },
  ];

  return {
    dialogState, closeDialog, handleCreate, handleSubmit,
    confirmDelete, setConfirmDelete, handleDelete,
    permissionsUser, setPermissionsUser, handlePermissionsSubmit,
    setPasswordUser, setSetPasswordUser, handleSetPasswordSubmit,
    handleToggleStatus, submitting, actions,
  };
}
