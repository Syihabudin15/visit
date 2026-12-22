import type { IMenuItem } from "@visitapp/shared-types";
import { APP_MENU } from "@visitapp/shared-types";

const env = import.meta.env;

export const brand = {
  name: env.VITE_BRAND_NAME?.trim() || "Visit App",
  mark: env.VITE_BRAND_MARK?.trim() || "V",
  image: env.VITE_BRAND_IMAGE?.trim() || "V",
  color: env.VITE_BRAND_PRIMARY_COLOR?.trim() || "#0f766e",
  company: env.VITE_COMPANY_NAME?.trim() || "PT Digital Jaringan Mandiri",
  appName: "Absensi & Kunjungan",
};

/**
 * Menu aplikasi bersumber dari paket shared-types agar UI dan API memakai
 * daftar path/permission yang sama. Layout dapat berbeda antar perusahaan
 * cukup dengan mengubah konfigurasi brand di .env.
 */
export const appMenu: IMenuItem[] = APP_MENU;

export const findMenuItem = (path: string, items: IMenuItem[] = appMenu): IMenuItem | undefined => {
  for (const item of items) {
    if (item.path === path) {
      return item;
    }
    if (item.children) {
      const found = findMenuItem(path, item.children);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};
