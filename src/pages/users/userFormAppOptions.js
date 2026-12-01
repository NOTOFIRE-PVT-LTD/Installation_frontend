import { ACCOUNT_LEVEL, APP_ACCESS_OPTIONS } from '../../utils/constants';

const USER_APP_OPTIONS = [
  { value: 'COMPLAINTS', label: 'Complaint Resolution (Field Engineer)' },
  { value: 'ATTENDANCE', label: 'Attendance System (Field Salesperson)' },
  { value: 'PROJECTS', label: 'Projects & Installation (Site Installer)' },
];

const USER_APP_BY_KEY = {
  complaints: 'COMPLAINTS',
  attendance: 'ATTENDANCE',
  projects: 'PROJECTS',
};

export function defaultAppAccess(lockedApp, userAppAccess) {
  if (lockedApp) return lockedApp;
  return userAppAccess || 'COMPLAINTS';
}

export function resolveAppOptions({ accountLevel, isPlatformOwner, adminAppOptions, lockedApp }) {
  if (lockedApp) {
    const label =
      APP_ACCESS_OPTIONS.find((o) => o.value === lockedApp)?.label
      || USER_APP_OPTIONS.find((o) => o.value === USER_APP_BY_KEY[lockedApp])?.label
      || lockedApp;
    const value =
      accountLevel === ACCOUNT_LEVEL.USER && USER_APP_BY_KEY[lockedApp]
        ? USER_APP_BY_KEY[lockedApp]
        : lockedApp;
    return [{ value, label }];
  }
  if (accountLevel === ACCOUNT_LEVEL.SUPER_ADMIN && isPlatformOwner) {
    return [{ value: 'ALL', label: 'All Apps' }, ...APP_ACCESS_OPTIONS];
  }
  if (accountLevel === ACCOUNT_LEVEL.USER) return USER_APP_OPTIONS;
  return adminAppOptions;
}

export function syncAppAccessForLevel({ accountLevel, methods, adminAppOptions, isPlatformOwner, lockedApp }) {
  if (lockedApp) {
    const value =
      accountLevel === ACCOUNT_LEVEL.USER && USER_APP_BY_KEY[lockedApp]
        ? USER_APP_BY_KEY[lockedApp]
        : lockedApp;
    methods.setValue('appAccess', value);
    return;
  }
  const app = methods.getValues('appAccess');
  if (accountLevel === ACCOUNT_LEVEL.USER && !['COMPLAINTS', 'ATTENDANCE', 'PROJECTS'].includes(app)) {
    methods.setValue('appAccess', 'COMPLAINTS');
    return;
  }
  if (accountLevel === ACCOUNT_LEVEL.USER) return;
  if (accountLevel === ACCOUNT_LEVEL.SUPER_ADMIN && isPlatformOwner && app === 'ALL') return;
  const mapped =
    app === 'ATTENDANCE' ? 'attendance'
      : app === 'PROJECTS' ? 'projects'
        : app === 'COMPLAINTS' || app === 'ALL' ? 'complaints'
          : app;
  const allowed = adminAppOptions.map((opt) => opt.value);
  if (!allowed.includes(mapped)) {
    methods.setValue('appAccess', allowed[0] || 'complaints');
  } else if (mapped !== app) {
    methods.setValue('appAccess', mapped);
  }
}
