import {
  Building2,
  Check,
  Globe2,
  Handshake,
  Layers,
  Minus,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import { Badge, Reveal, SectionHeading } from "./ui";

const scopes = [
  { icon: <Layers size={16} />, label: "Semua data", text: "Administrator" },
  { icon: <Handshake size={16} />, label: "Partner", text: "Per mitra" },
  { icon: <Wallet size={16} />, label: "Pay office", text: "Per kantor bayar" },
  { icon: <Globe2 size={16} />, label: "Regional", text: "Per wilayah" },
  { icon: <Building2 size={16} />, label: "Branch", text: "Per cabang" },
  { icon: <UserRound size={16} />, label: "User", text: "Data sendiri" },
];

const matrix = [
  { menu: "Dashboard", access: [1, 0, 0, 0] },
  { menu: "Absensi", access: [1, 1, 0, 0] },
  { menu: "Daily Visit", access: [1, 1, 1, 1] },
  { menu: "Rekap Visit", access: [1, 0, 0, 0] },
  { menu: "Role", access: [1, 1, 1, 1] },
  { menu: "User", access: [1, 1, 1, 1] },
];

const columns = ["Lihat", "Tambah", "Ubah", "Hapus"];

export default function Permissions() {
  return (
    <section id="akses" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <Reveal>
            <SectionHeading
              eyebrow="Kontrol akses"
              title="Setiap peran melihat dan mengubah sesuai kewenangannya."
              description="Kombinasikan permission per menu dengan cakupan data. Tim pusat memantau seluruh cabang, petugas hanya melihat aktivitasnya sendiri."
            />

            <div className="mt-6 grid grid-cols-2 gap-2">
              {scopes.map((scope) => (
                <div
                  key={scope.label}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]">
                    {scope.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {scope.label}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {scope.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={19} />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Verifikasi wajah per role
                </p>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Aktifkan <span className="font-semibold">auth_face</span> pada
                  role tertentu. Pengguna role tersebut harus memindai wajah
                  sebelum dashboard terbuka pada setiap sesi baru.
                </p>
                <Badge tone="emerald" className="mt-2">
                  <Check size={11} /> Dapat diaktifkan per role
                </Badge>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Matriks permission
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Contoh role petugas lapangan
                  </p>
                </div>
                <Badge tone="slate">Role</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-[10px] uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-2.5 font-semibold">Menu</th>
                      {columns.map((column) => (
                        <th
                          key={column}
                          className="px-2 py-2.5 text-center font-semibold"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.map((row) => (
                      <tr
                        key={row.menu}
                        className="border-t border-slate-100 last:border-0"
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-700">
                          {row.menu}
                        </td>
                        {row.access.map((value, index) => (
                          <td
                            key={`${row.menu}-${columns[index]}`}
                            className="px-2 py-2.5 text-center"
                          >
                            {value ? (
                              <span className="mx-auto grid size-6 place-items-center rounded-md bg-emerald-50 text-emerald-600">
                                <Check size={13} />
                              </span>
                            ) : (
                              <span className="mx-auto grid size-6 place-items-center rounded-md bg-slate-50 text-slate-300">
                                <Minus size={13} />
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-[10px] leading-5 text-slate-500">
                Role dengan cakupan <strong>Semua data</strong> otomatis memiliki
                seluruh akses. Role lain mengikuti matriks dan cakupan
                wilayahnya.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
