import { useAuthStore } from "@/store/authStore";

const API_BASE_URL = `${(process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/+$/, "")}/api/v1`;

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /**
   * Token to send. Defaults to the signed-in user's token;
   * pass `null` to send the request without one.
   */
  token?: string | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function errorMessage(data: unknown, status: number) {
  // 5xx messages from this backend leak internals ("Server errordata and hash…").
  if (status >= 500) return "Something went wrong. Please try again.";
  if (isRecord(data) && typeof data.message === "string" && data.message) {
    return data.message;
  }
  if (status === 404) return "This service is not available right now.";
  return "Request failed. Please try again.";
}

export async function apiRequest<T = unknown>(
  path: string,
  { method = "GET", body, token }: RequestOptions = {},
): Promise<T> {
  const authToken = token === undefined ? useAuthStore.getState().token : token;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Check your connection and try again.",
      0,
    );
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  // Some endpoints answer 200 with `{ status: false, message }`.
  const failed = !response.ok || (isRecord(data) && data.status === false);
  if (failed) {
    const status = response.ok ? 400 : response.status;
    const sentStoredToken =
      token === undefined &&
      authToken &&
      authToken === useAuthStore.getState().token;
    if (sentStoredToken && (status === 401 || status === 403)) {
      useAuthStore.getState().logout();
    }
    throw new ApiError(errorMessage(data, status), status, data);
  }

  return data as T;
}

export function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}
