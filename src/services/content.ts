import { apiRequest } from "@/lib/api";

const PREFIX = "/User";

// This content is public, so every request here is sent without a token.
async function getContent<T>(path: string): Promise<T | null> {
  const response = await apiRequest<{ data?: T | null }>(`${PREFIX}/${path}`, {
    token: null,
  });
  return response.data ?? null;
}

/** The page's text, or `null` when the admin has not written it yet. */
async function getInfoText(path: string): Promise<string | null> {
  const raw = await getContent<{ description?: string }>(path);
  return raw?.description?.trim() || null;
}

export const getAboutUs = () => getInfoText("getAllAboutUs");
export const getPrivacyPolicy = () => getInfoText("getAllPrivacyPolicies");
export const getTerms = () => getInfoText("getAllTerms");

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export async function getFaqs(): Promise<Faq[]> {
  const faqs =
    await getContent<{ _id: string; question?: string; answer?: string }[]>(
      "getAllFaq",
    );
  return (faqs ?? []).map((faq) => ({
    id: faq._id,
    question: faq.question ?? "",
    answer: faq.answer ?? "",
  }));
}

export interface ContactDetails {
  email: string | null;
  customerCarePhone: string | null;
  generalEnquiryPhone: string | null;
  address: string | null;
  mapLink: string | null;
}

interface RawContactDetails {
  email?: string;
  customerCarePhone?: string;
  generalEnquiryPhone?: string;
  address?: string;
  mapLink?: string;
}

export async function getContactDetails(): Promise<ContactDetails | null> {
  const raw = await getContent<RawContactDetails>("viewContactDetails");
  if (!raw) return null;
  return {
    email: raw.email || null,
    customerCarePhone: raw.customerCarePhone || null,
    generalEnquiryPhone: raw.generalEnquiryPhone || null,
    address: raw.address || null,
    mapLink: raw.mapLink?.startsWith("https://") ? raw.mapLink : null,
  };
}

export interface Banner {
  id: string;
  name: string;
  image: string | null;
  /** The section it promotes, e.g. "food". */
  type: string;
}

export async function getBanners(): Promise<Banner[]> {
  const banners =
    await getContent<
      { _id: string; name?: string; image?: string; type?: string }[]
    >("getAllBanners");
  return (banners ?? []).map((banner) => ({
    id: banner._id,
    name: banner.name ?? "",
    image: banner.image || null,
    type: banner.type?.toLowerCase() ?? "",
  }));
}
