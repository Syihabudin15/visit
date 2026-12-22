const env = import.meta.env;

export const brand = {
  name: env.VITE_BRAND_NAME?.trim() || "Visit App",
  image: env.VITE_BRAND_IMAGE?.trim() || "V",
  color: env.VITE_BRAND_PRIMARY_COLOR?.trim() || "#0f766e",
  appName: "Absensi & Kunjungan",
};

export const appUrl = (
  env.VITE_APP_URL?.trim() || "http://localhost:5173"
).replace(/\/+$/, "");

export const contactEmail = env.VITE_CONTACT_EMAIL?.trim() || "";

export const appUrlWith = (path: string): string =>
  `${appUrl}${path.startsWith("/") ? path : `/${path}`}`;
