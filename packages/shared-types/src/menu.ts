import type { EAccessRole } from "./model.js";

export interface IMenuItem {
  key: string;
  label: string;
  icon: string;
  path: string;
  model: string;
  access: EAccessRole[];
  children?: IMenuItem[];
}

export const ACCESS_LABELS: Record<EAccessRole, string> = {
  read: "Lihat",
  write: "Tambah",
  update: "Ubah",
  delete: "Hapus",
  detail: "Detail",
  export: "Ekspor",
  import: "Impor",
};

export const APP_MENU: IMenuItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: "dashboard",
    path: "/dashboard",
    model: "Dashboard",
    access: ["read"],
  },
  {
    key: "attendance",
    label: "Absensi",
    icon: "calendar",
    path: "/attendance",
    model: "Attendance",
    access: ["read", "write"],
  },
  {
    key: "daily-visit",
    label: "Daily Visit",
    icon: "map-pin",
    path: "/daily-visit",
    model: "Visit",
    access: ["read", "write", "update", "delete"],
  },
  {
    key: "visit-recap",
    label: "Rekap Visit",
    icon: "chart",
    path: "/visit-recap",
    model: "VisitReport",
    access: ["read", "export"],
  },
  {
    key: "master",
    label: "Manajemen Data",
    icon: "database",
    path: "/master",
    model: "Master",
    access: ["read"],
    children: [
      {
        key: "master-roles",
        label: "Role",
        icon: "shield",
        path: "/master/roles",
        model: "Role",
        access: ["read", "write", "update", "delete"],
      },
      {
        key: "master-regionals",
        label: "Regional",
        icon: "globe",
        path: "/master/regionals",
        model: "Regional",
        access: ["read", "write", "update", "delete"],
      },
      {
        key: "master-branches",
        label: "Branch",
        icon: "building",
        path: "/master/branches",
        model: "Branch",
        access: ["read", "write", "update", "delete"],
      },
      {
        key: "master-partners",
        label: "Partner",
        icon: "handshake",
        path: "/master/partners",
        model: "Partner",
        access: ["read", "write", "update", "delete"],
      },
      {
        key: "master-payoffices",
        label: "Pay Office",
        icon: "wallet",
        path: "/master/payoffices",
        model: "PayOffice",
        access: ["read", "write", "update", "delete"],
      },
      {
        key: "master-users",
        label: "User",
        icon: "users",
        path: "/master/users",
        model: "User",
        access: ["read", "write", "update", "delete"],
      },
    ],
  },
];

export const flattenMenu = (items: IMenuItem[] = APP_MENU): IMenuItem[] =>
  items.flatMap((item) => [
    ...(item.children?.length ? [] : [item]),
    ...(item.children ? flattenMenu(item.children) : []),
  ]);

export const findMenuByPath = (path: string): IMenuItem | undefined =>
  flattenMenu().find((item) => item.path === path);
