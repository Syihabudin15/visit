export type EDataRole =
  | "all"
  | "partner"
  | "payoffice"
  | "regional"
  | "branch"
  | "user";

export type EAccessRole =
  | "read"
  | "write"
  | "update"
  | "delete"
  | "detail"
  | "export"
  | "import";

export type EVisitStatus = "pending" | "proses" | "selesai" | "batal";

export type EAttendanceType = "in" | "leave";

export interface IPaginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface IPayOffice {
  id: string;
  name: string;
  code: string;
  desc: string | null;
  icon: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  pic: string | null;
  status: boolean;
  created_at: string;
  updated_at: string;
}

export interface IPartner {
  id: string;
  name: string;
  code: string;
  desc: string | null;
  icon: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  pic: string | null;
  origin: string | null;
  absence: boolean;
  status: boolean;
  created_at: string;
  updated_at: string;
}

export interface IRegional {
  id: string;
  name: string;
  status: boolean;
  partnerId: string | null;
  Partner?: Pick<IPartner, "id" | "name" | "code"> | null;
  created_at: string;
  updated_at: string;
}

export interface IBranch {
  id: string;
  name: string;
  status: boolean;
  regionalId: string;
  partnerId: string | null;
  Regional?: Pick<IRegional, "id" | "name">;
  Partner?: Pick<IPartner, "id" | "name" | "code"> | null;
  created_at: string;
  updated_at: string;
}

export interface IRolePermission {
  id: string;
  path: string;
  label: string;
  model: string;
  access: EAccessRole;
  roleId: string;
}

export interface IRole {
  id: string;
  data: EDataRole;
  name: string;
  desc: string | null;
  auth_face: boolean;
  status: boolean;
  partnerId: string | null;
  Partner?: Pick<IPartner, "id" | "name" | "code"> | null;
  RolePermissions?: IRolePermission[];
  created_at: string;
  updated_at: string;
}

export interface IDetailUser {
  id: string;
  salary: number | string;
  nik: string | null;
  position: string | null;
  image: string | null;
  vector?: number[] | string;

  userId: string;
  roleId: string;
  branchId: string;
  partnerId: string | null;

  Partner?: Pick<IPartner, "id" | "name" | "code"> | null;
  Branch?: IBranch;
  Role?: IRole;
}

export interface IUser {
  id: string;
  email: string;
  phone: string;
  fullname: string;
  status: boolean;
  created_at: string;
  updated_at: string;
  DetailUsers: IDetailUser | null;
}

export interface IAttendanceDetail {
  id: string;
  type: EAttendanceType;
  time: string;
  geo: string | null;
  address_name: string | null;
  desc: string | null;
  file: string | null;
  files: string[];
}

export interface IAttendance {
  id: string;
  date: string;
  detailUserId: string;
  Details: IAttendanceDetail[];
  DetailUser?: {
    id: string;
    position: string | null;
    User: Pick<IUser, "id" | "fullname" | "email" | "phone">;
    Branch?: IBranch;
  };
  created_at: string;
  updated_at: string;
}

export interface IVisit {
  id: string;
  date: string;
  desc: string | null;
  status: EVisitStatus;
  province: string | null;
  city: string | null;
  district: string | null;
  ward: string | null;
  address_name: string | null;
  geo: string | null;
  file: string | null;
  files: string[];
  detailUserId: string;
  DetailUser?: {
    id: string;
    position: string | null;
    User: Pick<IUser, "id" | "fullname" | "email" | "phone">;
    Branch?: IBranch;
  };
  created_at: string;
  updated_at: string;
}

export interface IVisitRecapRow {
  key: string;
  date: string;
  detailUserId: string;
  fullname: string;
  branch: string;
  regional: string;
  total: number;
  pending: number;
  proses: number;
  selesai: number;
  batal: number;
}

export interface IVisitRecap {
  rows: IVisitRecapRow[];
  total: number;
  summary: {
    total: number;
    pending: number;
    proses: number;
    selesai: number;
    batal: number;
    user_count: number;
  };
}

export interface IDashboardData {
  attendance: IAttendance | null;
  visits: IVisit[];
  has_face: boolean;
  need_register_face: boolean;
  need_in: boolean;
  need_leave: boolean;
  before_noon: boolean;
  now: string;
  stats: {
    today_pending: number;
    today_done: number;
    month_total: number;
    attendance_days: number;
  };
}

