import { ArrowUpRight, Blocks, Palette, SplitSquareHorizontal } from "lucide-react";
import { appUrl } from "../config/app";
import { ButtonLink, IconTile, Reveal, SectionHeading } from "./ui";

const cards = [
  {
    icon: <Blocks size={19} />,
    title: "Layout konsisten",
    text: "Navigasi, formulir, dan pola tabel yang sama sehingga pengguna baru tidak perlu belajar ulang.",
  },
  {
    icon: <Palette size={19} />,
    title: "Branding via environment",
    text: "Nama, inisial logo, dan warna utama diatur dari variabel environment tanpa menyentuh logika.",
  },
  {
    icon: <SplitSquareHorizontal size={19} />,
    title: "Deploy terpisah",
    text: "Landing page dan aplikasi berada di subdomain berbeda, terhubung ke API yang sama.",
  },
];

const snippet = [
  ['VITE_BRAND_NAME', '"Nama Aplikasi"'],
  ['VITE_BRAND_IMAGE', '"N"'],
  ['VITE_BRAND_PRIMARY_COLOR', '"#0f766e"'],
  ['VITE_APP_URL', '"https://app.domain-anda.com"'],
];

export default function Branding() {
  return (
    <section id="brand" className="border-y border-slate-200 bg-white/60 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <SectionHeading
              eyebrow="White-label"
              title="Satu basis kode, banyak identitas."
              description="Halaman ini dan aplikasi operasional berbagi bahasa visual yang sama: tipografi, formulir, dan komponen. Identitas tiap penyewa cukup diganti lewat konfigurasi."
            />

            <div className="mt-6 space-y-2.5">
              {cards.map((card) => (
                <div
                  key={card.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <IconTile className="size-10">{card.icon}</IconTile>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      {card.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">
                      {card.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <ButtonLink
              href={appUrl}
              variant="outline"
              size="sm"
              className="mt-5"
              icon={<ArrowUpRight size={14} />}
            >
              Lihat aplikasi
            </ButtonLink>
          </Reveal>

          <Reveal delay={120}>
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl shadow-slate-900/20">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
                <span className="size-2.5 rounded-full bg-rose-400/80" />
                <span className="size-2.5 rounded-full bg-amber-400/80" />
                <span className="size-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-[10px] font-medium text-slate-400">
                  .env.local
                </span>
              </div>
              <pre className="overflow-x-auto px-4 py-4 text-[11px] leading-6 text-slate-300">
                <code>
                  {snippet.map(([key, value]) => (
                    <span key={key} className="block">
                      <span className="text-teal-300">{key}</span>
                      <span className="text-slate-500">=</span>
                      <span className="text-amber-200">{value}</span>
                    </span>
                  ))}
                </code>
              </pre>
              <div className="border-t border-white/10 bg-white/5 px-4 py-3 text-[10px] leading-5 text-slate-400">
                Aplikasi dan landing page membaca variabel yang sama sehingga
                identitas tetap selaras di setiap subdomain.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
