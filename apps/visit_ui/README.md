# Visit UI

Aplikasi web (Vite + React + Tailwind) untuk Absensi & Kunjungan. UI ini
dirancang untuk disalin ke perusahaan baru: layout, menu, dan branding dapat
berbeda lewat variabel environment tanpa mengubah kode.

## Fitur

- Login dengan sesi JWT.
- **Verifikasi wajah setelah login** jika role memiliki `auth_face=true`
  (`/verify-face`). Scan pertama mendaftarkan wajah, scan berikutnya memverifikasi.
- Dashboard: absensi hari ini, statistik visit, dan daftar visit terbaru.
- Absensi: scan wajah + foto + lokasi GPS (masuk/keluar).
- Daily Visit: rencana kunjungan harian, pencatatan kunjungan dengan kamera + GPS.
- Rekap Visit: filter tanggal/status/petugas, ringkasan, dan ekspor CSV.
- Manajemen data: role (permission matrix + `auth_face`), regional, branch,
  partner, pay office, dan user.

## Menjalankan

```powershell
Copy-Item apps\visit_ui\.env.example apps\visit_ui\.env.local
pnpm install
pnpm --filter @visitapp/visit_ui dev
```

`VITE_API_URL` harus mengarah ke origin API dan origin UI harus diizinkan oleh
konfigurasi CORS partner.

## Branding per perusahaan

Semua variabel berikut bersifat build-time (`VITE_*`) dan aman untuk publik:

| Variabel | Kegunaan |
| --- | --- |
| `VITE_BRAND_NAME` | Nama aplikasi pada sidebar/login |
| `VITE_BRAND_IMAGE` | Inisial/emoji logo |
| `VITE_BRAND_PRIMARY_COLOR` | Warna utama (`--brand-primary`) |
| `VITE_COMPANY_NAME` | Nama perusahaan |

Menu aplikasi didefinisikan di `packages/shared-types/src/menu.ts` sehingga UI
dan API memakai path/permission yang sama. Layout responsif (sidebar desktop +
drawer mobile) dapat diubah tanpa menyentuh logika halaman.

## Model wajah

Model `@vladmandic/face-api` disimpan di `public/models/face-api` dan dimuat
secara dinamis saat kamera dibuka. Wajah diproses di browser; server hanya
menerima vektor 128 dimensi untuk registrasi/verifikasi.


## Partner branding

Set these variables for each partner's UI build:

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_BRAND_NAME` | Company name in login and dashboard | `VisitApp` |
| `VITE_BRAND_MARK` | Short mark shown in the brand icon | `V` |
| `VITE_BRAND_PRIMARY_COLOR` | Six-digit hex accent color | `#5365d5` |
| `VITE_API_URL` | Shared API origin | `http://localhost:3000` |

Build and deploy the same app separately for each domain/subdomain, providing
the corresponding brand variables. Partner identity and data authorization
must be resolved by the API from the verified request origin and authenticated
user; client-side branding is not an authorization boundary.

## Dashboard API contract

Login and profile use the existing `/api/auth/login` and `/api/auth/me` routes.
The dashboard also expects these authenticated API routes, which are not
implemented in `visit_api` yet:

* `GET /api/dashboard/summary?month=YYYY-MM` returns
  `{ "summary": { "month": "YYYY-MM", "scope": "all|partner|payoffice|regional|branch|user", "attendance": { "presentDays": 0, "expectedDays": 0 }, "visits": { "total": 0, "completed": 0, "pending": 0 }, "dailyActivities": { "total": 0, "activeDays": 0 } } }`.
* `GET /api/attendance/today` returns
  `{ "attendance": { "faceRegistered": false, "state": "not_checked_in|checked_in|checked_out", "checkInAt": null, "checkOutAt": null } }`.
* `POST /api/attendance/face/register` accepts multipart field `image`.
* `POST /api/attendance/check-in` and `/api/attendance/check-out` accept
  multipart fields `image`, `latitude`, `longitude`, and `accuracy`.

The UI does not generate or store face vectors. It captures a camera image only
after consent, then sends it to the API for processing. The API must implement
biometric consent, secure template storage, matching/liveness policy, retention
and deletion, location validation, and role-based data filtering. Dashboard
scope must be derived and enforced server-side from the authenticated user's
role, never trusted from a client-supplied scope.
