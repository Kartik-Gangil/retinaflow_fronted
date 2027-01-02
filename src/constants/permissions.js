export const AUTH_STORAGE_KEYS = [
  "token",
  "doctorId",
  "designation",
  "branch",
  "hospitalId",
  "hospitalName",
  "permissions",
];

export function clearAuthStorage() {
  AUTH_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
}

export function getStoredPermissions() {
  try {
    const raw = localStorage.getItem("permissions");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getDesignation() {
  return localStorage.getItem("designation") || "";
}

export function isSuperAdmin() {
  return getDesignation() === "SUPER_ADMIN";
}

export function isHospitalAdmin() {
  const role = getDesignation();
  return role === "Admin" || role === "Developer";
}

export function hasPermission(key) {
  if (!key) return true;
  if (isHospitalAdmin()) return true;
  return getStoredPermissions().includes(key);
}
