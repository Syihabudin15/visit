import {
  CheckCircle2,
  ClipboardCheck,
  Fingerprint,
  LogIn,
  MapPin,
  ScanFace,
} from "lucide-react";
import { Reveal, SectionHeading } from "./ui";

const steps = [
  {
    icon: <LogIn size={20} />,
    title: "Masuk ke akun kerja",
    text: "Login dengan email atau nomor telepon. Sesi diamankan token dan hanya berlaku untuk perangkat yang sah.",
    detail: "JWT + sesi server",
  },
  {
    icon: <ScanFace size={20} />,
    title: "Registrasi / verifikasi wajah",
    text: "Jika role mewajibkan auth_face, wajah dipindai sebelum dashboard. Scan pertama menyimpan vektor, berikutnya mencocokkan.",
    detail: "Wajah 128 dimensi",
  },
  {
    icon: <MapPin size={20} />,
    title: "Absen & jalankan visit",
    text: "Absen masuk, tambah rencana kunjungan, lalu catat kunjungan dengan foto kamera dan titik GPS.",
    detail: "Foto + koordinat",
  },
  {
    icon: <ClipboardCheck size={20} />,
    title: "Rekap & evaluasi",
    text: "Tutup hari dengan absen keluar. Dashboard dan rekap visit menyajikan ringkasan yang siap diekspor.",
    detail: "Ringkasan + CSV",
  },
];

const timeline = [
  ["07:58", "Absen masuk", "Wajah & GPS terverifikasi"],
  ["09:12", "Kunjungan pertama", "2 foto + catatan"],
  ["13:40", "Kunjungan kedua", "Lokasi tersimpan"],
  ["17:04", "Absen keluar", "Rekap otomatis"],
];

export default function Workflow() {
  return (
    <section id="alur" className="border-y border-slate-200 bg-white/60 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Alur kerja"
            title="Empat langkah dari kehadiran sampai laporan."
            description="Alur yang sama untuk semua petugas, dengan aturan yang bisa berbeda per role dan cabang."
          />
        </Reveal>

        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent lg:block"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 90}>
                <div className="relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl border border-[var(--brand-primary,#0f766e)]/20 bg-white text-[var(--brand-primary,#0f766e)] shadow-sm">
                      {step.icon}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      Langkah {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {step.text}
                  </p>
                  <p className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[10px] font-semibold text-slate-500">
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={140}>
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
              <Fingerprint size={15} className="text-[var(--brand-primary,#0f766e)]" />
              <p className="text-xs font-bold text-slate-800">
                Contoh siklus harian seorang petugas
              </p>
            </div>
            <div className="grid divide-y divide-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {timeline.map(([time, label, note]) => (
                <div key={time} className="px-4 py-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--brand-primary,#0f766e)]">
                    {time} WIB
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
