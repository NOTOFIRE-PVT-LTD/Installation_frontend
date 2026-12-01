import { Route } from 'react-router-dom';
import PermissionGate from '../components/common/PermissionGate';
import UsersListPage from '../pages/users/UsersListPage';
import { ROLES } from '../utils/constants';
import { APP_USERS_ROUTES } from './appUsersNav';

export const appUsersRouteNodes = APP_USERS_ROUTES.map(({ prefix, permission }) => (
  <Route
    key={`${prefix}/users`}
    path={`${prefix}/users`}
    element={
      <PermissionGate permission={permission} roles={[ROLES.ADMIN]}>
        <UsersListPage />
      </PermissionGate>
    }
  />
));
