import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import type {
  EVisitStatus,
  IPaginated,
  IVisit,
} from "@visitapp/shared-types";
import { useAuth } from "../../contexts/AuthContext";
import { api, assetUrl } from "../../lib/api";
import { formatDate, jakartaToday } from "../../lib/format";
import { visitStatusMeta, visitStatusTabs } from "../../lib/status";
import { useToast } from "../../components/Toast";
import {
  VisitRecordModal,
  VisitTaskModal,
} from "../../components/VisitModals";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
  cn,
} from "../../components/ui";

export default function DailyVisit() {
  const { user, hasAccess } = useAuth();
  const toast = useToast();
  const [date, setDate] = useState(jakartaToday());
  const [status, setStatus] = useState<"" | EVisitStatus>("");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<IVisit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [taskOpen, setTaskOpen] = useState(false);
  const [recordVisit, setRecordVisit] = useState<IVisit | null>(null);
  const [deleting, setDeleting] = useState<IVisit | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const limit = 12;

  const canWrite = hasAccess("/daily-visit", "write");
  const canDelete = hasAccess("/daily-visit", "delete");

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({
      date,
      page: String(page),
      limit: String(limit),
      ...(status ? { status } : {}),
      ...(debounced ? { search: debounced } : {}),
    });
    const result = await api<IPaginated<IVisit>>(
      `/api/visits?${query.toString()}`,
    );
    if (result.ok && result.data) {
      setRows(result.data.data);
      setTotal(result.data.total);
      setError("");
    } else {
      setRows([]);
      setTotal(0);
      setError(result.message);
    }
    setLoading(false);
  }, [date, debounced, page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setDebounced(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const confirmDelete = async () => {
    if (!deleting) {
      return;
    }
    setDeleteBusy(true);
    const result = await api(`/api/visits/${deleting.id}`, {
      method: "DELETE",
    });
    setDeleteBusy(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    setDeleting(null);
    await load();
  };


  return (
    <div className="space-y-4">
      <PageHeader
        title="Daily Visit"
        description="Daftar rencana dan hasil kunjungan harian tim."
        actions={
          canWrite ? (
            <Button icon={<Plus size={16} />} onClick={() => setTaskOpen(true)}>
              Tambah Visit
            </Button>
          ) : null
        }
      />

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-slate-400" />
            <Input
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setPage(1);
              }}
              className="w-40"
            />
          </div>
          <div className="relative min-w-40 flex-1 sm:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari keterangan, kota, atau petugas"
              className="pl-9"
            />
          </div>
          <Button
            size="sm"
            variant="outline"
            icon={<RefreshCw size={14} />}
            loading={loading}
            onClick={() => void load()}
          >
            Muat ulang
          </Button>
          <span className="ml-auto text-xs text-slate-500">{total} visit</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {visitStatusTabs.map((tab) => (
            <button
              key={tab.key || "all"}
              type="button"
              onClick={() => {
                setStatus(tab.key);
                setPage(1);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                status === tab.key
                  ? "bg-[var(--brand-primary,#0f766e)] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <Card>
          <Spinner />
        </Card>
      ) : rows.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((visit) => {
            const meta = visitStatusMeta[visit.status];
            const location =
              [visit.ward, visit.district, visit.city, visit.province]
                .filter(Boolean)
                .join(", ") || "Lokasi belum ditentukan";
            const photos = [
              ...(visit.file ? [visit.file] : []),
              ...(visit.files || []),
            ].filter((value, index, list) => list.indexOf(value) === index);

            return (
              <Card key={visit.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {visit.desc || "Kunjungan tanpa keterangan"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {visit.DetailUser?.User.fullname}
                      {visit.DetailUser?.Branch
                        ? ` · ${visit.DetailUser.Branch.name}`
                        : ""}
                    </p>
                  </div>
                  <Badge tone={meta.tone} className="shrink-0">
                    {meta.label}
                  </Badge>
                </div>

                <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600">
                  <MapPin size={13} className="mt-0.5 shrink-0" />
                  <span className="break-words">{location}</span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {formatDate(visit.date)}
                  {visit.geo ? ` · ${visit.geo}` : ""}
                </p>

                {photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {photos.slice(0, 4).map((photo) => (
                      <a
                        key={photo}
                        href={assetUrl(photo)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={assetUrl(photo)}
                          alt="Foto kunjungan"
                          className="size-14 rounded-lg object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {(visit.status === "pending" ||
                    visit.status === "proses") &&
                    canWrite && (
                      <Button
                        size="sm"
                        icon={<MapPin size={14} />}
                        onClick={() => setRecordVisit(visit)}
                      >
                        Catat kunjungan
                      </Button>
                    )}
                  {visit.geo && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${visit.geo}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[var(--brand-primary,#0f766e)] hover:underline"
                    >
                      Lihat peta
                    </a>
                  )}
                  {canDelete &&
                    visit.status !== "selesai" &&
                    visit.status !== "batal" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="ml-auto text-rose-600 hover:bg-rose-50"
                        icon={<Trash2 size={14} />}
                        onClick={() => setDeleting(visit)}
                      >
                        Batalkan
                      </Button>
                    )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Belum ada visit"
          description={
            error ||
            "Tambahkan rencana visit baru atau ubah filter tanggal dan status."
          }
          action={
            canWrite ? (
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

      <Pagination page={page} limit={limit} total={total} onChange={setPage} />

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

      <Modal
        open={deleting !== null}
        title="Batalkan visit"
        description="Visit akan ditandai batal dan tidak dihitung sebagai kunjungan."
        onClose={() => setDeleting(null)}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={deleteBusy}
            >
              Kembali
            </Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => void confirmDelete()}
            >
              Ya, batalkan
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          {deleting?.desc || "Kunjungan tanpa keterangan"}
        </p>
      </Modal>
    </div>
  );
}

