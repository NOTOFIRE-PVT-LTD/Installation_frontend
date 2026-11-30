function toOption(user) {
  const id = user?._id || user;
  if (!id || typeof id !== 'string') return null;
  const label = typeof user === 'object' ? [user.name, user.email].filter(Boolean).join(' · ') : '';
  return { value: id, label: label || id };
}

export function mergeInstallerOptions(fetchedUsers = [], project = null) {
  const map = new Map();
  const add = (entry) => {
    const opt = toOption(entry);
    if (!opt) return;
    const prev = map.get(opt.value);
    if (!prev || (prev.label === prev.value && opt.label !== opt.value)) {
      map.set(opt.value, opt);
    }
  };

  (fetchedUsers || []).forEach(add);
  if (Array.isArray(project?.assignedInstallers)) project.assignedInstallers.forEach(add);
  if (project?.assignedInstaller) add(project.assignedInstaller);

  return [...map.values()];
}
