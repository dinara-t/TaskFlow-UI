import {
  expireStoredAuth,
  getStoredToken,
} from "./auth-storage";
import {
  ApiError,
  type ExceptionResponse,
} from "../types/api";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  skipAuth?: boolean;
};

type QueryValue = string | number | boolean | undefined | null;

function resolveApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE;

  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }

  return "/api";
}

const API_BASE = resolveApiBase();

function buildUrl(
  path: string,
  query?: Record<string, QueryValue>,
): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const url = new URL(
    API_BASE.replace(/\/$/, "") + cleanPath,
    window.location.origin,
  );

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        continue;
      }

      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function isStringBody(body: unknown): body is string {
  return typeof body === "string";
}

function parseExceptionResponse(raw: string): ExceptionResponse | null {
  if (!raw.trim()) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return parsed as ExceptionResponse;
  } catch {
    return null;
  }
}

async function createApiError(response: Response): Promise<ApiError> {
  const raw = await response.text().catch(() => "");
  const payload = parseExceptionResponse(raw);

  const message =
    payload?.message ||
    (!payload && raw.trim() ? raw : null) ||
    `Request failed with status ${response.status}`;

  return new ApiError(
    message,
    payload?.status ?? response.status,
    payload?.errorCode,
    payload?.details,
    payload?.path,
  );
}

export async function http<T>(
  path: string,
  options: RequestOptions = {},
  query?: Record<string, QueryValue>,
): Promise<T> {
  const hasBody = options.body !== undefined;
  const headers = new Headers();

  if (hasBody) {
    headers.set("Content-Type", "application/json");
  }

  if (!options.skipAuth) {
    const token = getStoredToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;

  try {
    response = await fetch(buildUrl(path, query), {
      method: options.method ?? "GET",
      headers,
      body: hasBody
        ? isStringBody(options.body)
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      "Unable to connect to the TaskFlow API",
      0,
      "NETWORK_ERROR",
    );
  }

  if (!response.ok) {
    const error = await createApiError(response);

    /*
     * A 401 from a protected endpoint means the stored session is no
     * longer valid. A 403 is intentionally not handled here because it
     * normally means the user is authenticated but lacks permission.
     */
    if (response.status === 401 && !options.skipAuth) {
      expireStoredAuth();
    }

    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const raw = await response.text();

  if (!raw.trim()) {
    return undefined as T;
  }

  return JSON.parse(raw) as T;
}