export const TOKEN_KEY = "sw_token";
export const USER_KEY = "sw_user";
export const REMEMBER_KEY = "sw_remember";

function stores(): Storage[] {
  if (typeof window === "undefined") return [];
  return [localStorage, sessionStorage];
}

export function getRememberPreference(): boolean {
  if (typeof window === "undefined") return true;
  const raw = localStorage.getItem(REMEMBER_KEY);
  if (raw === null) return true;
  return raw === "1";
}

export function setRememberPreference(remember: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredUserJson(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
}

export function persistAuth(token: string, userJson: string, remember: boolean) {
  clearAuth();
  setRememberPreference(remember);
  // Always localStorage so closing the browser does not end the session.
  // Token lifetime is enforced by the API (24h vs 2 years).
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, userJson);
}

export function persistUserOnly(userJson: string) {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, userJson);
  } else if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, userJson);
  }
}

export function clearAuth() {
  for (const store of stores()) {
    store.removeItem(TOKEN_KEY);
    store.removeItem(USER_KEY);
  }
}
