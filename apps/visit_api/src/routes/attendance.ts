import { Router } from "express";
import { prisma } from "../libs/prisma.js";
import {
  faceVectorsMatch,
  getJakartaDay,
  isFaceVector,
  parseFaceVector,
  toJakartaDayStart,
} from "../libs/face.js";
import { saveBase64Image } from "../libs/upload.js";
import { detailUserScope, type AuthContext } from "../libs/scope.js";
import { fail, ok, parsePagination, queryString } from "../libs/http.js";
import type { EAttendanceType } from "@visitapp/shared-types";

const attendanceRouter: Router = Router();

const detailUserSelect = {
  id: true,
  position: true,
  User: { select: { id: true, fullname: true, email: true, phone: true } },
  Branch: { select: { id: true, name: true } },
} as const;

function context(res: { locals: Record<string, unknown> }): AuthContext {
  return res.locals.authContext as AuthContext;
}

function dayRange(value: string): { gte: Date; lt: Date } {
  const start = toJakartaDayStart(value);
  return { gte: start, lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

function monthRange(month: string): { gte: Date; lt: Date } {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(
    `${String(year).padStart(4, "0")}-${String(monthNumber || 1).padStart(2, "0")}-01T00:00:00+07:00`,
  );
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { gte: start, lt: end };
}

attendanceRouter.get("/status", async (_req, res) => {
  const auth = context(res);
  const day = getJakartaDay();
  const attendance = await prisma.attendance.findFirst({
    where: { detailUserId: auth.detailUserId, date: { gte: day.start, lt: day.end } },
    include: { Details: { orderBy: { time: "asc" } } },
  });

  const hasIn = attendance?.Details.some((item) => item.type === "in") ?? false;
  const hasLeave =
    attendance?.Details.some((item) => item.type === "leave") ?? false;

  return ok(res, {
    attendance,
    has_face: auth.hasFace,
    need_register_face: !auth.hasFace,
    need_in: auth.hasFace && !hasIn,
    need_leave: auth.hasFace && hasIn && !hasLeave,
    before_noon: day.beforeNoon,
    now: day.nowLabel,
    date: day.dateLabel,
  });
});

attendanceRouter.get("/", async (req, res) => {
  const auth = context(res);
  const { page, limit, skip } = parsePagination(
    req.query as Record<string, unknown>,
  );
  const month = queryString(req.query.month);
  const date = queryString(req.query.date);
  const from = queryString(req.query.from);
  const to = queryString(req.query.to);
  const search = queryString(req.query.search);
  const detailUserId = queryString(req.query.detailUserId);

  const scope = detailUserScope(auth);
  const detailUserWhere = {
    ...scope,
    ...(detailUserId ? { id: detailUserId } : {}),
    ...(search ? { User: { fullname: { contains: search } } } : {}),
  };
  const dateFilter = month
    ? monthRange(month)
    : date
      ? dayRange(date)
      : from || to
        ? (() => {
            const start = toJakartaDayStart(from || to);
            const endBase = toJakartaDayStart(to || from);
            return {
              gte: start,
              lt: new Date(endBase.getTime() + 24 * 60 * 60 * 1000),
            };
          })()
        : undefined;

  const where = {
    DetailUser: detailUserWhere,
    ...(dateFilter ? { date: dateFilter } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      include: {
        Details: { orderBy: { time: "asc" } },
        DetailUser: { select: detailUserSelect },
      },
      orderBy: { date: "desc" },
      skip,
      take: limit,
    }),
    prisma.attendance.count({ where }),
  ]);

  return ok(res, { data, total, page, limit });
});


attendanceRouter.post("/", async (req, res) => {
  const auth = context(res);
  const body = req.body as {
    type?: string;
    descriptor?: unknown;
    latitude?: number;
    longitude?: number;
    photo?: string;
  };

  if (!auth.hasFace) {
    return fail(res, 409, "Daftarkan wajah terlebih dahulu", "FACE_REGISTER");
  }

  if (body.type !== "in" && body.type !== "leave") {
    return fail(res, 400, "Jenis absensi tidak valid");
  }
  const type = body.type as EAttendanceType;

  if (!isFaceVector(body.descriptor)) {
    return fail(res, 400, "Data scan wajah tidak valid");
  }

  const detail = await prisma.detailUser.findUnique({
    where: { id: auth.detailUserId },
    select: { vector: true },
  });
  const storedVector = parseFaceVector(detail?.vector);
  if (!storedVector) {
    return fail(res, 409, "Daftarkan wajah terlebih dahulu", "FACE_REGISTER");
  }
  if (!faceVectorsMatch(storedVector, body.descriptor)) {
    return res.status(403).json({
      success: false,
      status_code: 403,
      message: "Wajah tidak cocok. Arahkan kamera ke wajah yang terdaftar.",
      data: null,
      code: "FACE_MISMATCH",
    });
  }

  if (
    typeof body.latitude !== "number" ||
    typeof body.longitude !== "number" ||
    !Number.isFinite(body.latitude) ||
    !Number.isFinite(body.longitude) ||
    body.latitude < -90 ||
    body.latitude > 90 ||
    body.longitude < -180 ||
    body.longitude > 180
  ) {
    return fail(res, 400, "Lokasi tidak valid");
  }

  if (!body.photo) {
    return fail(res, 400, "Foto dari kamera wajib dikirim");
  }

  const day = getJakartaDay();

  const already = await prisma.attendanceDetail.findFirst({
    where: {
      type,
      Attendance: {
        detailUserId: auth.detailUserId,
        date: { gte: day.start, lt: day.end },
      },
    },
    select: { id: true },
  });
  if (already) {
    return fail(res, 409, "Absensi ini sudah tercatat hari ini.");
  }

  if (type === "leave") {
    const checkIn = await prisma.attendanceDetail.findFirst({
      where: {
        type: "in",
        Attendance: {
          detailUserId: auth.detailUserId,
          date: { gte: day.start, lt: day.end },
        },
      },
      select: { id: true },
    });
    if (!checkIn) {
      return fail(res, 409, "Absen masuk belum tercatat hari ini.");
    }
  }

  let image: Awaited<ReturnType<typeof saveBase64Image>>;
  try {
    image = await saveBase64Image(body.photo, "attendance");
  } catch (error) {
    return fail(
      res,
      400,
      error instanceof Error ? error.message : "Foto absensi tidak valid",
    );
  }

  try {
    const attendance = await prisma.$transaction(async (tx) => {
      const existing = await tx.attendance.findFirst({
        where: {
          detailUserId: auth.detailUserId,
          date: { gte: day.start, lt: day.end },
        },
      });
      const record =
        existing ??
        (await tx.attendance.create({
          data: { detailUserId: auth.detailUserId, date: day.start },
        }));

      await tx.attendanceDetail.create({
        data: {
          attendanceId: record.id,
          type,
          time: new Date(),
          geo: `${body.latitude},${body.longitude}`,
          desc: "Verifikasi wajah berhasil",
          file: image.url,
          files: [],
        },
      });

      return tx.attendance.findUniqueOrThrow({
        where: { id: record.id },
        include: {
          Details: { orderBy: { time: "asc" } },
          DetailUser: { select: detailUserSelect },
        },
      });
    });

    return ok(
      res,
      attendance,
      type === "in" ? "Absen masuk berhasil" : "Absen keluar berhasil",
      201,
    );
  } catch (error) {
    await image.remove();
    console.error("Gagal menyimpan absensi:", error);
    return fail(res, 500, "Gagal menyimpan absensi. Silakan coba lagi.");
  }
});

export default attendanceRouter;

