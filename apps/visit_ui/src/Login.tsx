import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { request, setAccessToken } from "./lib/api";
import type { ILoginResponse } from "@visitapp/shared-types";

const brandName = import.meta.env.VITE_BRAND_NAME?.trim() || "Visit App";
const brandColor =
  import.meta.env.VITE_BRAND_PRIMARY_COLOR?.trim() || "#0f766e";

function BrandMark() {
  return (
    <span
      className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-black/10"
      style={{ backgroundColor: brandColor }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-7" fill="none">
        <path
          d="M7 16.5 13 22l12-13"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 3.5a12.5 12.5 0 1 0 12.5 12.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function Login() {
  const navigate = useNavigate();
  const { checkSession, clearSession } = useAuth();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = `${brandName} | Absensi dan Kunjungan`;
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setLoginMessage("");
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!username || !password) {
      setLoginMessage("Email/telepon dan kata sandi wajib diisi.");
      setLoading(false);
      return;
    }

    try {
      const { success, data, message } = await request<ILoginResponse>(
        "/api/auth/login",
        {
          method: "POST",
          auth: "none",
          body: JSON.stringify({ identifier: username, password }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!success || !data?.token) {
        setLoginMessage(message || "Email/telepon atau kata sandi salah.");
        return;
      }

      setAccessToken(data.token);
      const hasSession = await checkSession();
      if (!hasSession) {
        clearSession();
        setLoginMessage(
          "Login berhasil, tetapi sesi belum dapat diverifikasi. Silakan coba lagi.",
        );
        return;
      }

      navigate(
        data.auth_face && !data.face_verified ? "/verify-face" : "/dashboard",
        { replace: true },
      );
    } catch {
      setLoginMessage(
        "Tidak dapat menghubungi server. Periksa koneksi Anda lalu coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-slate-50 font-sans text-slate-900 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,0.95fr)]">
      <section
        className="relative isolate flex h-[76px] shrink-0 flex-col justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 px-5 py-3 text-white sm:h-[84px] sm:px-8 lg:h-dvh lg:min-h-0 lg:shrink lg:px-14 lg:py-6 xl:px-20"
        aria-label={`Tentang ${brandName}`}
      >
        <div
          className="pointer-events-none absolute -right-52 -top-32 -z-10 hidden size-[34rem] rounded-full border border-white/[0.07] lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-28 -top-8 -z-10 hidden size-[24rem] rounded-full border border-teal-200/[0.08] lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 -z-10 hidden h-64 w-64 translate-x-1/3 translate-y-1/3 rounded-full bg-teal-400/10 blur-3xl lg:block"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <BrandMark />
          <span className="max-w-[35vw] truncate text-lg font-semibold tracking-tight sm:max-w-[min(60vw,24rem)] sm:text-xl">
            {brandName}
          </span>
          <span className="ml-auto max-w-[88px] text-right text-[9px] leading-3 text-teal-200 sm:max-w-none sm:text-xs sm:leading-4 lg:hidden">
            ABSENSI & KUNJUNGAN
          </span>
        </div>

        <div className="hidden max-w-2xl lg:relative lg:my-auto lg:block lg:py-6">
          <p className="mb-5 flex items-center gap-3 font-mono text-xs font-medium tracking-[0.18em] text-teal-300">
            <span className="h-px w-7 bg-teal-300" />
            ABSENSI & KUNJUNGAN
          </p>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-4xl xl:text-5xl">
            Aktivitas lapangan,{" "}
            <span className="text-teal-300">lebih terarah.</span>
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-slate-300 sm:text-base lg:mt-4 lg:text-sm">
            Satu ruang kerja untuk mengelola kehadiran, mencatat kunjungan, dan
            membantu tim tetap terhubung di mana pun bertugas.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3 lg:mt-6 lg:grid-cols-1 lg:gap-2 [@media(max-height:680px)]:hidden">
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-400/10 text-teal-300">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3v3m8-3v3M4.5 9h15M6 5h12a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 6 5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m9 14 2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-sm font-medium text-white">
                  Absensi praktis
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Catat kehadiran dengan alur yang sederhana.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sky-400/10 text-sky-300">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M19 10.2c0 5-7 10.3-7 10.3S5 15.2 5 10.2a7 7 0 1 1 14 0Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="12"
                    cy="10"
                    r="2.2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-sm font-medium text-white">
                  Catatan kunjungan
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Simpan informasi kunjungan secara terstruktur.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-violet-400/10 text-violet-300">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 19.5h16M6.5 16V10m5.5 6V5m5.5 11v-4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-sm font-medium text-white">
                  Informasi terpusat
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Bantu tim memahami aktivitas kerja dengan lebih jelas.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative hidden text-xs text-slate-500 lg:block">
          Informasi kerja lapangan, dalam satu tempat.
        </p>
      </section>

      <section className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-white px-5 py-3 sm:px-8 lg:h-dvh lg:flex-none lg:px-12 lg:py-4 xl:px-20 [@media(max-height:600px)]:py-1">
        <div className="w-full max-w-[390px]">
          <div className="mb-6 [@media(max-height:600px)]:mb-3">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-teal-700">
              SELAMAT DATANG KEMBALI
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl [@media(max-height:600px)]:text-xl">
              Masuk ke akun Anda
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Gunakan akun kerja Anda untuk melanjutkan.
            </p>
          </div>

          <form
            className="space-y-4 [@media(max-height:600px)]:space-y-3"
            onSubmit={handleSubmit}
          >
            <div>
              <label
                className="mb-2 block text-sm font-medium text-slate-700 [@media(max-height:600px)]:mb-1"
                htmlFor="work-email"
              >
                Email atau nomor telepon
              </label>
              <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 px-3.5 transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 [@media(max-height:600px)]:h-10">
                <svg
                  viewBox="0 0 24 24"
                  className="size-[18px] shrink-0 text-slate-400"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6.5h16v11H4z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m4.5 7 7.5 6 7.5-6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <input
                  autoComplete="username"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  id="work-email"
                  name="username"
                  placeholder="nama@perusahaan.com"
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3 [@media(max-height:600px)]:mb-1">
                <label
                  className="text-sm font-medium text-slate-700"
                  htmlFor="password"
                >
                  Kata sandi
                </label>
                <a
                  className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  href="#bantuan-login"
                >
                  Lupa kata sandi?
                </a>
              </div>
              <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 px-3.5 transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 [@media(max-height:600px)]:h-10">
                <svg
                  viewBox="0 0 24 24"
                  className="size-[18px] shrink-0 text-slate-400"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="5"
                    y="10"
                    width="14"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  autoComplete="current-password"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  id="password"
                  name="password"
                  placeholder="Masukkan kata sandi"
                  required
                  type={passwordVisible ? "text" : "password"}
                />
                <button
                  aria-label={
                    passwordVisible
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="grid size-8 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  type="button"
                >
                  {passwordVisible ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-[18px]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 5.1 8.5 7s-.7 2.3-1.8 3.6M6.2 6.2C3.9 7.7 2.5 10.4 2.5 12c0 1.9 3.3 7 9.5 7 1.3 0 2.5-.3 3.5-.7"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-[18px]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-slate-600">
              <input
                className="size-4 rounded border-slate-300 accent-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                type="checkbox"
                name="remember"
              />
              Ingat saya di perangkat ini
            </label>

            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-70 [@media(max-height:600px)]:h-10"
              style={{ backgroundColor: brandColor }}
              type="submit"
              disabled={loading}
            >
              {loading ? "Memproses..." : "Masuk"}
              {!loading && (
                <svg
                  viewBox="0 0 24 24"
                  className="size-[18px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            {loginMessage && (
              <p
                className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900 [@media(max-height:600px)]:px-2 [@media(max-height:600px)]:py-1 [@media(max-height:600px)]:text-[10px] [@media(max-height:600px)]:leading-4"
                role="status"
              >
                {loginMessage}
              </p>
            )}
          </form>

          <div
            className="mt-5 flex items-start gap-2.5 text-xs leading-5 text-slate-500 [@media(max-height:600px)]:mt-3"
            id="bantuan-login"
          >
            <span className="grid size-5 shrink-0 place-items-center rounded-full border border-slate-200 font-mono text-[10px] text-slate-500">
              ?
            </span>
            <p>Butuh bantuan akses? Hubungi administrator aplikasi Anda.</p>
          </div>
          <p className="mt-5 text-[11px] leading-5 text-slate-400 [@media(max-height:600px)]:hidden">
            Dengan masuk, Anda menyetujui kebijakan penggunaan aplikasi.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
