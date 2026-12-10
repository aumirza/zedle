import { ApiError, apiRequest } from "@/lib/api";
import type { AuthRole, AuthUser } from "@/store/authStore";

// The backend keeps users, vendors and delivery agents in separate route
// groups; each exposes the same auth endpoints.
const ROLE_PREFIX: Record<AuthRole, string> = {
  user: "user",
  vendor: "Vendor",
  delivery: "Delivery",
};

const ROLE_USER_TYPE: Record<AuthRole, string> = {
  user: "USER",
  vendor: "VENDOR",
  delivery: "DELIVERY",
};

export function parseRole(value: string | null | undefined): AuthRole {
  if (value === "vendor" || value === "delivery") return value;
  return "user";
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => EMAIL_REGEX.test(value.trim());

export const normalizePhone = (value: string) =>
  value.trim().replace(/[\s\-()]/g, "");

export const isPhone = (value: string) =>
  /^\+?\d{7,15}$/.test(normalizePhone(value));

/** Only a `next` path inside this app is followed after login. */
export function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export interface AuthSession {
  token: string | null;
  user: AuthUser | null;
}

const pickString = (record: Record<string, unknown>, key: string) =>
  typeof record[key] === "string" ? (record[key] as string) : undefined;

export function toAuthUser(raw: unknown): AuthUser | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const user: AuthUser = {
    id: pickString(record, "_id") ?? pickString(record, "id"),
    fullName: pickString(record, "fullName"),
    email: pickString(record, "email"),
    mobileNumber: pickString(record, "mobileNumber"),
    userType: pickString(record, "userType"),
    isRegistrationVerification:
      typeof record.isRegistrationVerification === "boolean"
        ? record.isRegistrationVerification
        : undefined,
  };
  // Drop missing fields so spreading one user over another keeps known values.
  return Object.fromEntries(
    Object.entries(user).filter(([, value]) => value !== undefined),
  ) as AuthUser;
}

interface AuthResponse {
  data?: unknown;
  user?: unknown;
  accessToken?: string;
  token?: string;
}

function toSession(response: AuthResponse | null): AuthSession {
  return {
    token: response?.accessToken ?? response?.token ?? null,
    user: toAuthUser(response?.data ?? response?.user),
  };
}

export async function signIn(
  role: AuthRole,
  identifier: string,
  password: string,
): Promise<AuthSession> {
  const prefix = ROLE_PREFIX[role];
  const response = isEmail(identifier)
    ? await apiRequest<AuthResponse>(`/${prefix}/signin`, {
        method: "POST",
        body: { email: identifier.trim(), password },
        token: null,
      })
    : await apiRequest<AuthResponse>(`/${prefix}/signinWithPhone`, {
        method: "POST",
        body: { mobileNumber: normalizePhone(identifier), password },
        token: null,
      });
  return toSession(response);
}

export interface SocialProfile {
  socialId: string;
  socialType: "google" | "facebook";
  email?: string;
  fullName?: string;
}

/** Signs in with a Google or Facebook account, creating it on first use. */
export async function socialLogin(
  role: AuthRole,
  profile: SocialProfile,
): Promise<AuthSession> {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/socialLogin`,
    { method: "POST", body: profile, token: null },
  );
  return toSession(response);
}

/** The full profile; sign-in responses do not include the user's id. */
export async function getProfile(
  role: AuthRole,
  token?: string,
): Promise<AuthUser | null> {
  const response = await apiRequest<{ user?: unknown; data?: unknown }>(
    `/${ROLE_PREFIX[role]}/getProfile`,
    { token },
  );
  return toAuthUser(response?.user ?? response?.data);
}

export interface RegisterInput {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
}

export async function register(
  role: AuthRole,
  input: RegisterInput,
): Promise<AuthSession> {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/registration`,
    {
      method: "POST",
      body: {
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        mobileNumber: normalizePhone(input.mobileNumber),
        password: input.password,
        userType: ROLE_USER_TYPE[role],
      },
      token: null,
    },
  );
  return toSession(response);
}

export async function verifyRegistrationOtp(
  role: AuthRole,
  mobileNumber: string,
  otp: string,
): Promise<AuthSession> {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/registrationVerifyOtp`,
    {
      method: "POST",
      body: { mobileNumber: normalizePhone(mobileNumber), otp },
      token: null,
    },
  );
  return toSession(response);
}

export async function resendRegistrationOtp(
  role: AuthRole,
  userId: string,
  mobileNumber: string,
) {
  await apiRequest(
    `/${ROLE_PREFIX[role]}/resendOtp/${encodeURIComponent(userId)}`,
    {
      method: "POST",
      body: { mobileNumber: normalizePhone(mobileNumber) },
      token: null,
    },
  );
}

export async function requestPasswordReset(
  role: AuthRole,
  email: string,
): Promise<AuthSession> {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/forgetPassword`,
    { method: "POST", body: { email: email.trim() }, token: null },
  );
  return toSession(response);
}

export async function verifyPasswordResetOtp(
  role: AuthRole,
  email: string,
  otp: string,
): Promise<AuthSession> {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/forgotVerifyOtp`,
    { method: "POST", body: { email: email.trim(), otp }, token: null },
  );
  return toSession(response);
}

export async function resetPassword(
  role: AuthRole,
  userId: string,
  newPassword: string,
  confirmPassword: string,
  token: string | null,
) {
  const response = await apiRequest<AuthResponse>(
    `/${ROLE_PREFIX[role]}/changePassword/${encodeURIComponent(userId)}`,
    {
      method: "POST",
      body: { newPassword, confirmPassword },
      token,
    },
  );
  // An unknown id is answered with 200 and empty data.
  if (!toAuthUser(response?.data)?.id) {
    throw new ApiError("We couldn't find your account.", 404, response);
  }
}

/** Changes the password of a signed-in account. */
export async function changePassword(
  role: AuthRole,
  user: AuthUser,
  oldPassword: string,
  newPassword: string,
) {
  const identifier = user.email ?? user.mobileNumber;
  if (!identifier) throw new ApiError("We couldn't find your account.", 400);
  // Confirm the current password first by signing in with it.
  await signIn(role, identifier, oldPassword);
  await apiRequest(`/${ROLE_PREFIX[role]}/changePassword`, {
    method: "PUT",
    body: {
      ...(user.email
        ? { email: user.email }
        : { mobileNumber: user.mobileNumber }),
      oldPassword,
      newPassword,
      confirmPassword: newPassword,
    },
  });
}

// Carries the verified reset between /forgot-password and /update-password.
const RESET_SESSION_KEY = "zedle-password-reset";

export interface PasswordResetSession {
  role: AuthRole;
  email: string;
  userId?: string;
  token: string | null;
}

export function savePasswordResetSession(session: PasswordResetSession) {
  sessionStorage.setItem(RESET_SESSION_KEY, JSON.stringify(session));
}

export function readPasswordResetSession(): PasswordResetSession | null {
  try {
    const raw = sessionStorage.getItem(RESET_SESSION_KEY);
    return raw ? (JSON.parse(raw) as PasswordResetSession) : null;
  } catch {
    return null;
  }
}

export function clearPasswordResetSession() {
  sessionStorage.removeItem(RESET_SESSION_KEY);
}

export const ROLE_HOME: Record<AuthRole, string> = {
  user: "/users",
  vendor: "/vendor",
  delivery: "/delivery-partner",
};
