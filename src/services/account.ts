import { apiRequest } from "@/lib/api";
import { toAuthUser } from "@/services/auth";
import type { AuthUser } from "@/store/authStore";

const PREFIX = "/User";

export interface AccountProfile extends AuthUser {
  gender?: string;
  /** yyyy-mm-dd */
  dateOfBirth?: string;
}

function toAccountProfile(raw: unknown): AccountProfile {
  const { gender, dateOfBirth } = (raw ?? {}) as Record<string, unknown>;
  return {
    ...toAuthUser(raw),
    gender: typeof gender === "string" ? gender : undefined,
    dateOfBirth:
      typeof dateOfBirth === "string" ? dateOfBirth.slice(0, 10) : undefined,
  };
}

export async function getAccountProfile(): Promise<AccountProfile> {
  const response = await apiRequest<{ user?: unknown; data?: unknown }>(
    `${PREFIX}/getProfile`,
  );
  return toAccountProfile(response.user ?? response.data);
}

export async function updateProfile(
  profile: AccountProfile,
): Promise<AccountProfile> {
  const response = await apiRequest<{ data?: unknown }>(
    `${PREFIX}/updateProfile`,
    {
      method: "PUT",
      body: {
        fullName: profile.fullName,
        email: profile.email,
        mobileNumber: profile.mobileNumber,
        gender: profile.gender || undefined,
        dateOfBirth: profile.dateOfBirth || undefined,
      },
    },
  );
  return toAccountProfile(response.data);
}
