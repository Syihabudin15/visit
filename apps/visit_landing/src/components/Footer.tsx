import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";
import { appUrl, brand, contactEmail } from "../config/app";
import { BrandMark, ButtonLink } from "./ui";

const columns = [
  {
    title: "Produk",
    links: [
      { label: "Fitur", href: "#fitur" },
      { label: "Alur kerja", href: "#alur" },
      { label: "Verifikasi wajah", href: "#wajah" },
      { label: "Keamanan data", href: "#keamanan" },
    ],
  },
  {
    title: "Aplikasi",
    links: [
      { label: "Masuk aplikasi", href: appUrl },
      { label: "Minta demo", href: "#demo" },
      { label: "Teknologi", href: "#teknologi" },
      { label: "White-label", href: "#brand" },
    ],
  },
  {
    title: "Informasi",
    links: [
      { label: "FAQ", href: "#faq" },
      { label: "Kebijakan data", href: "#keamanan" },
      { label: "Pertanyaan", href: "#demo" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandMark size={38} />
              <div className="leading-tight">
                <p className="text-sm font-bold text-slate-900">{brand.name}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {brand.appName}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-500">
              Platform operasional lapangan: kehadiran yang terverifikasi,
              kunjungan yang terdokumentasi, dan laporan yang siap dievaluasi.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <ButtonLink
                href={appUrl}
                size="sm"
                icon={<ArrowUpRight size={14} />}
              >
                Buka Aplikasi
              </ButtonLink>
              {contactEmail && (
                <ButtonLink
                  href={`mailto:${contactEmail}`}
                  size="sm"
                  variant="outline"
                  icon={<Mail size={14} />}
                >
                  Email
                </ButtonLink>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-slate-600 transition hover:text-[var(--brand-primary,#0f766e)]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.name}. Absensi & kunjungan lapangan.
          </p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            Dibangun oleh tim produk digital yang sama dengan aplikasi internal
            lainnya.
          </p>
        </div>
      </div>
    </footer>
  );
}
