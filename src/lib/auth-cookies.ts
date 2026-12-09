// Cookie names shared by the client auth store and the route middleware.
// The token itself lives in localStorage (via the auth store); these cookies
// only mirror it so `middleware.ts` can guard routes on the server.
export const AUTH_TOKEN_COOKIE = "zedle_token";
export const AUTH_ROLE_COOKIE = "zedle_role";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

function writeCookie(name: string, value: string, maxAge: number) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every browser we support.
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function setAuthCookies(token: string, role: string) {
  writeCookie(AUTH_TOKEN_COOKIE, token, ONE_YEAR_SECONDS);
  writeCookie(AUTH_ROLE_COOKIE, role, ONE_YEAR_SECONDS);
}

export function clearAuthCookies() {
  writeCookie(AUTH_TOKEN_COOKIE, "", 0);
  writeCookie(AUTH_ROLE_COOKIE, "", 0);
}
