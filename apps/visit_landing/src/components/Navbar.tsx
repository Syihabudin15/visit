import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { appUrl, brand } from "../config/app";
import { BrandMark, ButtonLink, cn } from "./ui";

const links = [
  { href: "#fitur", label: "Fitur" },
  { href: "#alur", label: "Alur Kerja" },
  { href: "#keamanan", label: "Keamanan" },
  { href: "#teknologi", label: "Teknologi" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors",
        scrolled
          ? "border-b border-slate-200/80 bg-white/85 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8"
      >
        <a href="#beranda" className="flex items-center gap-2.5">
          <BrandMark size={36} />
          <span className="leading-tight">
            <span className="block text-sm font-bold text-slate-900">
              {brand.name}
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {brand.appName}
            </span>
          </span>
        </a>

        <div className="ml-6 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <ButtonLink
            href="#demo"
            size="sm"
            variant="outline"
            className="hidden md:inline-flex"
          >
            Minta Demo
          </ButtonLink>
          <ButtonLink
            href={appUrl}
            size="sm"
            icon={<ArrowUpRight size={15} />}
            className="hidden sm:inline-flex"
          >
            Masuk Aplikasi
          </ButtonLink>
          <button
            type="button"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {open && (
        <div
          id="menu-mobile"
          className="border-t border-slate-200 bg-white/95 px-4 pb-4 pt-2 backdrop-blur-xl lg:hidden"
        >
          <div className="space-y-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <ButtonLink
              href="#demo"
              size="sm"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Minta Demo
            </ButtonLink>
            <ButtonLink
              href={appUrl}
              size="sm"
              icon={<ArrowUpRight size={15} />}
              onClick={() => setOpen(false)}
            >
              Masuk
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
