export function matchComplaintsDesk(pathname, item) {
  if (item.path !== '/complaints/desk') return null;
  return pathname === '/complaints/desk';
}

export function matchComplaintsDashboard(pathname, item) {
  if (item.path !== '/complaints/dashboard') return null;
  return pathname === '/complaints/dashboard';
}

export function matchComplaintsHub(pathname, item) {
  if (item.path !== '/complaints') return null;
  // Sibling nav pages under /complaints — not "All Tickets".
  const excluded = [
    '/complaints/desk',
    '/complaints/dashboard',
    '/complaints/users',
    '/complaints/new',
    '/complaints/track',
  ];
  if (excluded.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false;
  return (
    pathname === '/complaints' ||
    pathname.startsWith('/complaints/') ||
    pathname === '/support' ||
    pathname.startsWith('/support/') ||
    pathname === '/submit' ||
    pathname === '/track'
  );
}

export function matchComplaintsItem(pathname, item) {
  const desk = matchComplaintsDesk(pathname, item);
  if (desk !== null) return desk;
  const dashboard = matchComplaintsDashboard(pathname, item);
  if (dashboard !== null) return dashboard;
  return matchComplaintsHub(pathname, item);
}