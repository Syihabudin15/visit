import {
  Database,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  ScanFace,
  Server,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from "lucide-react";
import { Badge, IconTile, Reveal, SectionHeading } from "./ui";

const stacks = [
  {
    icon: <Smartphone size={19} />,
    title: "Antarmuka",
    text: "SPA ringan yang responsif di ponsel petugas maupun desktop admin.",
    items: ["React 19", "Vite", "Tailwind CSS 4", "face-api.js"],
  },
  {
    icon: <Server size={19} />,
    title: "Layanan",
    text: "API terstruktur dengan validasi, sesi, dan pemisahan modul yang jelas.",
    items: ["Node.js", "Express 5", "JWT", "bcrypt", "Redis"],
  },
  {
    icon: <Database size={19} />,
    title: "Data & operasi",
    text: "Skema relasional dengan migrasi yang dapat direproduksi.",
    items: ["MySQL", "Prisma 7", "Migrasi bercerita", "CORS partner"],
  },
];

const security = [
  {
    icon: <KeyRound size={17} />,
    title: "Token & sesi",
    text: "JWT berumur pendek, sesi tersimpan di server, dan logout langsung mencabut akses.",
  },
  {
    icon: <LockKeyhole size={17} />,
    title: "Kata sandi",
    text: "Disimpan sebagai hash bcrypt. Tidak ada kata sandi mentah di database.",
  },
  {
    icon: <ScanFace size={17} />,
    title: "Data wajah",
    text: "Hanya vektor numerik 128 dimensi. Pemrosesan wajah terjadi di browser.",
  },
  {
    icon: <UserCheck size={17} />,
    title: "Cakupan data",
    text: "Setiap kueri difilter berdasarkan role dan wilayah kerja pengguna.",
  },
  {
    icon: <ShieldCheck size={17} />,
    title: "Origin partner",
    text: "CORS hanya mengizinkan origin yang terdaftar sebagai partner aktif.",
  },
];

export default function Technology() {
  return (
    <>
      <section
        id="teknologi"
        className="border-y border-slate-200 bg-white/60 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Teknologi"
              title="Dibangun dengan fondasi yang mudah dirawat dan diperluas."
              description="Pilihan teknologi yang umum, terdokumentasi, dan siap dilanjutkan oleh tim internal mana pun."
            />
          </Reveal>

          <div className="mt-10 grid gap-3 lg:grid-cols-3">
            {stacks.map((stack, index) => (
              <Reveal key={stack.title} delay={index * 80}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <IconTile>{stack.icon}</IconTile>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">
                    {stack.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {stack.text}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {stack.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="keamanan" className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <Reveal>
              <SectionHeading
                eyebrow="Keamanan & privasi"
                title="Bukti yang kuat, akses yang ketat."
                description="Data kehadiran dan kunjungan bersifat sensitif. Karena itu setiap lapisan — dari login hingga kueri — punya batas yang jelas."
              />
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {security.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                      {item.icon}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120}>
              <StoredDataCard />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}


function StoredDataCard() {
  const rows = [
    {
      icon: <Fingerprint size={16} />,
      title: "Vektor wajah",
      text: "128 angka per pengguna",
    },
    {
      icon: <ShieldCheck size={16} />,
      title: "Absensi",
      text: "Waktu, koordinat, dan foto bukti",
    },
    {
      icon: <Database size={16} />,
      title: "Kunjungan",
      text: "Status, catatan, hingga 3 foto",
    },
    {
      icon: <KeyRound size={16} />,
      title: "Sesi",
      text: "Token, peran, dan cakupan data",
    },
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-teal-900 p-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-4 size-24 rounded-full border border-white/10"
        />
        <Badge tone="dark">
          <ShieldCheck size={12} /> Data minimal
        </Badge>
        <p className="mt-3 text-base font-bold">Yang disimpan aplikasi</p>
        <p className="mt-1 text-xs leading-6 text-teal-100/80">
          Hanya informasi yang dibutuhkan untuk membuktikan kehadiran dan
          kunjungan.
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {rows.map((row) => (
          <div key={row.title} className="flex items-center gap-3 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
              {row.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800">{row.title}</p>
              <p className="text-[11px] text-slate-500">{row.text}</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700">
              tersimpan
            </span>
          </div>
        ))}
      </div>

      <p className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-[10px] leading-5 text-slate-500">
        Foto bukti disimpan terpisah dari data akun dan dapat dipindahkan ke
        object storage tanpa mengubah alur aplikasi.
      </p>
    </div>
  );
}

