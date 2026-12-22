import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  MapPin,
  Plus,
} from "lucide-react";
import type { IDashboardData, IVisit } from "@visitapp/shared-types";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../lib/api";
import { dateLabel, formatDate, formatTime } from "../../lib/format";
import { visitStatusMeta } from "../../lib/status";
import AttendancePanel from "../../components/AttendancePanel";
import {
  VisitRecordModal,
  VisitTaskModal,
} from "../../components/VisitModals";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Spinner,
  StatCard,
} from "../../components/ui";

export default function Dashboard() {
  const { user, hasAccess } = useAuth();
  const [data, setData] = useState<IDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [taskOpen, setTaskOpen] = useState(false);
  const [recordVisit, setRecordVisit] = useState<IVisit | null>(null);
  const [todayLabel] = useState(() => dateLabel(new Date()));

  const load = useCallback(async () => {
    setLoading(true);
    const result = await api<IDashboardData>("/api/dashboard");
    if (result.ok && result.data) {
      setData(result.data);
      setError("");
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const firstName = user?.fullname.split(" ")[0] || "Pengguna";
  const canWriteVisit = hasAccess("/daily-visit", "write");


  return (
    <div className="space-y-4">
      <PageHeader
        title={`Selamat datang, ${firstName}`}
        description={todayLabel}
        actions={
          canWriteVisit ? (
            <Button icon={<Plus size={16} />} onClick={() => setTaskOpen(true)}>
              Tambah Visit
            </Button>
          ) : null
        }
      />

      {loading && !data ? (
        <Card>
          <Spinner label="Memuat dashboard..." />
        </Card>
      ) : error && !data ? (
        <Card className="p-5">
          <p className="text-sm font-semibold text-slate-800">
            Dashboard belum dapat dimuat
          </p>
          <p className="mt-1 text-xs text-slate-500">{error}</p>
          <Button
            className="mt-3"
            variant="outline"
            size="sm"
            onClick={() => void load()}
          >
            Coba lagi
          </Button>
        </Card>
      ) : data ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Visit menunggu"
                value={data.stats.today_pending}
                hint="Hari ini"
                icon={<Clock3 size={18} />}
              />
              <StatCard
                label="Visit selesai"
                value={data.stats.today_done}
                hint="Hari ini"
                icon={<CheckCircle2 size={18} />}
              />
              <StatCard
                label="Visit bulan ini"
                value={data.stats.month_total}
                hint="Seluruh tim"
                icon={<MapPin size={18} />}
              />
              <StatCard
                label="Hari absensi"
                value={data.stats.attendance_days}
                hint="Bulan ini"
                icon={<CalendarCheck size={18} />}
              />
            </div>

            <Card className="p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Visit terbaru
                  </h2>
                  <p className="text-xs text-slate-500">
                    Aktivitas kunjungan terakhir tim Anda.
                  </p>
                </div>
                <Link
                  to="/daily-visit"
                  className="text-xs font-semibold text-[var(--brand-primary,#0f766e)] hover:underline"
                >
                  Lihat semua
                </Link>
              </div>

              {data.visits.length ? (
                <div className="space-y-2">
                  {data.visits.map((visit) => {
                    const meta = visitStatusMeta[visit.status];
                    return (
                      <div
                        key={visit.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {visit.desc || "Kunjungan tanpa keterangan"}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                            <span>{visit.DetailUser?.User.fullname}</span>
                            <span>·</span>
                            <span>
                              {[visit.city, visit.district]
                                .filter(Boolean)
                                .join(", ") || visit.DetailUser?.Branch?.name}
                            </span>
                            <span>·</span>
                            <span>{formatDate(visit.date)}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          {(visit.status === "pending" ||
                            visit.status === "proses") && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRecordVisit(visit)}
                            >
                              Kunjungi
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  title="Belum ada visit hari ini"
                  description="Tambahkan rencana kunjungan untuk memulai pencatatan."
                  action={
                    canWriteVisit ? (
                      <Button
                        size="sm"
                        icon={<Plus size={14} />}
                        onClick={() => setTaskOpen(true)}
                      >
                        Tambah Visit
                      </Button>
                    ) : undefined
                  }
                />
              )}
            </Card>
          </div>

          <div className="space-y-4">
            <AttendancePanel onChanged={() => void load()} />

            <Card className="p-4">
              <h2 className="text-sm font-bold text-slate-900">
                Ringkasan hari ini
              </h2>
              <dl className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-2">
                  <dt>Waktu server</dt>
                  <dd className="text-right font-semibold text-slate-800">
                    {data.now}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Wajah terdaftar</dt>
                  <dd className="font-semibold text-slate-800">
                    {data.has_face ? "Ya" : "Belum"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Absen masuk</dt>
                  <dd className="font-semibold text-slate-800">
                    {formatTime(
                      data.attendance?.Details.find(
                        (detail) => detail.type === "in",
                      )?.time,
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Absen keluar</dt>
                  <dd className="font-semibold text-slate-800">
                    {formatTime(
                      data.attendance?.Details.find(
                        (detail) => detail.type === "leave",
                      )?.time,
                    )}
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      ) : null}

      <VisitTaskModal
        open={taskOpen}
        canAssign={Boolean(user?.role_data && user.role_data !== "user")}
        onClose={() => setTaskOpen(false)}
        onSaved={() => void load()}
      />

      <VisitRecordModal
        open={recordVisit !== null}
        visit={recordVisit}
        onClose={() => setRecordVisit(null)}
        onSaved={() => void load()}
      />
    </div>
  );
}

