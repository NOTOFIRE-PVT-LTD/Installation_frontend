import SidebarNavItem from './SidebarNavItem';

export default function SidebarNavListItems({
  navItems,
  activeItem,
  showAppSections,
  isCollapsed,
  unassignedComplaints,
  onNavigate,
  registerItemRef,
}) {
  return navItems.map((item, index) => {
    const prev = navItems[index - 1];
    const showSection =
      showAppSections && item.section && item.section !== prev?.section && !isCollapsed;
    // One active row only — same item the indicator pill tracks.
    const active = Boolean(activeItem && activeItem.path === item.path);
    return (
      <SidebarNavItem
        key={item.path}
        item={item}
        showSection={showSection}
        active={active}
        isCollapsed={isCollapsed}
        unassignedComplaints={unassignedComplaints}
        onNavigate={onNavigate}
        registerItemRef={registerItemRef}
      />
    );
  });
}
