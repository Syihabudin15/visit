import {
  Check,
  CheckCircle2,
  Fingerprint,
  Loader2,
  ScanFace,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge, Reveal, SectionHeading } from "./ui";

const points = [
  {
    title: "Scan pertama = registrasi",
    text: "Vektor wajah 128 dimensi disimpan sekali per pengguna, bukan foto wajah mentah.",
  },
  {
    title: "Scan berikutnya = verifikasi",
    text: "Kecocokan diukur dengan ambang jarak 0.5. Wajah berbeda ditolak dan diminta mengulang.",
  },
  {
    title: "Token diperbarui setelah lolos",
    text: "Dashboard baru terbuka ketika sesi bertanda faceVerified diterbitkan ulang.",
  },
];

export default function FaceAuth() {
  return (
    <section
      id="wajah"
      className="relative overflow-hidden bg-slate-950 py-16 text-white sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-[26rem] rounded-full bg-teal-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 size-[24rem] rounded-full bg-sky-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="Verifikasi wajah"
              title="Satu wajah, satu identitas — sebelum dashboard terbuka."
              description="Role dapat diwajibkan memverifikasi wajah setiap kali login. Skemanya sederhana dan dapat diaudit: daftar sekali, verifikasi berikutnya."
            />

            <div className="mt-7 space-y-3">
              {points.map((point) => (
                <div
                  key={point.title}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-teal-400/15 text-teal-300">
                    <Check size={14} />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">{point.title}</p>
                    <p className="mt-1 text-xs leading-6 text-slate-300">
                      {point.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-slate-400">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-400" />
              Pemrosesan wajah dilakukan di browser. Server hanya menerima vektor
              numerik untuk registrasi dan pencocokan.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <FaceScannerMock />
          </Reveal>
        </div>
      </div>
    </section>
  );
}


function FaceScannerMock() {
  return (
    <div className="relative mx-auto max-w-sm">
      <div className="absolute inset-x-6 -bottom-4 h-24 rounded-full bg-teal-500/20 blur-2xl" />
      <div className="relative rounded-[2rem] border border-white/10 bg-slate-900/80 p-4 shadow-2xl shadow-black/40 backdrop-blur">
        <div className="flex items-center justify-between">
          <Badge tone="dark">
            <Fingerprint size={12} /> Registrasi wajah
          </Badge>
          <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Live
          </span>
        </div>

        <div className="relative mt-4 aspect-[4/4.6] overflow-hidden rounded-[1.75rem] bg-slate-950">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(45,212,191,0.22),transparent_62%)]" />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="relative h-[70%] w-[66%]">
              <span className="pulse-ring absolute inset-0 rounded-[50%] border border-emerald-400/40" />
              <div className="absolute inset-0 rounded-[50%] border-2 border-emerald-400">
                <div className="face-scan-line absolute -left-0.5 -right-0.5 h-0.5 bg-emerald-300 shadow-[0_0_18px_4px_rgba(110,231,183,0.55)]" />
              </div>
            </div>
          </div>

          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 text-[9px] font-medium text-white backdrop-blur">
            <ScanFace size={11} className="text-teal-300" />
            Posisikan wajah di bingkai
          </div>
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1.5 text-[10px] font-medium text-white backdrop-blur">
            <CheckCircle2 size={12} className="text-emerald-300" />
            Wajah stabil terdeteksi
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {[
            { label: "Deteksi wajah", done: true },
            { label: "Ekstraksi vektor", done: true },
            { label: "Pencocokan identitas", done: false },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2"
            >
              <span className="text-[10px] text-slate-300">{item.label}</span>
              {item.done ? (
                <CheckCircle2 size={13} className="text-emerald-400" />
              ) : (
                <Loader2 size={13} className="animate-spin text-teal-300" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-[9px] text-slate-400">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={11} className="text-emerald-400" />
            auth_face = true
          </span>
          <span className="flex items-center gap-1">
            <X size={11} className="text-rose-400" />
            Tanpa wajah, dashboard tertutup
          </span>
        </div>
      </div>
    </div>
  );
}

