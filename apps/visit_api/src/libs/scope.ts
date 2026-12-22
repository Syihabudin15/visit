import type { RequestHandler } from "express";
import type { EAccessRole, EDataRole } from "@visitapp/shared-types";
import { prisma } from "./prisma.js";
import type { TokenPayload } from "./auth.js";
import { parseFaceVector } from "./face.js";

export interface AuthContext {
  userId: string;
  detailUserId: string;
  roleId: string;
  roleData: EDataRole;
  authFace: boolean;
  hasFace: boolean;
  faceVerified: boolean;
  branchId: string;
  regionalId: string;
  partnerId: string | null;
  fullname: string;
}

export interface PermissionItem {
  path: string;
  label: string;
  model: string;
  access: EAccessRole;
}

export async function getAuthContext(
  authUser: TokenPayload,
): Promise<AuthContext | null> {
  const detail = await prisma.detailUser.findUnique({
    where: { userId: authUser.id },
    select: {
      id: true,
      roleId: true,
      branchId: true,
      partnerId: true,
      vector: true,
      User: { select: { fullname: true, status: true } },
      Role: { select: { data: true, auth_face: true, status: true } },
      Branch: { select: { regionalId: true } },
    },
  });

  if (!detail || !detail.User.status || !detail.Role.status) {
    return null;
  }

  const hasFace = parseFaceVector(detail.vector) !== null;

  return {
    userId: authUser.id,
    detailUserId: detail.id,
    roleId: detail.roleId,
    roleData: detail.Role.data as EDataRole,
    authFace: detail.Role.auth_face,
    hasFace,
    faceVerified: !detail.Role.auth_face || authUser.faceVerified === true,
    branchId: detail.branchId,
    regionalId: detail.Branch.regionalId,
    partnerId: detail.partnerId,
    fullname: detail.User.fullname,
  };
}

export async function getUserPermissions(
  roleId: string,
): Promise<PermissionItem[]> {
  const permissions = await prisma.rolePermission.findMany({
    where: { roleId },
    select: { path: true, label: true, model: true, access: true },
  });

  return permissions.map((item) => ({
    path: item.path,
    label: item.label,
    model: item.model,
    access: item.access as EAccessRole,
  }));
}

export function canAccess(
  roleData: EDataRole,
  permissions: PermissionItem[],
  path: string,
  access: EAccessRole | EAccessRole[] = "read",
): boolean {
  if (roleData === "all") {
    return true;
  }

  const wanted = Array.isArray(access) ? access : [access];
  return permissions.some(
    (item) => item.path === path && wanted.includes(item.access),
  );
}

export function detailUserScope(context: AuthContext): Record<string, unknown> {
  switch (context.roleData) {
    case "all":
      return {};
    case "partner":
    case "payoffice":
      // Tanpa partner, jangan jatuh ke "semua data" (least privilege).
      return context.partnerId
        ? { partnerId: context.partnerId }
        : { partnerId: { in: [] as string[] } };
    case "regional":
      return { Branch: { regionalId: context.regionalId } };
    case "branch":
      return { branchId: context.branchId };
    default:
      return { userId: context.userId };
  }
}

/**
 * Middleware otorisasi berbasis permission role.
 * Role dengan data "all" selalu diizinkan agar administrator awal tidak terkunci.
 */
export const requirePermission =
  (path: string, access: EAccessRole | EAccessRole[]): RequestHandler =>
  async (_req, res, next) => {
    try {
      const context = res.locals.authContext as AuthContext | undefined;
      if (!context) {
        return res.status(401).json({ message: "Sesi tidak valid" });
      }

      if (context.roleData === "all") {
        return next();
      }

      const permissions = await getUserPermissions(context.roleId);
      if (!canAccess(context.roleData, permissions, path, access)) {
        return res.status(403).json({ message: "Akses ditolak" });
      }
      return next();
    } catch (error) {
      console.error("Gagal memeriksa permission:", error);
      return res.status(500).json({ message: "Terjadi kesalahan pada server" });
    }
  };

/**
 * Memuat konteks pengguna (detail user, role, wilayah kerja) ke res.locals.
 * Dipakai oleh route yang membutuhkan scope data dan status wajah terbaru.
 */
export const attachAuthContext: RequestHandler = async (_req, res, next) => {
  try {
    const authUser = res.locals.authUser as TokenPayload | undefined;
    if (!authUser) {
      return res.status(401).json({ message: "Token autentikasi diperlukan" });
    }

    const context = await getAuthContext(authUser);
    if (!context) {
      return res.status(401).json({ message: "Sesi tidak valid" });
    }

    if (context.authFace && !context.faceVerified) {
      return res.status(403).json({
        code: "FACE_REQUIRED",
        message: "Verifikasi wajah diperlukan sebelum melanjutkan",
      });
    }

    res.locals.authContext = context;
    return next();
  } catch (error) {
    console.error("Gagal memuat konteks autentikasi:", error);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};
