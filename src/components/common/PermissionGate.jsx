import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePermission } from '../../hooks/usePermission';
import { getDefaultLandingPath } from '../../routes/routeConfig';

// Admins are gated by their permission flag. The given non-Admin roles default to allowed (no
// Permission doc = full access) but respect an explicit false once an Admin restricts that
// module for them (mirrors the backend's requirePermissionOrRole rule).
export default function PermissionGate({ permission, userPermission, roles = [], jobRole, children }) {
  const { pathname } = useLocation();
  const { user, isAdmin, isSuperAdmin, permissions } = useAuth();
  // Call both hooks unconditionally — `a || b` short-circuits and violates Rules of Hooks
  // when the second usePermission (→ useAuth → useSelector) is skipped on some renders.
  // usePermission(undefined) returns true ("no key = allow"); only OR it when userPermission is set.
  const hasPermA = usePermission(permission);
  const hasPermB = usePermission(userPermission);
  const hasPermission = hasPermA || (userPermission != null && hasPermB);
  const home = getDefaultLandingPath(user, permissions);
  // Never redirect back onto the same blocked path (prevents infinite redirect / blank page).
  const fallback = home === pathname ? '/profile' : home;

  // Super Admin can access all modules and subpages without restriction
  if (isSuperAdmin) return children;

  if (!isAdmin && (roles.length === 0 || roles.includes(user?.role))) {
    if (jobRole && user?.jobRole !== jobRole && !permissions?.[userPermission || permission]) {
      return <Navigate to={fallback} replace />;
    }
    const keys = [permission, userPermission].filter(Boolean);
    if (!keys.length) return children;
    // Opt-in only — missing flag must NOT open another app (same rule as nav).
    const allowed = keys.some((key) => {
      if (key === 'attendance' || key === 'salespersonTracking') {
        return Boolean(permissions?.attendance || permissions?.salespersonTracking);
      }
      return Boolean(permissions?.[key]);
    });
    return allowed ? children : <Navigate to={fallback} replace />;
  }
  if (isAdmin && hasPermission) return children;

  return <Navigate to={fallback} replace />;
}
