import { Router } from "express";
import { prisma } from "../libs/prisma.js";
import { getJakartaDay, jakartaDateLabel, toJakartaDayStart } from "../libs/face.js";
import { saveBase64Image } from "../libs/upload.js";
import { detailUserScope, type AuthContext } from "../libs/scope.js";
import { fail, ok, parsePagination, queryString } from "../libs/http.js";
import type {
  IVisit,
  IVisitRecap,
  IVisitRecapRow,
} from "@visitapp/shared-types";

const visitRouter: Router = Router();

const detailUserSelect = {
  id: true,
  position: true,
  User: { select: { id: true, fullname: true, email: true, phone: true } },
  Branch: {
    select: {
      id: true,
      name: true,
      Regional: { select: { id: true, name: true } },
    },
  },
} as const;

function context(res: { locals: Record<string, unknown> }): AuthContext {
  return res.locals.authContext as AuthContext;
}

function serializeVisit(visit: Record<string, unknown>): IVisit {
  return {
    ...(visit as unknown as IVisit),
    date:
      visit.date instanceof Date
        ? visit.date.toISOString()
        : (visit.date as string),
    created_at:
      visit.created_at instanceof Date
        ? visit.created_at.toISOString()
        : (visit.created_at as string),
    updated_at:
      visit.updated_at instanceof Date
        ? visit.updated_at.toISOString()
        : (visit.updated_at as string),
    files: Array.isArray(visit.files) ? (visit.files as string[]) : [],
  };
}

function dateRange(from: string, to: string): { gte: Date; lt: Date } {
  const start = toJakartaDayStart(from || new Date());
  const endBase = toJakartaDayStart(to || from || new Date());
  return {
    gte: start,
    lt: new Date(endBase.getTime() + 24 * 60 * 60 * 1000),
  };
}

function canAssignOther(context: AuthContext): boolean {
  return ["all", "partner", "payoffice", "regional", "branch"].includes(
    context.roleData,
  );
}

