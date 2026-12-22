# Visit Landing

Landing page publik untuk produk **Absensi & Kunjungan**. Aplikasi ini
terpisah dari `visit_ui` dan dapat di-deploy pada subdomain yang berbeda,
namun memakai bahasa visual (tipografi, formulir, warna) yang sama.

## Menjalankan

```powershell
Copy-Item apps\visit_landing\.env.example apps\visit_landing\.env.local
pnpm install
pnpm --filter @visitapp/landing dev
```

## Konfigurasi

| Variabel | Kegunaan |
| --- | --- |
| `VITE_APP_URL` | URL aplikasi (tombol "Masuk Aplikasi") |
| `VITE_BRAND_NAME` | Nama aplikasi pada navbar dan footer |
| `VITE_BRAND_IMAGE` | Inisial/emoji logo |
| `VITE_BRAND_PRIMARY_COLOR` | Warna utama (`--brand-primary`) |
| `VITE_CONTACT_EMAIL` | Email kontak (opsional; mengaktifkan tautan mailto) |

Branding dibaca dari environment sehingga penyewa baru cukup mengganti nilai
tersebut tanpa menyentuh kode.

## Struktur halaman

- Hero dengan mockup dashboard, absensi wajah, dan kunjungan.
- Sorotan fitur, alur kerja empat langkah, dan spotlight verifikasi wajah.
- Matriks permission dan cakupan data.
- Teknologi, keamanan, serta penjelasan white-label/subdomain.
- Formulir permintaan demo dengan validasi dan status sukses.
- FAQ dan ajakan terakhir.

## Catatan

Formulir demo bersifat contoh (validasi di sisi klien). Saat di-deploy,
hubungkan `handleSubmit` pada `src/components/DemoForm.tsx` ke endpoint atau
CRM yang digunakan.
