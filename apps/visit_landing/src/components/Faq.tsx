import { Plus } from "lucide-react";
import { ButtonLink, Reveal, SectionHeading } from "./ui";
import { appUrl } from "../config/app";

const faqs = [
  {
    question: "Apakah semua pengguna wajib memakai verifikasi wajah?",
    answer:
      "Tidak. Verifikasi wajah diaktifkan per role melalui pengaturan auth_face. Role yang tidak mengaktifkannya tetap bisa login dan menggunakan aplikasi seperti biasa.",
  },
  {
    question: "Bagaimana jika petugas belum pernah mendaftarkan wajah?",
    answer:
      "Scan pertama otomatis menjadi proses registrasi: vektor wajah disimpan untuk pengguna tersebut. Scan berikutnya berfungsi sebagai verifikasi sebelum dashboard terbuka.",
  },
  {
    question: "Apakah foto wajah disimpan di server?",
    answer:
      "Tidak. Pemrosesan wajah terjadi di browser dan server hanya menerima vektor numerik 128 dimensi untuk pencocokan. Foto yang disimpan adalah foto bukti absensi atau kunjungan yang diambil petugas.",
  },
  {
    question: "Kapan absen masuk dan keluar bisa dilakukan?",
    answer:
      "Absen masuk dapat dilakukan sekali per hari kapan saja. Absen keluar tersedia setelah absen masuk tercatat, sehingga urutan kehadiran tetap konsisten.",
  },
  {
    question: "Apakah atasan bisa menugaskan kunjungan ke petugas lain?",
    answer:
      "Bisa. Role dengan cakupan data partner, pay office, regional, branch, atau semua data dapat memilih petugas saat menambahkan daily visit. Petugas dengan cakupan user hanya dapat membuat untuk dirinya sendiri.",
  },
  {
    question: "Bagaimana cara mendapatkan rekap kunjungan?",
    answer:
      "Halaman Rekap Visit menyajikan ringkasan per petugas dan tanggal. Gunakan filter rentang tanggal, status, dan petugas, lalu unduh hasilnya sebagai CSV.",
  },
  {
    question: "Apakah aplikasi bisa dipakai untuk beberapa perusahaan?",
    answer:
      "Ya. Aplikasi dan landing page menggunakan variabel environment untuk nama, logo, dan warna. Setiap penyewa dapat memiliki subdomain sendiri dengan data yang terpisah.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="border-t border-slate-200 bg-white/60 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <Reveal className="lg:sticky lg:top-24">
            <SectionHeading
              eyebrow="FAQ"
              title="Pertanyaan yang sering diajukan."
              description="Belum menemukan jawabannya? Sampaikan kebutuhan Anda melalui formulir demo."
            />
            <ButtonLink href="#demo" variant="outline" size="sm" className="mt-5">
              Ajukan pertanyaan
            </ButtonLink>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold text-slate-800">
                Ingin mencoba langsung?
              </p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                Gunakan akun uji yang disediakan administrator untuk melihat alur
                lengkap.
              </p>
              <ButtonLink href={appUrl} size="sm" className="mt-3">
                Masuk aplikasi
              </ButtonLink>
            </div>
          </Reveal>

          <div className="space-y-2.5">
            {faqs.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 50}>
                <details className="group rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm open:shadow-md">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 py-1.5">
                    <span className="text-sm font-semibold text-slate-800">
                      {faq.question}
                    </span>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition group-open:bg-[var(--brand-primary,#0f766e)]/10 group-open:text-[var(--brand-primary,#0f766e)]">
                      <Plus size={15} className="faq-icon transition-transform" />
                    </span>
                  </summary>
                  <p className="pb-2 pr-9 text-xs leading-6 text-slate-500">
                    {faq.answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
