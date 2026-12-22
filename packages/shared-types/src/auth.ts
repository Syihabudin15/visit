import { EAccessRole, IUser } from "./model.js";

export interface ILoginRequest {
  identifier: string;
  password: string;
}

export interface ILoginResponse {
  token: string;
  token_type: string;
  auth_face: boolean;
  has_face: boolean;
  face_verified: boolean;
}

export interface IJWTPayload {
  id: string;
  email: string;
  phone: string;
  partnerId?: string;
  branchId: string;
  roleId: string;
  authFace: boolean;
  faceVerified: boolean;
}

export interface IPermission {
  path: string;
  label: string;
  model: string;
  access: EAccessRole;
}

export type IUserSession = Pick<
  IUser,
  "id" | "email" | "phone" | "fullname"
> & {
  partner: string | null;
  role: string;
  branch: string;
  regional: string;
  partnerId: string | null;
  branchId: string | null;
  roleId: string | null;
  role_data: string;
  auth_face: boolean;
  has_face: boolean;
  face_verified: boolean;
  permissions: IPermission[];
  image: string | null;
  position: string | null;
  token: string;
  token_type: string;
};

export interface IFaceStatus {
  has_face: boolean;
  need_register_face: boolean;
  face_verified: boolean;
}

export interface IFaceVerifyResponse extends IFaceStatus {
  token: string;
  token_type: string;
}

export const TTL = {
  ONE_MINUTE: 60,
  ONE_HOUR: 3600,
  ONE_DAY: 86400, // 24 * 60 * 60
  SEVEN_DAYS: 604800, // 7 * 86400
} as const;

