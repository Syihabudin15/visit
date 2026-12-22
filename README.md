# VisitApp — Absensi & Kunjungan

Monorepo (pnpm + Turborepo) untuk aplikasi absensi dan kunjungan lapangan.
Struktur ini dirancang agar `apps/visit_ui` mudah disalin untuk perusahaan baru:
layout dan branding dapat berbeda lewat environment tanpa mengubah logika.

```
apps/
  visit_api/      Express 5 + Prisma 7 (MySQL) + Redis (opsional)
  visit_ui/       Vite + React 19 + Tailwind 4 (aplikasi operasional)
  visit_landing/  Vite + React 19 + Tailwind 4 (landing page publik)
packages/
  shared-types/  Tipe, response API, menu, dan definisi permission
  ui/            Komponen UI bersama (placeholder, opsional)
```

## Fitur utama

- **Autentikasi JWT** dengan sesi Redis (fallback database bila Redis mati).
- **Verifikasi wajah per role (`auth_face`)**:
  - Role dengan `auth_face=true` wajib verifikasi wajah setelah login.
  - Scan pertama = registrasi wajah; scan berikutnya = verifikasi (threshold 0.5, vektor 128D).
  - Verifikasi berhasil menerbitkan token baru dengan `faceVerified=true`.
- **Dashboard**: absensi hari berjalan + daftar visit terbaru + statistik.
- **Absensi**: masuk/keluar dengan wajah, foto kamera, dan GPS; riwayat bulanan.
- **Daily Visit** (setara Data OTS): rencana kunjungan harian, status, catat
  kunjungan dengan kamera + GPS, dan pembatalan.
- **Rekap Visit**: filter tanggal/status/petugas, ringkasan, dan ekspor CSV.
- **Manajemen data**: role (permission matrix + `auth_face`), regional, branch,
  partner, pay office, dan user.

## Menjalankan (lokal)

```powershell
pnpm install

# API
Copy-Item apps\visit_api\.env.example apps\visit_api\.env
pnpm --filter @visitapp/api exec prisma migrate deploy --config prisma7.config.ts
pnpm --filter @visitapp/api seed
pnpm --filter @visitapp/api dev

# UI (terminal lain)
Copy-Item apps\visit_ui\.env.example apps\visit_ui\.env.local
pnpm --filter @visitapp/visit_ui dev

# Landing page (terminal lain)
Copy-Item apps\visit_landing\.env.example apps\visit_landing\.env.local
pnpm --filter @visitapp/landing dev
```

Atau jalankan keduanya: `pnpm dev` (Turborepo).

Akun seed: `admin@visitapp.online` dan `user@visitapp.online`, password
`Syrel@2026`. Akun `user` memakai role `auth_face=true` sehingga wajib
registrasi/verifikasi wajah.

## Menyalin untuk perusahaan baru

1. Salin `apps/visit_ui` (dan `apps/visit_api` bila perlu backend terpisah).
2. Ubah `apps/visit_ui/.env.local`:
   `VITE_BRAND_NAME`, `VITE_BRAND_IMAGE`, `VITE_BRAND_PRIMARY_COLOR`,
   `VITE_COMPANY_NAME`, `VITE_API_URL`.
3. Sesuaikan menu/permission di `packages/shared-types/src/menu.ts` (opsional).
4. Layout responsif ada di `apps/visit_ui/src/components/Layout.tsx` dan dapat
   diubah tanpa menyentuh halaman.

Landing page berada di `apps/visit_landing` (sejajar dengan `visit_ui`) dan
dapat di-deploy pada subdomain terpisah. Gunakan `VITE_APP_URL` untuk
menghubungkan tombol "Masuk Aplikasi" ke aplikasi operasional.

## Validasi

```powershell
pnpm check-types
pnpm build
pnpm --filter @visitapp/visit_ui lint
```