visitRouter.get("/", async (req, res) => {
  const auth = context(res);
  const { page, limit, skip } = parsePagination(
    req.query as Record<string, unknown>,
  );
  const status = queryString(req.query.status);
  const search = queryString(req.query.search);
  const detailUserId = queryString(req.query.detailUserId);
  const date = queryString(req.query.date);
  const from = queryString(req.query.from);
  const to = queryString(req.query.to);

  const where = {
    DetailUser: {
      ...detailUserScope(auth),
      ...(detailUserId ? { id: detailUserId } : {}),
    },
    ...(status && ["pending", "proses", "selesai", "batal"].includes(status)
      ? { status: status as IVisit["status"] }
      : {}),
    date: date
      ? dateRange(date, date)
      : from || to
        ? dateRange(from, to)
        : (() => {
            const day = getJakartaDay();
            return { gte: day.start, lt: day.end };
          })(),
    ...(search
      ? {
          OR: [
            { desc: { contains: search } },
            { city: { contains: search } },
            { district: { contains: search } },
            { DetailUser: { User: { fullname: { contains: search } } } },
          ],
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.visit.findMany({
      where,
      include: { DetailUser: { select: detailUserSelect } },
      orderBy: [{ date: "desc" }, { created_at: "desc" }],
      skip,
      take: limit,
    }),
    prisma.visit.count({ where }),
  ]);

  return ok(res, {
    data: data.map((item) => serializeVisit(item as Record<string, unknown>)),
    total,
    page,
    limit,
  });
});


visitRouter.get("/report", async (req, res) => {
  const auth = context(res);
  const from = queryString(req.query.from) || getJakartaDay().dateLabel;
  const to = queryString(req.query.to) || from;
  const status = queryString(req.query.status);
  const detailUserId = queryString(req.query.detailUserId);
  const search = queryString(req.query.search);

  const visits = await prisma.visit.findMany({
    where: {
      DetailUser: {
        ...detailUserScope(auth),
        ...(detailUserId ? { id: detailUserId } : {}),
      },
      date: dateRange(from, to),
      ...(status && ["pending", "proses", "selesai", "batal"].includes(status)
        ? { status: status as IVisit["status"] }
        : {}),
      ...(search
        ? {
            OR: [
              { desc: { contains: search } },
              { DetailUser: { User: { fullname: { contains: search } } } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      date: true,
      status: true,
      detailUserId: true,
      DetailUser: {
        select: {
          User: { select: { fullname: true } },
          Branch: {
            select: { name: true, Regional: { select: { name: true } } },
          },
        },
      },
    },
    orderBy: [{ date: "desc" }],
  });

  const map = new Map<string, IVisitRecapRow>();
  for (const visit of visits) {
    const day = jakartaDateLabel(visit.date);
    const key = `${day}::${visit.detailUserId}`;
    const row: IVisitRecapRow = map.get(key) ?? {
      key,
      date: day,
      detailUserId: visit.detailUserId,
      fullname: visit.DetailUser.User.fullname,
      branch: visit.DetailUser.Branch.name,
      regional: visit.DetailUser.Branch.Regional.name,
      total: 0,
      pending: 0,
      proses: 0,
      selesai: 0,
      batal: 0,
    };
    row.total += 1;
    switch (visit.status) {
      case "pending":
        row.pending += 1;
        break;
      case "proses":
        row.proses += 1;
        break;
      case "selesai":
        row.selesai += 1;
        break;
      case "batal":
        row.batal += 1;
        break;
    }
    map.set(key, row);
  }

  const rows = [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
  const summary = rows.reduce(
    (acc, row) => ({
      total: acc.total + row.total,
      pending: acc.pending + row.pending,
      proses: acc.proses + row.proses,
      selesai: acc.selesai + row.selesai,
      batal: acc.batal + row.batal,
      user_count: acc.user_count,
    }),
    {
      total: 0,
      pending: 0,
      proses: 0,
      selesai: 0,
      batal: 0,
      user_count: new Set(rows.map((row) => row.detailUserId)).size,
    },
  );

  return ok(res, { rows, total: rows.length, summary } satisfies IVisitRecap);
});

visitRouter.get("/options", async (req, res) => {
  const auth = context(res);
  const users = await prisma.detailUser.findMany({
    where: {
      ...detailUserScope(auth),
      User: { status: true },
    },
    select: {
      id: true,
      User: { select: { fullname: true } },
      Branch: { select: { name: true } },
    },
    orderBy: { User: { fullname: "asc" } },
    take: 500,
  });

  return ok(res, users);
});


visitRouter.post("/", async (req, res) => {
  const auth = context(res);
  const body = req.body as {
    desc?: string;
    province?: string;
    city?: string;
    district?: string;
    ward?: string;
    date?: string;
    detailUserId?: string;
  };

  const targetDetailUserId =
    body.detailUserId && canAssignOther(auth)
      ? body.detailUserId
      : auth.detailUserId;

  if (body.detailUserId && !canAssignOther(auth) && body.detailUserId !== auth.detailUserId) {
    return fail(res, 403, "Anda tidak dapat menugaskan visit ke pengguna lain");
  }

  const detail = await prisma.detailUser.findUnique({
    where: { id: targetDetailUserId },
    select: { id: true },
  });
  if (!detail) {
    return fail(res, 404, "Pengguna tujuan visit tidak ditemukan");
  }

  const visit = await prisma.visit.create({
    data: {
      date: toJakartaDayStart(body.date || new Date()),
      desc: body.desc?.trim() || null,
      province: body.province?.trim() || null,
      city: body.city?.trim() || null,
      district: body.district?.trim() || null,
      ward: body.ward?.trim() || null,
      status: "pending",
      detailUserId: detail.id,
    },
    include: { DetailUser: { select: detailUserSelect } },
  });

  return ok(
    res,
    serializeVisit(visit as Record<string, unknown>),
    "Visit berhasil ditambahkan",
    201,
  );
});

visitRouter.patch("/:id", async (req, res) => {
  const auth = context(res);
  const id = String(req.params.id);
  const body = req.body as {
    status?: "pending" | "proses" | "selesai" | "batal";
    desc?: string;
    address_name?: string;
    photo?: string;
    photos?: string[];
    latitude?: number;
    longitude?: number;
  };

  const existing = await prisma.visit.findFirst({
    where: { id, DetailUser: detailUserScope(auth) },
    select: { id: true, files: true, file: true, status: true },
  });
  if (!existing) {
    return fail(res, 404, "Visit tidak ditemukan");
  }

  const files = Array.isArray(existing.files)
    ? (existing.files as string[])
    : [];
  const storedImages: Array<Awaited<ReturnType<typeof saveBase64Image>>> = [];
  const incomingPhotos = [
    ...(typeof body.photo === "string" && body.photo ? [body.photo] : []),
    ...(Array.isArray(body.photos) ? body.photos : []),
  ].filter((value): value is string => typeof value === "string" && !!value);

  for (const dataUrl of incomingPhotos) {
    try {
      const stored = await saveBase64Image(dataUrl, "visit");
      storedImages.push(stored);
      files.push(stored.url);
    } catch (error) {
      await Promise.all(storedImages.map((image) => image.remove()));
      return fail(
        res,
        400,
        error instanceof Error ? error.message : "Foto visit tidak valid",
      );
    }
  }

  const fileUrl = storedImages[0]?.url;
  const nextStatus = body.status ?? existing.status;
  if (nextStatus === "selesai" && !fileUrl && !existing.file && !files.length) {
    await Promise.all(storedImages.map((image) => image.remove()));
    return fail(res, 400, "Ambil foto kunjungan sebelum menyelesaikan visit");
  }

  const geo =
    typeof body.latitude === "number" && typeof body.longitude === "number"
      ? `${body.latitude},${body.longitude}`
      : undefined;

  const visit = await prisma.visit.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.desc !== undefined ? { desc: body.desc.trim() || null } : {}),
      ...(body.address_name !== undefined
        ? { address_name: body.address_name.trim() || null }
        : {}),
      ...(geo ? { geo } : {}),
      ...(fileUrl ? { file: fileUrl, files } : {}),
      updated_at: new Date(),
    },
    include: { DetailUser: { select: detailUserSelect } },
  });

  return ok(
    res,
    serializeVisit(visit as Record<string, unknown>),
    "Visit berhasil diperbarui",
  );
});

visitRouter.delete("/:id", async (req, res) => {
  const auth = context(res);
  const existing = await prisma.visit.findFirst({
    where: { id: String(req.params.id), DetailUser: detailUserScope(auth) },
    select: { id: true },
  });
  if (!existing) {
    return fail(res, 404, "Visit tidak ditemukan");
  }

  await prisma.visit.update({
    where: { id: existing.id },
    data: { status: "batal", updated_at: new Date() },
  });

  return ok(res, null, "Visit berhasil dibatalkan");
});

export default visitRouter;


