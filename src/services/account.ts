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

export const ADDRESS_TYPES = ["home", "work", "other"] as const;
export type AddressType = (typeof ADDRESS_TYPES)[number];

export interface AddressInput {
  type: AddressType;
  doorNumber: string;
  address: string;
  city: string;
  region: string;
  zipCode: string;
  isDefault: boolean;
}

export interface SavedAddress extends AddressInput {
  id: string;
}

interface RawAddress {
  _id: string;
  type?: string;
  flatHouseNumber?: string;
  apartment?: string;
  city?: string;
  region?: string;
  pinCode?: string | number;
  isDefault?: boolean;
}

interface AddressResponse {
  data?: RawAddress[];
}

const toSavedAddress = (raw: RawAddress): SavedAddress => ({
  id: raw._id,
  type:
    ADDRESS_TYPES.find((type) => type === raw.type?.toLowerCase()) ?? "other",
  doorNumber: raw.flatHouseNumber ?? "",
  address: raw.apartment ?? "",
  city: raw.city ?? "",
  region: raw.region ?? "",
  zipCode: String(raw.pinCode ?? ""),
  isDefault: raw.isDefault === true,
});

const toRawAddress = (input: AddressInput) => ({
  type: input.type.charAt(0).toUpperCase() + input.type.slice(1),
  flatHouseNumber: input.doorNumber,
  apartment: input.address,
  region: input.region,
  city: input.city,
  pinCode: input.zipCode,
  isDefault: input.isDefault,
});

export const formatAddress = (address: SavedAddress) =>
  [
    address.doorNumber,
    address.address,
    address.city,
    address.region,
    address.zipCode,
  ]
    .filter(Boolean)
    .join(", ");

// Every address request answers with the full, updated list.
async function requestAddresses(
  path: string,
  method?: "POST" | "PUT" | "DELETE",
  body?: object,
): Promise<SavedAddress[]> {
  const response = await apiRequest<AddressResponse>(`${PREFIX}/${path}`, {
    method,
    body,
  });
  return (response.data ?? []).map(toSavedAddress);
}

export const getAddresses = () => requestAddresses("getAllAddress");

export const addAddress = (input: AddressInput) =>
  requestAddresses("addAddress", "POST", toRawAddress(input));

export const updateAddress = (id: string, input: AddressInput) =>
  requestAddresses(`updateAddress/${id}`, "PUT", toRawAddress(input));

export const setDefaultAddress = (id: string) =>
  requestAddresses(`setDefaultAddress/${id}`, "PUT", {});

export const deleteAddress = (id: string) =>
  requestAddresses(`deleteAddress/${id}`, "DELETE");

export interface Referral {
  code: string;
  totalReferrals: number;
}

export async function getReferral(): Promise<Referral> {
  const response = await apiRequest<{
    data?: { referralCode?: string; totalReferrals?: number };
  }>(`${PREFIX}/getReferralCode`);
  return {
    code: response.data?.referralCode ?? "",
    totalReferrals: response.data?.totalReferrals ?? 0,
  };
}

export async function applyReferralCode(referralCode: string) {
  await apiRequest(`${PREFIX}/applyReferralCode`, {
    method: "POST",
    body: { referralCode },
  });
}

export async function createSupportTicket(ticket: {
  issue: string;
  description: string;
}) {
  await apiRequest(`${PREFIX}/createSupportTicket`, {
    method: "POST",
    body: ticket,
  });
}

export async function getWalletBalance(): Promise<number> {
  // Answers with the whole user record; only the balance is kept.
  const response = await apiRequest<{ user?: { wallet?: string | number } }>(
    `${PREFIX}/getWallet`,
  );
  return Number(response.user?.wallet) || 0;
}

export interface Transaction {
  id: string;
  /** What it was for, e.g. "Food Delivery", or "Wallet". */
  type: string;
  paymentMode: string;
  status: string;
  amount: number;
  date: string | null;
}

interface RawTransaction {
  _id: string;
  type?: string;
  paymentMode?: string;
  status?: string;
  amount?: string | number;
  date?: string;
}

export async function getTransactions(): Promise<Transaction[]> {
  const response = await apiRequest<{ data?: RawTransaction[] }>(
    `${PREFIX}/getTransaction`,
  );
  return (response.data ?? []).map((raw) => ({
    id: raw._id,
    type: raw.type ?? "",
    paymentMode: raw.paymentMode ?? "",
    status: raw.status ?? "",
    amount: Number(raw.amount) || 0,
    date: raw.date ?? null,
  }));
}
