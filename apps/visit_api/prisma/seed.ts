import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/libs/prisma.js";

const testPassword = "Syrel@2026";
const localOrigin = "http://localhost:5173";

const ids = {
  regional: "REG0001",
  branch: "BR0001",
  partner: "PART0001",
  payOffice: "PO0001",
  adminRole: "RL0001",
  userRole: "RL0002",
  adminUser: "USR00001",
  standardUser: "USR00002",
};

async function seedData(): Promise<void> {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.ALLOW_TEST_SEED !== "true"
  ) {
    throw new Error(
      "Seed testing diblokir. Atur ALLOW_TEST_SEED=true hanya di environment non-production.",
    );
  }

  const passwordHash = await bcrypt.hash(testPassword, 10);

  await prisma.$transaction(async (tx) => {
    await tx.regional.upsert({
      where: { id: ids.regional },
      create: {
        id: ids.regional,
        name: "Wilayah Testing",
      },
      update: {
        name: "Wilayah Testing",
        status: true,
      },
    });

    await tx.branch.upsert({
      where: { id: ids.branch },
      create: {
        id: ids.branch,
        name: "Cabang Testing",
        regionalId: ids.regional,
      },
      update: {
        name: "Cabang Testing",
        regionalId: ids.regional,
        status: true,
      },
    });

    await tx.partner.upsert({
      where: { id: ids.partner },
      create: {
        id: ids.partner,
        name: "Partner Testing",
        code: "PARTNER-TEST",
        origin: localOrigin,
      },
      update: {
        name: "Partner Testing",
        code: "PARTNER-TEST",
        origin: localOrigin,
        status: true,
      },
    });

    await tx.role.upsert({
      where: { id: ids.adminRole },
      create: {
        id: ids.adminRole,
        name: "Administrator Testing",
        data: "all",
        desc: "Role administrator untuk kebutuhan testing.",
        auth_face: false,
      },
      update: {
        name: "Administrator Testing",
        data: "all",
        desc: "Role administrator untuk kebutuhan testing.",
        auth_face: false,
        status: true,
      },
    });

    await tx.role.upsert({
      where: { id: ids.userRole },
      create: {
        id: ids.userRole,
        name: "Pengguna Testing",
        data: "user",
        desc: "Role pengguna dengan verifikasi wajah saat login.",
        auth_face: true,
      },
      update: {
        name: "Pengguna Testing",
        data: "user",
        desc: "Role pengguna dengan verifikasi wajah saat login.",
        auth_face: true,
        status: true,
      },
    });

    await tx.payOffice.upsert({
      where: { id: ids.payOffice },
      create: {
        id: ids.payOffice,
        name: "Kantor Bayar Testing",
        code: "PO-TEST",
        desc: "Data contoh kantor bayar.",
        address: "Jl. Contoh No. 1, Jakarta",
        phone: "+6221000000",
        email: "po@visitapp.online",
        pic: "Petugas Kantor Bayar",
      },
      update: {
        name: "Kantor Bayar Testing",
        code: "PO-TEST",
        desc: "Data contoh kantor bayar.",
        status: true,
      },
    });

    const admin = await tx.user.upsert({
      where: { id: ids.adminUser },
      create: {
        id: ids.adminUser,
        email: "admin@visitapp.online",
        phone: "+628000000001",
        password: passwordHash,
        fullname: "Admin Testing",
      },
      update: {
        email: "admin@visitapp.online",
        phone: "+628000000001",
        password: passwordHash,
        fullname: "Admin Testing",
        status: true,
      },
    });

    const standardUser = await tx.user.upsert({
      where: { id: ids.standardUser },
      create: {
        id: ids.standardUser,
        email: "user@visitapp.online",
        phone: "+628000000002",
        password: passwordHash,
        fullname: "Pengguna Testing",
      },
      update: {
        email: "user@visitapp.online",
        phone: "+628000000002",
        password: passwordHash,
        fullname: "Pengguna Testing",
        status: true,
      },
    });

    await tx.detailUser.upsert({
      where: { userId: admin.id },
      create: {
        userId: admin.id,
        roleId: ids.adminRole,
        branchId: ids.branch,
        partnerId: ids.partner,
        position: "Administrator QA",
        vector: [],
      },
      update: {
        roleId: ids.adminRole,
        branchId: ids.branch,
        partnerId: ids.partner,
        position: "Administrator QA",
        vector: [],
      },
    });

    await tx.detailUser.upsert({
      where: { userId: standardUser.id },
      create: {
        userId: standardUser.id,
        roleId: ids.userRole,
        branchId: ids.branch,
        partnerId: ids.partner,
        position: "Staff QA",
        vector: [],
      },
      update: {
        roleId: ids.userRole,
        branchId: ids.branch,
        partnerId: ids.partner,
        position: "Staff QA",
        vector: [],
      },
    });
  });

  console.log("Seed testing selesai.");
  console.log(`Origin lokal: ${localOrigin}`);
  console.log("Admin: admin@visitapp.online");
  console.log("Pengguna: user@visitapp.online");
  console.log(`Password kedua akun: ${testPassword}`);
}

async function main(): Promise<void> {
  try {
    await seedData();
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error("Gagal menjalankan seed testing:", error);
  process.exitCode = 1;
});
