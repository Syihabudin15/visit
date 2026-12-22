import "dotenv/config";
import jwt, { type JwtPayload } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import type { RequestHandler } from "express";
import type { IJWTPayload } from "@visitapp/shared-types";

export interface TokenPayload extends IJWTPayload, JwtPayload {}

declare global {
  namespace Express {
    interface Locals {
      authUser: TokenPayload;
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.APP_JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("APP_JWT_SECRET harus diatur dengan minimal 32 karakter");
  }
  return secret;
}

export const signIn = async (user: IJWTPayload): Promise<string> =>
  jwt.sign(user, getJwtSecret(), {
    expiresIn: "1h",
    algorithm: "HS256",
  });

export const comparePassword = (
  password: string,
  hash: string,
): Promise<boolean> => bcrypt.compare(password, hash);

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, 10);

export const decode = (token: string): TokenPayload | null => {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string" ||
      typeof decoded.email !== "string"
    ) {
      return null;
    }

    return {
      id: decoded.id,
      email: decoded.email,
      phone: decoded.phone,
      branchId: decoded.branchId,
      partnerId: decoded.partnerId,
      roleId: decoded.roleId,
      authFace: decoded.authFace === true,
      faceVerified: decoded.faceVerified === true,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
};

export const requireAuth: RequestHandler = (req, res, next) => {
  const authorization = req.get("authorization");
  const [scheme, token] = authorization?.split(" ", 2) ?? [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token autentikasi diperlukan" });
  }

  const authUser = decode(token);
  if (!authUser) {
    return res.status(401).json({ message: "Token autentikasi tidak valid" });
  }

  res.locals.authUser = authUser;
  return next();
};

/**
 * Memastikan role dengan auth_face=true sudah menyelesaikan verifikasi wajah.
 * Token hasil verifikasi wajah ditandai faceVerified=true saat ditandatangani ulang.
 */
export const requireFace: RequestHandler = (_req, res, next) => {
  const authUser = res.locals.authUser as TokenPayload | undefined;
  if (!authUser) {
    return res.status(401).json({ message: "Token autentikasi diperlukan" });
  }

  if (authUser.authFace && !authUser.faceVerified) {
    return res.status(403).json({
      code: "FACE_REQUIRED",
      message: "Verifikasi wajah diperlukan sebelum melanjutkan",
    });
  }

  return next();
};
