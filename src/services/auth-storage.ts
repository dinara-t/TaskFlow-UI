import type { AuthUser, Role } from "../types/auth";

const TOKEN_KEY = "taskflow_token";
const USER_KEY = "taskflow_user";

export const AUTH_EXPIRED_EVENT = "taskflow:auth-expired";

const validRoles: Role[] = ["ADMIN", "MANAGER", "MEMBER"];

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "number" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.role === "string" &&
    validRoles.includes(user.role as Role)
  );
}

export function getStoredToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token || token.trim().length === 0) {
    return null;
  }

  return token;
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!isAuthUser(parsed)) {
      localStorage.removeItem(USER_KEY);
      return null;
    }

    return parsed;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function storeAuth(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function expireStoredAuth(): void {
  clearStoredAuth();
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}