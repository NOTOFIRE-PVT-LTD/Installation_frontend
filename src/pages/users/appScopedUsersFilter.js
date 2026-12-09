/** True only when the locked app query param needs to be initialized or switched on route change. */
export function shouldSyncLockedAppFilter(lockedApp, currentApps, prevLockedApp) {
  if (!lockedApp) return false;
  if (!currentApps) return true;
  return prevLockedApp !== lockedApp && currentApps !== lockedApp;
}
