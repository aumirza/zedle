import { apiRequest } from "@/lib/api";

export interface Coupon {
  id: string;
  name: string;
  code: string;
  discountValue: number;
  isPercentage: boolean;
  minOrderValue: number;
  /** The section it can be used in, e.g. "Food". */
  applicableFor: string | null;
  validTo: string | null;
}

interface RawCoupon {
  _id: string;
  name?: string;
  code?: string;
  discountType?: string;
  discountValue?: string | number;
  minOrderValue?: string | number;
  applicableFor?: string;
  validTo?: string;
}

export async function getAvailableCoupons(): Promise<Coupon[]> {
  const response = await apiRequest<{ data?: RawCoupon[] }>(
    "/User/getAvailableCoupons",
  );
  return (response.data ?? []).flatMap((raw) =>
    raw.code
      ? {
          id: raw._id,
          name: raw.name ?? raw.code,
          code: raw.code,
          discountValue: Number(raw.discountValue) || 0,
          isPercentage: raw.discountType?.toLowerCase() === "percentage",
          minOrderValue: Number(raw.minOrderValue) || 0,
          applicableFor: raw.applicableFor || null,
          validTo: raw.validTo || null,
        }
      : [],
  );
}
