import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../libs/prisma.js";
import { requirePermission } from "../libs/scope.js";
import { fail, ok, parsePagination, queryString } from "../libs/http.js";
import { RedisDeleteCached } from "../libs/redis.js";
import type { EAccessRole, EDataRole } from "@visitapp/shared-types";

const masterRouter: Router = Router();

const ROLE_DATA: EDataRole[] = [
  "all",
  "partner",
  "payoffice",
  "regional",
  "branch",
  "user",
];

const ACCESS_VALUES: EAccessRole[] = [
  "read",
  "write",
  "update",
  "delete",
  "detail",
  "export",
  "import",
];

interface PermissionInput {
  path?: unknown;
  label?: unknown;
  model?: unknown;
  access?: unknown;
}

const text = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

const normalizePermissions = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();
  return (value as PermissionInput[])
    .filter((item) => {
      const path = text(item.path);
      const access = item.access as EAccessRole;
      if (!path || !ACCESS_VALUES.includes(access)) {
        return false;
      }
      const key = `${path}::${access}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    })
    .map((item) => ({
      path: text(item.path) as string,
      label: text(item.label) || (text(item.path) as string),
      model: text(item.model) || "",
      access: item.access as EAccessRole,
    }));
};

masterRouter.get("/options", async (_req, res) => {
  const [roles, regionals, branches, partners, payoffices] = await Promise.all([
    prisma.role.findMany({
      where: { status: true },
      select: { id: true, name: true, data: true, auth_face: true },
      orderBy: { name: "asc" },
    }),
    prisma.regional.findMany({
      where: { status: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.branch.findMany({
      where: { status: true },
      select: { id: true, name: true, regionalId: true },
      orderBy: { name: "asc" },
    }),
    prisma.partner.findMany({
      where: { status: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
    prisma.payOffice.findMany({
      where: { status: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return ok(res, { roles, regionals, branches, partners, payoffices });
});


// ---------------------------------- ROLES ----------------------------------
masterRouter.get(
  "/roles",
  requirePermission("/master/roles", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const where = {
      status: true,
      ...(search ? { name: { contains: search } } : {}),
    };

    const [data, total] = await Promise.all([
      prisma.role.findMany({
        where,
        include: {
          RolePermissions: true,
          Partner: { select: { id: true, name: true, code: true } },
        },
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.role.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);

masterRouter.post(
  "/roles",
  requirePermission("/master/roles", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const data = (body.data as EDataRole) ?? "user";

    if (!name) {
      return fail(res, 400, "Nama role wajib diisi");
    }
    if (!ROLE_DATA.includes(data)) {
      return fail(res, 400, "Cakupan data role tidak valid");
    }

    const permissions = normalizePermissions(body.permissions);

    try {
      const role = await prisma.role.create({
        data: {
          name,
          data,
          desc: text(body.desc),
          auth_face: body.auth_face === true,
          partnerId: text(body.partnerId),
          RolePermissions: {
            create: permissions.map((item) => ({
              path: item.path,
              label: item.label,
              model: item.model,
              access: item.access,
            })),
          },
        },
        include: { RolePermissions: true },
      });
      return ok(res, role, "Role berhasil disimpan", 201);
    } catch (error) {
      console.error("Gagal menyimpan role:", error);
      return fail(res, 500, "Gagal menyimpan role");
    }
  },
);


masterRouter.put(
  "/roles/:id",
  requirePermission("/master/roles", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const data = (body.data as EDataRole) ?? "user";

    if (!name) {
      return fail(res, 400, "Nama role wajib diisi");
    }
    if (!ROLE_DATA.includes(data)) {
      return fail(res, 400, "Cakupan data role tidak valid");
    }

    const existing = await prisma.role.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!existing) {
      return fail(res, 404, "Role tidak ditemukan");
    }

    const permissions = normalizePermissions(body.permissions);

    try {
      const role = await prisma.$transaction(async (tx) => {
        await tx.rolePermission.deleteMany({ where: { roleId: existing.id } });
        return tx.role.update({
          where: { id: existing.id },
          data: {
            name,
            data,
            desc: text(body.desc),
            auth_face: body.auth_face === true,
            partnerId: text(body.partnerId),
            updated_at: new Date(),
            RolePermissions: {
              create: permissions.map((item) => ({
                path: item.path,
                label: item.label,
                model: item.model,
                access: item.access,
              })),
            },
          },
          include: { RolePermissions: true },
        });
      });
      return ok(res, role, "Role berhasil diperbarui");
    } catch (error) {
      console.error("Gagal memperbarui role:", error);
      return fail(res, 500, "Gagal memperbarui role");
    }
  },
);

masterRouter.delete(
  "/roles/:id",
  requirePermission("/master/roles", "delete"),
  async (req, res) => {
    const role = await prisma.role.findUnique({
      where: { id: String(req.params.id) },
      select: { id: true },
    });
    if (!role) {
      return fail(res, 404, "Role tidak ditemukan");
    }

    const used = await prisma.detailUser.count({ where: { roleId: role.id } });
    if (used > 0) {
      return fail(res, 409, "Role masih dipakai oleh user, tidak dapat dihapus");
    }

    await prisma.role.update({
      where: { id: role.id },
      data: { status: false, updated_at: new Date() },
    });
    return ok(res, null, "Role berhasil dihapus");
  },
);

// -------------------------------- REGIONALS --------------------------------
masterRouter.get(
  "/regionals",
  requirePermission("/master/regionals", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const where = {
      status: true,
      ...(search ? { name: { contains: search } } : {}),
    };

    const [data, total] = await Promise.all([
      prisma.regional.findMany({
        where,
        include: { Partner: { select: { id: true, name: true, code: true } } },
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.regional.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);

masterRouter.post(
  "/regionals",
  requirePermission("/master/regionals", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    if (!name) {
      return fail(res, 400, "Nama regional wajib diisi");
    }

    const regional = await prisma.regional.create({
      data: { name, partnerId: text(body.partnerId) },
    });
    return ok(res, regional, "Regional berhasil disimpan", 201);
  },
);

masterRouter.put(
  "/regionals/:id",
  requirePermission("/master/regionals", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    if (!name) {
      return fail(res, 400, "Nama regional wajib diisi");
    }

    const regional = await prisma.regional.update({
      where: { id: String(req.params.id) },
      data: { name, partnerId: text(body.partnerId), updated_at: new Date() },
    });
    return ok(res, regional, "Regional berhasil diperbarui");
  },
);

masterRouter.delete(
  "/regionals/:id",
  requirePermission("/master/regionals", "delete"),
  async (req, res) => {
    const used = await prisma.branch.count({
      where: { regionalId: String(req.params.id), status: true },
    });
    if (used > 0) {
      return fail(res, 409, "Regional masih memiliki branch aktif");
    }

    await prisma.regional.update({
      where: { id: String(req.params.id) },
      data: { status: false, updated_at: new Date() },
    });
    return ok(res, null, "Regional berhasil dihapus");
  },
);


// --------------------------------- BRANCHS ---------------------------------
masterRouter.get(
  "/branches",
  requirePermission("/master/branches", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const regionalId = queryString(req.query.regionalId);
    const where = {
      status: true,
      ...(regionalId ? { regionalId } : {}),
      ...(search ? { name: { contains: search } } : {}),
    };

    const [data, total] = await Promise.all([
      prisma.branch.findMany({
        where,
        include: {
          Regional: { select: { id: true, name: true } },
          Partner: { select: { id: true, name: true, code: true } },
        },
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.branch.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);

masterRouter.post(
  "/branches",
  requirePermission("/master/branches", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const regionalId = text(body.regionalId);
    if (!name) {
      return fail(res, 400, "Nama branch wajib diisi");
    }
    if (!regionalId) {
      return fail(res, 400, "Regional wajib dipilih");
    }

    const branch = await prisma.branch.create({
      data: { name, regionalId, partnerId: text(body.partnerId) },
    });
    return ok(res, branch, "Branch berhasil disimpan", 201);
  },
);

masterRouter.put(
  "/branches/:id",
  requirePermission("/master/branches", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const regionalId = text(body.regionalId);
    if (!name) {
      return fail(res, 400, "Nama branch wajib diisi");
    }
    if (!regionalId) {
      return fail(res, 400, "Regional wajib dipilih");
    }

    const branch = await prisma.branch.update({
      where: { id: String(req.params.id) },
      data: {
        name,
        regionalId,
        partnerId: text(body.partnerId),
        updated_at: new Date(),
      },
    });
    return ok(res, branch, "Branch berhasil diperbarui");
  },
);

masterRouter.delete(
  "/branches/:id",
  requirePermission("/master/branches", "delete"),
  async (req, res) => {
    const used = await prisma.detailUser.count({
      where: { branchId: String(req.params.id) },
    });
    if (used > 0) {
      return fail(res, 409, "Branch masih dipakai oleh user");
    }

    await prisma.branch.update({
      where: { id: String(req.params.id) },
      data: { status: false, updated_at: new Date() },
    });
    return ok(res, null, "Branch berhasil dihapus");
  },
);

// -------------------------------- PARTNERS ---------------------------------
masterRouter.get(
  "/partners",
  requirePermission("/master/partners", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const where = {
      status: true,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { code: { contains: search } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.partner.findMany({
        where,
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.partner.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);

masterRouter.post(
  "/partners",
  requirePermission("/master/partners", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const code = text(body.code);
    if (!name || !code) {
      return fail(res, 400, "Nama dan kode partner wajib diisi");
    }

    const partner = await prisma.partner.create({
      data: {
        name,
        code,
        desc: text(body.desc),
        address: text(body.address),
        phone: text(body.phone),
        email: text(body.email),
        pic: text(body.pic),
        origin: text(body.origin),
        absence: body.absence === true,
      },
    });
    return ok(res, partner, "Partner berhasil disimpan", 201);
  },
);

masterRouter.put(
  "/partners/:id",
  requirePermission("/master/partners", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const code = text(body.code);
    if (!name || !code) {
      return fail(res, 400, "Nama dan kode partner wajib diisi");
    }

    const partner = await prisma.partner.update({
      where: { id: String(req.params.id) },
      data: {
        name,
        code,
        desc: text(body.desc),
        address: text(body.address),
        phone: text(body.phone),
        email: text(body.email),
        pic: text(body.pic),
        origin: text(body.origin),
        absence: body.absence === true,
        updated_at: new Date(),
      },
    });
    return ok(res, partner, "Partner berhasil diperbarui");
  },
);

masterRouter.delete(
  "/partners/:id",
  requirePermission("/master/partners", "delete"),
  async (req, res) => {
    const used = await prisma.detailUser.count({
      where: { partnerId: String(req.params.id) },
    });
    if (used > 0) {
      return fail(res, 409, "Partner masih dipakai oleh user");
    }

    await prisma.partner.update({
      where: { id: String(req.params.id) },
      data: { status: false, updated_at: new Date() },
    });
    return ok(res, null, "Partner berhasil dihapus");
  },
);


// ------------------------------- PAYOFFICES --------------------------------
masterRouter.get(
  "/payoffices",
  requirePermission("/master/payoffices", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const where = {
      status: true,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { code: { contains: search } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.payOffice.findMany({
        where,
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.payOffice.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);

masterRouter.post(
  "/payoffices",
  requirePermission("/master/payoffices", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const code = text(body.code);
    if (!name || !code) {
      return fail(res, 400, "Nama dan kode pay office wajib diisi");
    }

    const payOffice = await prisma.payOffice.create({
      data: {
        name,
        code,
        desc: text(body.desc),
        address: text(body.address),
        phone: text(body.phone),
        email: text(body.email),
        pic: text(body.pic),
      },
    });
    return ok(res, payOffice, "Pay office berhasil disimpan", 201);
  },
);

masterRouter.put(
  "/payoffices/:id",
  requirePermission("/master/payoffices", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = text(body.name);
    const code = text(body.code);
    if (!name || !code) {
      return fail(res, 400, "Nama dan kode pay office wajib diisi");
    }

    const payOffice = await prisma.payOffice.update({
      where: { id: String(req.params.id) },
      data: {
        name,
        code,
        desc: text(body.desc),
        address: text(body.address),
        phone: text(body.phone),
        email: text(body.email),
        pic: text(body.pic),
        updated_at: new Date(),
      },
    });
    return ok(res, payOffice, "Pay office berhasil diperbarui");
  },
);

masterRouter.delete(
  "/payoffices/:id",
  requirePermission("/master/payoffices", "delete"),
  async (req, res) => {
    await prisma.payOffice.update({
      where: { id: String(req.params.id) },
      data: { status: false, updated_at: new Date() },
    });
    return ok(res, null, "Pay office berhasil dihapus");
  },
);

// ---------------------------------- USERS ----------------------------------
const userListSelect = {
  id: true,
  email: true,
  phone: true,
  fullname: true,
  status: true,
  created_at: true,
  updated_at: true,
  DetailUsers: {
    select: {
      id: true,
      position: true,
      nik: true,
      salary: true,
      image: true,
      roleId: true,
      branchId: true,
      partnerId: true,
      Role: { select: { id: true, name: true, data: true, auth_face: true } },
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

masterRouter.get(
  "/users",
  requirePermission("/master/users", ["read", "detail"]),
  async (req, res) => {
    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>,
    );
    const search = queryString(req.query.search);
    const roleId = queryString(req.query.roleId);
    const branchId = queryString(req.query.branchId);
    const where = {
      status: true,
      ...(search
        ? {
            OR: [
              { fullname: { contains: search } },
              { email: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : {}),
      ...(roleId || branchId
        ? {
            DetailUsers: {
              ...(roleId ? { roleId } : {}),
              ...(branchId ? { branchId } : {}),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: userListSelect,
        orderBy: { updated_at: "desc" },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return ok(res, { data, total, page, limit });
  },
);


masterRouter.post(
  "/users",
  requirePermission("/master/users", "write"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fullname = text(body.fullname);
    const email = text(body.email);
    const phone = text(body.phone);
    const password = typeof body.password === "string" ? body.password : "";
    const roleId = text(body.roleId);
    const branchId = text(body.branchId);

    if (!fullname || !email || !phone) {
      return fail(res, 400, "Nama, email, dan telepon wajib diisi");
    }
    if (password.length < 6) {
      return fail(res, 400, "Password minimal 6 karakter");
    }
    if (!roleId || !branchId) {
      return fail(res, 400, "Role dan branch wajib dipilih");
    }

    const [role, branch] = await Promise.all([
      prisma.role.findFirst({ where: { id: roleId, status: true } }),
      prisma.branch.findFirst({
        where: { id: branchId, status: true },
        select: { id: true, partnerId: true },
      }),
    ]);
    if (!role) {
      return fail(res, 400, "Role tidak valid");
    }
    if (!branch) {
      return fail(res, 400, "Branch tidak valid");
    }

    const duplicate = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
      select: { email: true, phone: true },
    });
    if (duplicate) {
      return fail(
        res,
        409,
        duplicate.email === email
          ? "Email sudah digunakan"
          : "Nomor telepon sudah digunakan",
      );
    }

    try {
      const user = await prisma.user.create({
        data: {
          fullname,
          email,
          phone,
          password: await bcrypt.hash(password, 10),
          DetailUsers: {
            create: {
              roleId,
              branchId,
              partnerId: text(body.partnerId) ?? role.partnerId ?? branch.partnerId,
              position: text(body.position),
              nik: text(body.nik),
              salary: Number(body.salary) || 0,
              vector: [],
            },
          },
        },
        select: userListSelect,
      });
      return ok(res, user, "User berhasil disimpan", 201);
    } catch (error) {
      console.error("Gagal menyimpan user:", error);
      return fail(res, 500, "Gagal menyimpan user");
    }
  },
);

masterRouter.put(
  "/users/:id",
  requirePermission("/master/users", "update"),
  async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fullname = text(body.fullname);
    const email = text(body.email);
    const phone = text(body.phone);
    const roleId = text(body.roleId);
    const branchId = text(body.branchId);

    if (!fullname || !email || !phone) {
      return fail(res, 400, "Nama, email, dan telepon wajib diisi");
    }
    if (!roleId || !branchId) {
      return fail(res, 400, "Role dan branch wajib dipilih");
    }

    const existing = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      include: { DetailUsers: { select: { id: true } } },
    });
    if (!existing) {
      return fail(res, 404, "User tidak ditemukan");
    }

    const duplicate = await prisma.user.findFirst({
      where: {
        id: { not: existing.id },
        OR: [{ email }, { phone }],
      },
      select: { email: true, phone: true },
    });
    if (duplicate) {
      return fail(
        res,
        409,
        duplicate.email === email
          ? "Email sudah digunakan"
          : "Nomor telepon sudah digunakan",
      );
    }

    const password =
      typeof body.password === "string" && body.password.length > 0
        ? await bcrypt.hash(body.password, 10)
        : undefined;

    try {
      const user = await prisma.user.update({
        where: { id: existing.id },
        data: {
          fullname,
          email,
          phone,
          ...(password ? { password } : {}),
          updated_at: new Date(),
          DetailUsers: existing.DetailUsers
            ? {
                update: {
                  roleId,
                  branchId,
                  partnerId: text(body.partnerId),
                  position: text(body.position),
                  nik: text(body.nik),
                  salary: Number(body.salary) || 0,
                },
              }
            : {
                create: {
                  roleId,
                  branchId,
                  partnerId: text(body.partnerId),
                  position: text(body.position),
                  nik: text(body.nik),
                  salary: Number(body.salary) || 0,
                  vector: [],
                },
              },
        },
        select: userListSelect,
      });

      await RedisDeleteCached(`user:session:${existing.id}`);
      return ok(res, user, "User berhasil diperbarui");
    } catch (error) {
      console.error("Gagal memperbarui user:", error);
      return fail(res, 500, "Gagal memperbarui user");
    }
  },
);

masterRouter.delete(
  "/users/:id",
  requirePermission("/master/users", "delete"),
  async (req, res) => {
    const existing = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      select: { id: true },
    });
    if (!existing) {
      return fail(res, 404, "User tidak ditemukan");
    }

    await prisma.user.update({
      where: { id: existing.id },
      data: { status: false, updated_at: new Date() },
    });
    await RedisDeleteCached(`user:session:${existing.id}`);
    return ok(res, null, "User berhasil dihapus");
  },
);

export default masterRouter;





