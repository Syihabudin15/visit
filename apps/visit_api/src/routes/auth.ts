import { Router, type Request, type Response } from "express";
import {
  comparePassword,
  requireAuth,
  signIn,
  type TokenPayload,
} from "../libs/auth.js";
import { prisma } from "../libs/prisma.js";
import { parseFaceVector, faceVectorsMatch, isFaceVector } from "../libs/face.js";
import { getUserPermissions } from "../libs/scope.js";
import {
  ILoginResponse,
  IApiResponse,
  ILoginRequest,
  IUserSession,
  IFaceStatus,
  IFaceVerifyResponse,
  TTL,
  IUser,
  IPermission,
} from "@visitapp/shared-types";
import {
  RedisAddCache,
  RedisDeleteCached,
  RedisGetCached,
  RedisUpdateCache,
} from "../libs/redis.js";

const authRouter: Router = Router();

const userAuthSelect = {
  id: true,
  email: true,
  phone: true,
  fullname: true,
  password: true,
  DetailUsers: {
    select: {
      id: true,
      position: true,
      image: true,
      partnerId: true,
      branchId: true,
      roleId: true,
      vector: true,
      Role: {
        select: {
          id: true,
          name: true,
          data: true,
          auth_face: true,
        },
      },
      Branch: {
        select: {
          id: true,
          name: true,
          Regional: { select: { id: true, name: true } },
        },
      },
      Partner: { select: { id: true, name: true, code: true } },
    },
  },
} as const;

type AuthUserRow = Awaited<ReturnType<typeof findAuthUser>>;

function findAuthUser(id: string) {
  return prisma.user.findFirst({
    where: { id, status: true },
    select: userAuthSelect,
  });
}

function fail(
  res: Response,
  status: number,
  message: string,
  code?: string,
) {
  return res.status(status).json({
    success: false,
    status_code: status,
    message,
    data: null,
    ...(code ? { code } : {}),
  });
}

async function buildSession(
  user: NonNullable<AuthUserRow>,
  faceVerified: boolean,
): Promise<IUserSession | null> {
  const detail = user.DetailUsers;
  if (!detail) {
    return null;
  }

  const permissions: IPermission[] = await getUserPermissions(detail.roleId);
  const hasFace = parseFaceVector(detail.vector) !== null;

  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    fullname: user.fullname,
    role: detail.Role.name,
    role_data: detail.Role.data,
    branch: detail.Branch.name,
    regional: detail.Branch.Regional.name,
    partner: detail.Partner?.code || null,
    roleId: detail.roleId,
    branchId: detail.branchId,
    partnerId: detail.partnerId,
    auth_face: detail.Role.auth_face,
    has_face: hasFace,
    face_verified: !detail.Role.auth_face || faceVerified,
    permissions,
    image: detail.image || null,
    position: detail.position || null,
    token: "",
    token_type: "Bearer",
  };
}

async function issueToken(session: IUserSession): Promise<string> {
  return signIn({
    id: session.id,
    email: session.email,
    phone: session.phone,
    roleId: session.roleId as string,
    branchId: session.branchId as string,
    partnerId: session.partnerId || undefined,
    authFace: session.auth_face,
    faceVerified: session.face_verified,
  });
}

authRouter.post(
  "/login",
  async (req: Request<Record<string, string>, unknown, ILoginRequest>, res) => {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return fail(res, 401, "Email/Telepon dan password wajib diisi");
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
        status: true,
      },
      select: userAuthSelect,
    });

    if (!user || !(await comparePassword(password, user.password))) {
      return fail(res, 401, "Email/telepon atau password salah");
    }

    const session = await buildSession(user, false);
    if (!session) {
      return fail(res, 403, "Akun belum memiliki data role/cabang. Hubungi administrator.");
    }

    session.token = await issueToken(session);
    await RedisAddCache<IUserSession>(
      `user:session:${user.id}`,
      session,
      TTL.ONE_DAY,
    );

    const loginResponse: ILoginResponse = {
      token: session.token,
      token_type: "Bearer",
      auth_face: session.auth_face,
      has_face: session.has_face,
      face_verified: session.face_verified,
    };

    const apiResponse: IApiResponse<ILoginResponse> = {
      status_code: 200,
      message: "OK",
      success: true,
      data: loginResponse,
    };

    return res.status(200).json(apiResponse);
  },
);


