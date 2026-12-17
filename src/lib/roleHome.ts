export function isAdminRole(role?: string | null) {
  return role === "super_admin" || role === "floor_operator";
}

export function roleHome(role?: string | null) {
  if (role === "rider") return "/rider";
  if (isAdminRole(role)) return "/admin";
  return "/app";
}

export function roleLabel(role?: string | null) {
  if (role === "rider") return "Rider";
  if (role === "super_admin") return "Admin";
  if (role === "floor_operator") return "Operator";
  return "Client";
}
