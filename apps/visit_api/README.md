# Visit API

Backend Express + Prisma untuk aplikasi Absensi & Kunjungan (visit).

## Fitur

- Autentikasi JWT (login email/telepon) dengan sesi cache Redis.
- **Verifikasi wajah** (`auth_face` pada role):
  - `GET /api/auth/face` → status wajah pengguna.
  - `POST /api/auth/face` → scan pertama = registrasi wajah, scan berikutnya = verifikasi.
  - Token ditandatangani ulang dengan `faceVerified=true` setelah verifikasi berhasil.
- Absensi (`/api/attendance`): absen masuk/keluar dengan verifikasi wajah + foto + GPS.
- Daily visit (`/api/visits`): rencana kunjungan, pencatatan kunjungan (foto + GPS), rekap.
- Dashboard (`/api/dashboard`): absensi hari ini, visit terbaru, dan statistik.
- Master data (`/api/master`): role (dengan permission matrix), regional, branch,
  partner, pay office, dan user.

## Konfigurasi

Salin `.env.example` menjadi `.env` lalu sesuaikan:

- `APP_JWT_SECRET` minimal 32 karakter.
- Koneksi MySQL (`DATABASE_*`) dan `DATABASE_URL` untuk migrasi.
- `REDIS_URL` opsional; API tetap berjalan tanpa Redis.
- `UPLOAD_DIR` folder penyimpanan foto (default `uploads`), disajikan pada `/uploads`.
- `ALLOW_LOCALHOST_ORIGINS=true` untuk pengembangan lokal.
- `ALLOW_TEST_SEED=true` hanya untuk environment non-production.

## Menjalankan

```powershell
pnpm --filter @visitapp/api exec prisma migrate deploy --config prisma7.config.ts
pnpm --filter @visitapp/api seed
pnpm --filter @visitapp/api dev
```

## Akun seed testing

Password: `Syrel@2026`

- `admin@visitapp.online` — role Administrator (`data=all`, `auth_face=false`).
- `user@visitapp.online` — role Pengguna (`data=user`, `auth_face=true`) sehingga
  wajib registrasi/verifikasi wajah setelah login.

## Penyimpanan foto

Foto absensi dan visit disimpan sebagai JPEG di `UPLOAD_DIR`. Untuk deployment
multi-server, ganti implementasi `src/libs/upload.ts` dengan object storage tanpa
mengubah kontrak route.

`origin` column of an active row in `partners`. Store only the origin, without a
path or trailing slash. Requests without an `Origin` header are allowed for
non-browser clients. Database origin lookup results are cached in Redis for
60 seconds.
