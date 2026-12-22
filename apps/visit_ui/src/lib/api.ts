import type { IApiResponse } from "@visitapp/shared-types";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export interface RequestOptions extends Omit<RequestInit, "headers"> {
  auth?: "auto" | "none";
  headers?: HeadersInit;
}

const ACCESS_TOKEN_KEY = "token";

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

const buildRequest = (path: string, options: RequestOptions) => {
  const { auth = "auto", headers, ...fetchOptions } = options;
  const requestHeaders = new Headers(headers);
  const token = auth === "auto" ? getAccessToken() : null;
  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }
  if (fetchOptions.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...fetchOptions,
    headers: requestHeaders,
  });
};

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<IApiResponse<T>> {
  const response = await buildRequest(path, options);
  return (await response.json()) as IApiResponse<T>;
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  message: string;
  data: T | null;
  code?: string;
}

/**
 * Pemanggilan API yang selalu mengembalikan hasil terstruktur (tidak melempar
 * error untuk status non-2xx) agar halaman dapat menampilkan pesan dari server.
 */
export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const response = await buildRequest(path, options);
  let body: {
    success?: boolean;
    message?: string;
    msg?: string;
    data?: T | null;
    code?: string;
  } | null = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return {
    ok: response.ok && body?.success !== false,
    status: response.status,
    message:
      body?.message ||
      body?.msg ||
      (response.ok ? "OK" : "Terjadi kesalahan pada server"),
    data: (body?.data ?? null) as T | null,
    code: body?.code,
  };
}

export const assetUrl = (path: string | null | undefined): string => {
  if (!path) {
    return "";
  }
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

export const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Foto gagal diproses"));
    reader.readAsDataURL(blob);
  });

export const getPosition = (): Promise<GeolocationPosition> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Browser tidak mendukung layanan lokasi."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? "Izin lokasi ditolak. Aktifkan izin lokasi untuk melanjutkan."
              : "Lokasi tidak dapat diperoleh. Periksa GPS lalu coba lagi.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });

