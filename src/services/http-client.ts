import { clearStoredAuth, getStoredToken } from "./auth-storage";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  skipAuth?: boolean;
};

function resolveApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE;
  if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
  return "/api";
}

const API_BASE = resolveApiBase();

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(
    API_BASE.replace(/\/$/, "") + cleanPath,
    window.location.origin,
  );

  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === "") continue;
      url.searchParams.set(k, String(v));
    }
  }

  return url.toString();
}

function isStringBody(body: unknown): body is string {
  return typeof body === "string";
}

function handleAuthFailure(status: number, skipAuth?: boolean) {
  if (skipAuth) return;

  if (status === 401 || status === 403) {
    clearStoredAuth();

    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }
}

export async function http<T>(
  path: string,
  options: RequestOptions = {},
  query?: Record<string, string | number | boolean | undefined | null>,
): Promise<T> {
  const hasBody = options.body !== undefined;
  const headers: HeadersInit = {};

  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  if (!options.skipAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(buildUrl(path, query), {
    method: options.method || "GET",
    headers,
    body: hasBody
      ? isStringBody(options.body)
        ? options.body
        : JSON.stringify(options.body)
      : undefined,
    signal: options.signal,
  });

  if (!res.ok) {
    handleAuthFailure(res.status, options.skipAuth);

    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}