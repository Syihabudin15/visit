import { ArrowRight, LayoutDashboard } from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Workflow from "./components/Workflow";
import FaceAuth from "./components/FaceAuth";
import Permissions from "./components/Permissions";
import Technology from "./components/Technology";
import Branding from "./components/Branding";
import DemoForm from "./components/DemoForm";
import Faq from "./components/Faq";
import { ButtonLink, Reveal } from "./components/ui";
import { appUrl, brand } from "./config/app";

export default function App() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Workflow />
        <FaceAuth />
        <Permissions />
        <Technology />
        <Branding />
        <DemoForm />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <a
        href={appUrl}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-[var(--brand-primary,#0f766e)] px-4 py-3 text-xs font-bold text-white shadow-xl shadow-[var(--brand-primary,#0f766e)]/30 transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary,#0f766e)] sm:hidden"
      >
        <LayoutDashboard size={15} />
        Buka Aplikasi
      </a>
    </div>
  );
}

function FinalCta() {
  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--brand-primary,#0f766e)] via-teal-800 to-slate-900 px-6 py-10 text-white shadow-2xl shadow-teal-900/20 sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -top-8 size-48 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/5 blur-3xl"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-200">
                  {brand.appName}
                </p>
                <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                  Siap membawa absensi dan kunjungan ke satu alur yang
                  terverifikasi?
                </h2>
                <p className="mt-3 text-sm leading-7 text-teal-100/80">
                  Mulai dari satu cabang, lalu perluas ke seluruh wilayah kerja.
                  Landing page ini terpisah dari aplikasi sehingga dapat
                  di-deploy pada subdomain masing-masing.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <ButtonLink
                  href={appUrl}
                  variant="secondary"
                  size="lg"
                  icon={<ArrowRight size={17} />}
                  className="bg-white text-slate-900 hover:bg-slate-100"
                >
                  Buka Aplikasi
                </ButtonLink>
                <ButtonLink
                  href="#demo"
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/5 text-white hover:border-white/50 hover:bg-white/10"
                >
                  Minta Demo
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
