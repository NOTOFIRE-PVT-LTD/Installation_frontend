import { pathOwnerPermission } from '../routes/appPathOwners.js';
import { isSingleAppMode, itemsForOwner } from '../routes/workspaceLanding.js';

function homeNavItem(items, { bothApps, isHub }) {
  const base = items.find((item) => item.path === '/home') || {
    label: 'Home',
    path: '/home',
  };
  return {
    ...base,
    path: isHub && bothApps ? '/apps' : '/home',
    section: null,
  };
}

function mapHubApps(hubApps) {
  return hubApps.map((app) => ({ ...app, section: null }));
}

/** Single-app: show Dashboard / Tickets / Users — not an app-chooser tile. */
function asInAppLabels(items) {
  return items.map((item) => {
    const path = String(item.path || '').split('?')[0];
    if (path === '/complaints/dashboard' && /complaint resolution/i.test(String(item.label || ''))) {
      return { ...item, label: 'Dashboard', section: null };
    }
    return { ...item, section: null };
  });
}

function singleAppMenu(items, hubApps) {
  const owner = pathOwnerPermission(hubApps[0]?.path);
  if (!owner) return mapHubApps(hubApps);
  return asInAppLabels(itemsForOwner(items, owner));
}

const HUB_TOP_PATHS = ['/dashboard', '/users'];
const HUB_EXTRA_PATHS = ['/approvals', '/whatsapp-logs', '/numbers', '/audit-logs'];

function pickHubItems(items, paths) {
  return paths
    .map((p) => items.find((item) => String(item.path || '').split('?')[0] === p))
    .filter(Boolean)
    .map((item) => ({ ...item, section: null }));
}

function fullHubMenu(items, home, hubApps) {
  const topTools = pickHubItems(items, HUB_TOP_PATHS);
  const apps = mapHubApps(hubApps);
  const seen = new Set([home.path, ...topTools.map((i) => i.path), ...apps.map((a) => a.path)]);
  const extraTools = pickHubItems(items, HUB_EXTRA_PATHS).filter((i) => !seen.has(i.path));
  return [home, ...topTools, ...apps, ...extraTools];
}

function hubOrSingle(items, home, hubApps, singleApp) {
  if (singleApp && hubApps.length === 1) return singleAppMenu(items, hubApps);
  return fullHubMenu(items, home, hubApps);
}

function profileScopedNav(items, home, hubApps, singleApp) {
  if (singleApp && hubApps.length === 1) return singleAppMenu(items, hubApps);
  return fullHubMenu(items, home, hubApps);
}

function ownerlessNav(items, home, hubApps, singleApp) {
  if (singleApp && hubApps.length === 1) return singleAppMenu(items, hubApps);
  return fullHubMenu(items, home, hubApps);
}

function auditLogsScopedNav(items, home, hubApps, singleApp) {
  if (singleApp && pathOwnerPermission(hubApps[0]?.path) === 'complaints') {
    return asInAppLabels(itemsForOwner(items, 'complaints'));
  }
  return fullHubMenu(items, home, hubApps);
}

/** Hub chooser only for multi-app (or single-app + outside hub tools). */
export function scopeWorkspaceSidebarNav(items, pathname, { bothApps, hubApps = [] } = {}) {
  const path = String(pathname || '').split('?')[0];
  const isHub = path === '/home' || path === '/' || path === '' || path === '/users' || path === '/dashboard';
  const home = homeNavItem(items, { bothApps, isHub: path === '/home' || path === '/' || path === '' });
  const singleApp = isSingleAppMode(items, hubApps);

  if (isHub) return hubOrSingle(items, home, hubApps, singleApp);
  if (path === '/profile') return profileScopedNav(items, home, hubApps, singleApp);
  if (path === '/audit-logs') return auditLogsScopedNav(items, home, hubApps, singleApp);

  const owner = pathOwnerPermission(path);
  if (!owner) return ownerlessNav(items, home, hubApps, singleApp);

  const appItems = itemsForOwner(items, owner);
  if (!appItems.length) return fullHubMenu(items, home, hubApps);
  return singleApp ? asInAppLabels(appItems) : [home, ...appItems];
}
