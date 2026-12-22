import {
  BarChart3,
  CalendarCheck,
  Camera,
  Database,
  KeyRound,
  LayoutDashboard,
  MapPin,
  ScanFace,
  Sparkles,
} from "lucide-react";
import { ButtonLink, IconTile, Reveal, SectionHeading } from "./ui";

const features = [
  {
    icon: <ScanFace size={20} />,
    title: "Verifikasi wajah per role",
    text: "Role dengan auth_face wajib verifikasi wajah setelah login. Scan pertama mendaftarkan wajah, scan berikutnya memverifikasi identitas.",
    tag: "Keamanan",
  },
  {
    icon: <CalendarCheck size={20} />,
    title: "Absensi masuk & keluar",
    text: "Satu catatan per hari, dengan foto kamera dan koordinat GPS sebagai bukti kehadiran di lokasi tugas.",
    tag: "Absensi",
  },
  {
    icon: <MapPin size={20} />,
    title: "Daily Visit terstruktur",
    text: "Rencanakan kunjungan harian dengan wilayah dan petugas, lalu pantau status menunggu, diproses, selesai, atau batal.",
    tag: "Kunjungan",
  },
  {
    icon: <Camera size={20} />,
    title: "Bukti foto di setiap kunjungan",
    text: "Ambil hingga tiga foto langsung dari kamera perangkat, lengkap dengan titik lokasi saat kunjungan diselesaikan.",
    tag: "Dokumentasi",
  },
  {
    icon: <BarChart3 size={20} />,
    title: "Rekap visit siap ekspor",
    text: "Ringkasan per petugas dan tanggal, filter status, serta ekspor CSV untuk laporan mingguan atau bulanan.",
    tag: "Laporan",
  },
  {
    icon: <LayoutDashboard size={20} />,
    title: "Dashboard harian",
    text: "Absensi hari berjalan, visit terbaru, dan statistik bulan ini tampil dalam satu layar untuk setiap petugas.",
    tag: "Monitoring",
  },
  {
    icon: <Database size={20} />,
    title: "Manajemen data lengkap",
    text: "Kelola role, regional, cabang, partner, pay office, dan user beserta data kepegawaian dalam satu modul.",
    tag: "Master data",
  },
  {
    icon: <KeyRound size={20} />,
    title: "Role & permission matrix",
    text: "Atur akses lihat, tambah, ubah, dan hapus per menu, plus cakupan data dari semua hingga level pengguna.",
    tag: "Kontrol akses",
  },
];

export default function Features() {
  return (
    <section id="fitur" className="relative py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Kapabilitas inti"
            title={
              <>
                Semua kebutuhan operasional lapangan,
                <span className="text-[var(--brand-primary,#0f766e)]">
                  {" "}
                  dalam satu platform.
                </span>
              </>
            }
            description="Dari kehadiran hingga laporan kunjungan, setiap langkah punya bukti yang bisa diperiksa kembali. Tidak ada lagi rekap manual dari banyak berkas."
          />
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 4) * 70}>
              <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--brand-primary,#0f766e)]/30 hover:shadow-lg hover:shadow-slate-900/5">
                <div className="flex items-start justify-between gap-2">
                  <IconTile>{feature.icon}</IconTile>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {feature.text}
                </p>
                <span className="mt-auto pt-4 text-[10px] font-semibold text-[var(--brand-primary,#0f766e)] opacity-0 transition group-hover:opacity-100">
                  Tersedia di aplikasi
                </span>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--brand-primary,#0f766e)]/20 bg-gradient-to-r from-[var(--brand-primary,#0f766e)]/8 via-white to-white p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary,#0f766e)] text-white">
                <Sparkles size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Butuh alur yang disesuaikan?
                </p>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Menu, permission, dan cakupan data dapat disusun mengikuti
                  struktur organisasi Anda.
                </p>
              </div>
            </div>
            <ButtonLink href="#demo" variant="outline" size="sm">
              Diskusikan kebutuhan
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