authRouter.get("/session", requireAuth, async (_req, res) => {
  const authUser = res.locals.authUser as TokenPayload;
  const cacheKey = `user:session:${authUser.id}`;
  const cached = await RedisGetCached<IUserSession>(cacheKey);

  if (cached) {
    const session: IUserSession = {
      ...cached,
      // Status verifikasi wajah mengikuti token aktif agar sesi tidak "mundur"
      face_verified: cached.auth_face ? authUser.faceVerified === true : true,
      token_type: "Bearer",
    };
    session.token = await issueToken(session);
    await RedisUpdateCache<IUserSession>(cacheKey, session, TTL.ONE_DAY);

    const successResponse: IApiResponse<IUserSession> = {
      status_code: 200,
      success: true,
      message: "OK",
      data: session,
    };
    return res.status(200).json(successResponse);
  }

  // Fallback database saat Redis tidak tersedia / cache kedaluwarsa
  const user = await findAuthUser(authUser.id);
  const session = user
    ? await buildSession(user, authUser.faceVerified === true)
    : null;
  if (!session) {
    return fail(res, 401, "Unauthorized");
  }

  session.token = await issueToken(session);
  await RedisAddCache<IUserSession>(cacheKey, session, TTL.ONE_DAY);

  const successResponse: IApiResponse<IUserSession> = {
    status_code: 200,
    success: true,
    message: "OK",
    data: session,
  };
  return res.status(200).json(successResponse);
});

authRouter.get("/me", requireAuth, async (_req, res) => {
  const authUser = res.locals.authUser as TokenPayload;
  const user = await findAuthUser(authUser.id);

  if (!user) {
    return fail(res, 401, "Sesi tidak valid");
  }

  const { password: _password, ...safeUser } = user;
  const response: IApiResponse<IUser> = {
    success: true,
    status_code: 200,
    message: "OK",
    data: safeUser as unknown as IUser,
  };
  return res.status(response.status_code).json(response);
});

authRouter.get("/face", requireAuth, async (_req, res) => {
  const authUser = res.locals.authUser as TokenPayload;
  const detail = await prisma.detailUser.findUnique({
    where: { userId: authUser.id },
    select: { vector: true, Role: { select: { auth_face: true } } },
  });

  if (!detail) {
    return fail(res, 401, "Sesi tidak valid");
  }

  const hasFace = parseFaceVector(detail.vector) !== null;
  const faceStatus: IFaceStatus = {
    has_face: hasFace,
    need_register_face: !hasFace,
    face_verified: !detail.Role.auth_face || authUser.faceVerified === true,
  };

  const response: IApiResponse<IFaceStatus> = {
    success: true,
    status_code: 200,
    message: "OK",
    data: faceStatus,
  };
  return res.status(200).json(response);
});

authRouter.post("/face", requireAuth, async (req, res) => {
  const authUser = res.locals.authUser as TokenPayload;
  const descriptor = (req.body as { descriptor?: unknown })?.descriptor;

  if (!isFaceVector(descriptor)) {
    return fail(res, 400, "Data scan wajah tidak valid");
  }

  const detail = await prisma.detailUser.findUnique({
    where: { userId: authUser.id },
    select: { id: true, vector: true, Role: { select: { auth_face: true } } },
  });
  if (!detail) {
    return fail(res, 401, "Sesi tidak valid");
  }

  const storedVector = parseFaceVector(detail.vector);

  if (!storedVector) {
    // Scan pertama = pendaftaran wajah
    await prisma.detailUser.update({
      where: { id: detail.id },
      data: { vector: descriptor },
    });
  } else if (!faceVectorsMatch(storedVector, descriptor)) {
    return res.status(403).json({
      success: false,
      status_code: 403,
      message: "Wajah tidak cocok. Arahkan kamera ke wajah yang terdaftar.",
      data: null,
      code: "FACE_MISMATCH",
    });
  }

  const user = await findAuthUser(authUser.id);
  const session = user ? await buildSession(user, true) : null;
  if (!session) {
    return fail(res, 401, "Sesi tidak valid");
  }

  session.token = await issueToken(session);
  await RedisUpdateCache<IUserSession>(
    `user:session:${authUser.id}`,
    session,
    TTL.ONE_DAY,
  );

  const verifyResponse: IFaceVerifyResponse = {
    has_face: true,
    need_register_face: false,
    face_verified: true,
    token: session.token,
    token_type: "Bearer",
  };
  const response: IApiResponse<IFaceVerifyResponse> = {
    success: true,
    status_code: 200,
    message: storedVector
      ? "Verifikasi wajah berhasil"
      : "Wajah berhasil didaftarkan",
    data: verifyResponse,
  };
  return res.status(200).json(response);
});

authRouter.delete("/", requireAuth, async (_req, res) => {
  try {
    await RedisDeleteCached(`user:session:${res.locals.authUser.id}`);
    const response: IApiResponse<null> = {
      success: true,
      status_code: 200,
      message: "OK",
      data: null,
    };
    return res.status(response.status_code).json(response);
  } catch {
    return fail(res, 500, "internal server error");
  }
});

export default authRouter;

