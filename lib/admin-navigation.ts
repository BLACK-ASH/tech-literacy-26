export const adminNavItems = [
  { label: "Overview", href: "/admin" },
  { label: "Players", href: "/admin/players" },
  { label: "Registrations", href: "/admin/registrations" },
  { label: "Teams", href: "/admin/teams" },
  { label: "Results", href: "/admin/results" },
  { label: "Announcements", href: "/admin/announcements" },
] as const;

export function activeSectionForPath(path: string): string | null {
  const normalized = path.replace(/\/+$/, "") || "/";
  return adminNavItems.find((item) => item.href === normalized)?.href ?? null;
}

export function backDestinationForPath(path: string): string {
  return path === "/admin" ? "/dashboard" : "/admin";
}
