export const adminNavItems = [
  { label: "Overview", href: "/admin" },
  { label: "Players", href: "/admin/players" },
  { label: "Registrations", href: "/admin/registrations" },
  { label: "Teams", href: "/admin/teams" },
  { label: "Sessions", href: "/admin/sessions" },
  { label: "Results", href: "/admin/results" },
  { label: "Announcements", href: "/admin/announcements" },
  { label: "Audit Logs", href: "/admin/audit" },
] as const;

const controlRoomPath = /^\/admin\/sessions\/[^/]+/;

export function activeSectionForPath(path: string): string | null {
  const normalized = path.replace(/\/+$/, "") || "/";
  if (controlRoomPath.test(normalized)) return "/admin/sessions";
  return adminNavItems.find((item) => item.href === normalized)?.href ?? null;
}

export function backDestinationForPath(path: string): string {
  if (path === "/admin") return "/dashboard";
  if (controlRoomPath.test(path)) return "/admin/sessions";
  return "/admin";
}
