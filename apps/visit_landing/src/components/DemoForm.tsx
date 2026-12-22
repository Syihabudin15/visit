import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock3,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { contactEmail } from "../config/app";
import {
  Badge,
  Button,
  ButtonLink,
  Field,
  Input,
  SectionHeading,
  Select,
  Textarea,
} from "./ui";

const sizes = ["1–10 petugas", "11–50 petugas", "51–200 petugas", "200+ petugas"];

const benefits = [
  "Evaluasi alur absensi dan kunjungan saat ini",
  "Penyesuaian role, permission, dan cakupan data",
  "Rencana implementasi bertahap per cabang",
];

const initialValues = {
  nama: "",
  instansi: "",
  email: "",
  telepon: "",
  jumlah: "",
  pesan: "",
};

type Values = typeof initialValues;

export default function DemoForm() {
  const [values, setValues] = useState<Values>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const setValue = (key: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof Values, string>> = {};
    if (values.nama.trim().length < 2) {
      next.nama = "Nama minimal 2 karakter.";
    }
    if (values.instansi.trim().length < 2) {
      next.instansi = "Nama instansi wajib diisi.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Format email belum benar.";
    }
    const digits = values.telepon.replace(/\D/g, "");
    if (values.telepon.trim() && (digits.length < 8 || digits.length > 15)) {
      next.telepon = "Nomor telepon 8–15 digit.";
    }
    setErrors(next);
    if (!consent) {
      setConsentError("Centang persetujuan sebelum mengirim.");
    } else {
      setConsentError("");
    }
    return Object.keys(next).length === 0 && consent;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    setSending(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setSending(false);
    setSent(true);
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setConsent(false);
    setConsentError("");
    setSent(false);
  };

  const mailto = contactEmail
    ? `mailto:${contactEmail}?subject=${encodeURIComponent(
        `Permintaan demo — ${values.instansi}`,
      )}&body=${encodeURIComponent(
        `Nama: ${values.nama}\nInstansi: ${values.instansi}\nEmail: ${values.email}\nTelepon: ${values.telepon}\nJumlah petugas: ${values.jumlah}\n\n${values.pesan}`,
      )}`
    : "";

  return (
    <section id="demo" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-teal-900 p-6 text-white sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border border-white/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-teal-400/10 blur-2xl"
              />
              <Badge tone="dark">
                <Sparkles size={12} /> Minta demo
              </Badge>
              <SectionHeading
                tone="dark"
                eyebrow="Mulai dari kebutuhan Anda"
                title="Lihat alurnya dengan data contoh."
                description="Isi formulir singkat ini. Kami akan menyiapkan sesi demo yang relevan dengan struktur tim dan wilayah kerja Anda."
              />

              <ul className="mt-6 space-y-2.5">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2 text-xs leading-6 text-slate-200"
                  >
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-emerald-400"
                    />
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="mt-7 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-teal-200">
                    <Clock3 size={12} /> Respons
                  </p>
                  <p className="mt-1 text-xs text-slate-200">1×24 jam kerja</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-teal-200">
                    <ShieldCheck size={12} /> Privasi
                  </p>
                  <p className="mt-1 text-xs text-slate-200">
                    Hanya untuk tindak lanjut
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {sent ? (
                <SuccessPanel
                  name={values.nama}
                  instansi={values.instansi}
                  mailto={mailto}
                  onReset={reset}
                />
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nama lengkap" required error={errors.nama}>
                      <Input
                        value={values.nama}
                        onChange={(event) => setValue("nama", event.target.value)}
                        placeholder="Nama Anda"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.nama)}
                      />
                    </Field>
                    <Field
                      label="Instansi / unit kerja"
                      required
                      error={errors.instansi}
                    >
                      <Input
                        value={values.instansi}
                        onChange={(event) =>
                          setValue("instansi", event.target.value)
                        }
                        placeholder="Nama instansi"
                        autoComplete="organization"
                        aria-invalid={Boolean(errors.instansi)}
                      />
                    </Field>
                    <Field label="Email" required error={errors.email}>
                      <Input
                        type="email"
                        value={values.email}
                        onChange={(event) =>
                          setValue("email", event.target.value)
                        }
                        placeholder="nama@instansi.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                      />
                    </Field>
                    <Field
                      label="Telepon / WhatsApp"
                      error={errors.telepon}
                      hint="Opsional"
                    >
                      <Input
                        value={values.telepon}
                        onChange={(event) =>
                          setValue("telepon", event.target.value)
                        }
                        placeholder="08xx xxxx xxxx"
                        autoComplete="tel"
                        inputMode="tel"
                        aria-invalid={Boolean(errors.telepon)}
                      />
                    </Field>
                    <Field label="Jumlah petugas lapangan">
                      <Select
                        value={values.jumlah}
                        onChange={(event) =>
                          setValue("jumlah", event.target.value)
                        }
                      >
                        <option value="">Pilih perkiraan</option>
                        {sizes.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Kebutuhan utama" className="sm:col-span-2">
                      <Textarea
                        value={values.pesan}
                        onChange={(event) =>
                          setValue("pesan", event.target.value)
                        }
                        placeholder="Ceritakan alur absensi/kunjungan yang ingin diperbaiki..."
                        maxLength={800}
                      />
                    </Field>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        if (event.target.checked) {
                          setConsentError("");
                        }
                      }}
                      className="mt-0.5 size-4 accent-[var(--brand-primary,#0f766e)]"
                    />
                    <span className="text-[11px] leading-5 text-slate-600">
                      Saya setuju data pada formulir ini digunakan untuk
                      menindaklanjuti permintaan demo.
                    </span>
                  </label>
                  {consentError && (
                    <p className="text-xs text-rose-600">{consentError}</p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    loading={sending}
                    icon={<Send size={16} />}
                    className="w-full"
                  >
                    {sending ? "Mengirim..." : "Kirim permintaan demo"}
                  </Button>

                  <p className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                    <Mail size={12} />
                    {contactEmail
                      ? `Atau hubungi ${contactEmail}`
                      : "Kami akan menghubungi melalui email atau telepon yang dicantumkan."}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SuccessPanel({
  name,
  instansi,
  mailto,
  onReset,
}: {
  name: string;
  instansi: string;
  mailto: string;
  onReset: () => void;
}) {
  const firstName = name.trim().split(/\s+/)[0] || "terima kasih";

  return (
    <div className="flex h-full flex-col items-start justify-center py-6">
      <span className="grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={28} />
      </span>
      <h3 className="mt-4 text-lg font-bold text-slate-900">
        Permintaan diterima, {firstName}.
      </h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
        Terima kasih, permintaan demo untuk{" "}
        <strong className="text-slate-700">{instansi}</strong> sudah kami catat.
        Tim akan menghubungi Anda pada jam kerja.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {mailto && (
          <ButtonLink href={mailto} icon={<Mail size={15} />}>
            Kirim via email
          </ButtonLink>
        )}
        <Button variant="outline" onClick={onReset}>
          Isi formulir lagi
        </Button>
      </div>
      <p className="mt-4 text-[10px] leading-5 text-slate-400">
        Formulir ini adalah contoh interaksi. Saat di-deploy, hubungkan ke
        endpoint atau CRM yang Anda gunakan.
      </p>
    </div>
  );
}

