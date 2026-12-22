import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  MapPin,
  ScanFace,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { appUrl } from "../config/app";
import { Badge, ButtonLink, Reveal } from "./ui";

const trustPoints = [
  "Registrasi wajah cukup sekali",
  "GPS dan foto di setiap aktivitas",
  "Rekap otomatis siap ekspor",
];

const miniStats = [
  { value: "128D", label: "vektor wajah" },
  { value: "6", label: "level cakupan data" },
  { value: "CSV", label: "rekap visit" },
];

const strip = [
  {
    icon: <ScanFace size={18} />,
    title: "Absensi berwajah",
    text: "Masuk dan keluar dengan wajah, foto, dan titik lokasi.",
  },
  {
    icon: <MapPin size={18} />,
    title: "Kunjungan terdokumentasi",
    text: "Daily visit dengan status, catatan, kamera, dan GPS.",
  },
  {
    icon: <BarChart3 size={18} />,
    title: "Rekap siap evaluasi",
    text: "Ringkasan per petugas dan tanggal, plus ekspor CSV.",
  },
  {
    icon: <ShieldCheck size={18} />,
    title: "Akses berjenjang",
    text: "Role, permission menu, dan cakupan data per cabang.",
  },
];

export default function Hero() {
  return (
    <section id="beranda" className="relative overflow-hidden pb-14 pt-8 sm:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] grid-pattern opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 -z-10 size-[28rem] rounded-full bg-teal-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-40 -z-10 size-[22rem] rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
          <Reveal>
            <Badge tone="brand">
              <Sparkles size={13} />
              Absensi & kunjungan lapangan
            </Badge>

            <h1 className="mt-5 text-[2rem] font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
              Kehadiran dan kunjungan{" "}
              <span className="relative whitespace-nowrap text-[var(--brand-primary,#0f766e)]">
                terverifikasi
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-3 w-full text-[var(--brand-primary,#0f766e)]/30"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8c60-6 130-7 296-4"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </span>
              ,<br className="hidden sm:block" /> dalam satu alur kerja.
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Catat absensi dan kunjungan lapangan dengan wajah, foto, dan lokasi
              yang saling menguatkan. Pantau aktivitas harian, kelola tim per
              cabang, lalu tutup hari dengan rekap yang rapi — tanpa spreadsheet
              terpisah.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <ButtonLink href={appUrl} size="lg" icon={<ArrowRight size={17} />}>
                Buka Aplikasi
              </ButtonLink>
              <ButtonLink href="#demo" size="lg" variant="outline">
                Minta Demo
              </ButtonLink>
            </div>

            <ul className="mt-7 grid gap-2.5 sm:grid-cols-3">
              {trustPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2 text-xs leading-5 text-slate-600"
                >
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  {point}
                </li>
              ))}
            </ul>

            <dl className="mt-8 grid max-w-md grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white/70 py-3 backdrop-blur">
              {miniStats.map((stat) => (
                <div key={stat.label} className="px-3 text-center">
                  <dt className="text-[10px] uppercase tracking-wide text-slate-500">
                    {stat.label}
                  </dt>
                  <dd className="text-lg font-bold text-slate-900">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={120} className="relative">
            <HeroMockup />
          </Reveal>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {strip.map((item, index) => (
            <Reveal key={item.title} delay={index * 80}>
              <div className="flex h-full items-start gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]">
                  {item.icon}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}


function HeroMockup() {
  return (
    <div className="relative mx-auto max-w-[520px]">
      <div
        aria-hidden="true"
        className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-teal-200/50 via-white to-sky-200/40 blur-2xl"
      />

      <div className="rounded-[1.9rem] border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="size-2.5 rounded-full bg-rose-400" />
          <span className="size-2.5 rounded-full bg-amber-400" />
          <span className="size-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 flex-1 rounded-md bg-slate-100 px-3 py-1 text-[10px] text-slate-500">
            dashboard
          </span>
          <span className="grid size-6 place-items-center rounded-full bg-[var(--brand-primary,#0f766e)]/10 text-[9px] font-bold text-[var(--brand-primary,#0f766e)]">
            A
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50 p-3 sm:p-4">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-teal-900 p-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] text-teal-200">Absensi hari ini</p>
                <p className="mt-1 truncate text-sm font-bold">
                  Petugas Lapangan
                </p>
                <p className="truncate text-[10px] text-teal-100/70">
                  Cabang · Regional
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10">
                <ScanFace size={17} />
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-white/10 px-2.5 py-2">
                <p className="text-[9px] text-teal-100/80">Masuk</p>
                <p className="mt-0.5 text-xs font-bold">07:58 WIB</p>
              </div>
              <div className="rounded-lg bg-white/10 px-2.5 py-2">
                <p className="text-[9px] text-teal-100/80">Keluar</p>
                <p className="mt-0.5 text-xs font-bold">17:04 WIB</p>
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.1fr]">
            <div className="relative aspect-[4/4.6] overflow-hidden rounded-2xl bg-slate-950">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(45,212,191,0.22),transparent_60%)]" />
              <div className="pointer-events-none absolute inset-0 grid place-items-center">
                <div className="relative h-[68%] w-[64%] rounded-[50%] border-2 border-emerald-400/80">
                  <div className="face-scan-line absolute -left-0.5 -right-0.5 h-0.5 bg-emerald-300 shadow-[0_0_14px_3px_rgba(110,231,183,0.55)]" />
                </div>
              </div>
              <span className="absolute left-2.5 top-2.5 rounded-full bg-rose-500/90 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white">
                Live
              </span>
              <span className="absolute inset-x-2 bottom-2.5 flex items-center justify-center gap-1 rounded-full bg-black/55 px-2 py-1 text-center text-[9px] font-medium text-white backdrop-blur">
                <CheckCircle2 size={11} className="text-emerald-300" />
                Wajah stabil terdeteksi
              </span>
            </div>

            <div className="space-y-2">
              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold text-slate-800">
                    Visit terbaru
                  </p>
                  <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                    3 selesai
                  </span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {[
                    ["Kunjungan nasabah", "Selesai", true],
                    ["Verifikasi alamat", "Selesai", true],
                    ["Penagihan wilayah", "Menunggu", false],
                  ].map(([title, status, done]) => (
                    <div
                      key={String(title)}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2 py-1.5"
                    >
                      <span className="truncate text-[9px] text-slate-600">
                        {title}
                      </span>
                      <span
                        className={
                          done
                            ? "shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-700"
                            : "shrink-0 rounded-full bg-amber-50 px-1.5 py-0.5 text-[8px] font-semibold text-amber-700"
                        }
                      >
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold text-slate-800">
                    Rekap hari ini
                  </p>
                  <span className="flex items-center gap-0.5 text-[8px] font-bold text-emerald-600">
                    <TrendingUp size={9} /> 18%
                  </span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {[
                    ["Selesai", "78%", "bg-emerald-400"],
                    ["Menunggu", "34%", "bg-amber-400"],
                  ].map(([label, width, color]) => (
                    <div key={label}>
                      <p className="text-[8px] text-slate-500">{label}</p>
                      <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="float-slow absolute -left-3 bottom-14 hidden w-40 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 sm:block">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
            <ShieldCheck size={15} />
          </span>
          <div>
            <p className="text-[9px] text-slate-500">Wajah terverifikasi</p>
            <p className="text-[11px] font-bold text-slate-800">
              auth_face aktif
            </p>
          </div>
        </div>
      </div>

      <div className="float-slower absolute -right-3 top-24 hidden w-36 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 sm:block">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-sky-50 text-sky-600">
            <MapPin size={15} />
          </span>
          <div>
            <p className="text-[9px] text-slate-500">GPS aktif</p>
            <p className="text-[11px] font-bold text-slate-800">±5 m</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 right-6 hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 shadow-lg sm:flex">
        <Camera size={12} className="text-[var(--brand-primary,#0f766e)]" />
        Foto bukti tersimpan
      </div>
    </div>
  );
}

