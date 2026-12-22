import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import type {
  EVisitStatus,
  IVisitRecap,
  IVisitRecapRow,
} from "@visitapp/shared-types";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../lib/api";
import { formatDate, jakartaMonth, jakartaToday } from "../../lib/format";
import { visitStatusMeta } from "../../lib/status";
import { DataTable, type Column } from "../../components/DataTable";
import { useToast } from "../../components/Toast";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Spinner,
  StatCard,
} from "../../components/ui";

interface UserOption {
  id: string;
  User: { fullname: string };
  Branch: { name: string };
}

const monthStart = () => `${jakartaMonth()}-01`;

export default function VisitRecap() {
  const { hasAccess } = useAuth();
  const toast = useToast();
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(jakartaToday());
  const [status, setStatus] = useState<"" | EVisitStatus>("");
  const [detailUserId, setDetailUserId] = useState("");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [users, setUsers] = useState<UserOption[]>([]);
  const [recap, setRecap] = useState<IVisitRecap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canExport = hasAccess("/visit-recap", "export");

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({
      from,
      to,
      ...(status ? { status } : {}),
      ...(detailUserId ? { detailUserId } : {}),
      ...(debounced ? { search: debounced } : {}),
    });
    const result = await api<IVisitRecap>(
      `/api/visits/report?${query.toString()}`,
    );
    if (result.ok && result.data) {
      setRecap(result.data);
      setError("");
    } else {
      setRecap(null);
      setError(result.message);
    }
    setLoading(false);
  }, [debounced, detailUserId, from, status, to]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void api<UserOption[]>("/api/visits/options").then((result) => {
      if (result.ok && result.data) {
        setUsers(result.data);
      }
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const exportCsv = () => {
    if (!recap) {
      return;
    }
    const header = [
      "Tanggal",
      "Petugas",
      "Branch",
      "Regional",
      "Total",
      "Menunggu",
      "Diproses",
      "Selesai",
      "Batal",
    ];
    const lines = recap.rows.map((row) => [
      row.date,
      row.fullname,
      row.branch,
      row.regional,
      row.total,
      row.pending,
      row.proses,
      row.selesai,
      row.batal,
    ]);
    const csv = [header, ...lines]
      .map((line) =>
        line
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `rekap-visit-${from}-${to}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Rekap visit berhasil diekspor");
  };

  const columns: Column<IVisitRecapRow>[] = [
    {
      key: "date",
      header: "Tanggal",
      render: (row) => (
        <span className="whitespace-nowrap font-medium text-slate-800">
          {formatDate(row.date)}
        </span>
      ),
    },
    {
      key: "user",
      header: "Petugas",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.fullname}</p>
          <p className="text-[11px] text-slate-500">
            {row.regional} · {row.branch}
          </p>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      render: (row) => <span className="font-bold text-slate-900">{row.total}</span>,
    },
    {
      key: "pending",
      header: "Menunggu",
      render: (row) =>
        row.pending ? (
          <Badge tone={visitStatusMeta.pending.tone}>{row.pending}</Badge>
        ) : (
          <span className="text-xs text-slate-400">0</span>
        ),
    },
    {
      key: "proses",
      header: "Diproses",
      render: (row) =>
        row.proses ? (
          <Badge tone={visitStatusMeta.proses.tone}>{row.proses}</Badge>
        ) : (
          <span className="text-xs text-slate-400">0</span>
        ),
    },
    {
      key: "selesai",
      header: "Selesai",
      render: (row) =>
        row.selesai ? (
          <Badge tone={visitStatusMeta.selesai.tone}>{row.selesai}</Badge>
        ) : (
          <span className="text-xs text-slate-400">0</span>
        ),
    },
    {
      key: "batal",
      header: "Batal",
      render: (row) =>
        row.batal ? (
          <Badge tone={visitStatusMeta.batal.tone}>{row.batal}</Badge>
        ) : (
          <span className="text-xs text-slate-400">0</span>
        ),
    },
  ];


  return (
    <div className="space-y-4">
      <PageHeader
        title="Rekap Visit"
        description="Ringkasan kunjungan per petugas dan tanggal."
        actions={
          canExport ? (
            <Button
              variant="outline"
              icon={<Download size={16} />}
              onClick={exportCsv}
              disabled={!recap?.rows.length}
            >
              Ekspor CSV
            </Button>
          ) : null
        }
      />

      <Card className="p-3">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <Input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            aria-label="Dari tanggal"
          />
          <Input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            aria-label="Sampai tanggal"
          />
          <Select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "" | EVisitStatus)
            }
            aria-label="Status"
          >
            <option value="">Semua status</option>
            <option value="pending">Menunggu</option>
            <option value="proses">Diproses</option>
            <option value="selesai">Selesai</option>
            <option value="batal">Dibatalkan</option>
          </Select>
          <Select
            value={detailUserId}
            onChange={(event) => setDetailUserId(event.target.value)}
            aria-label="Petugas"
          >
            <option value="">Semua petugas</option>
            {users.map((option) => (
              <option key={option.id} value={option.id}>
                {option.User.fullname}
              </option>
            ))}
          </Select>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari petugas/keterangan"
              className="pl-9"
            />
          </div>
          <Button
            variant="outline"
            icon={<RefreshCw size={14} />}
            loading={loading}
            onClick={() => void load()}
          >
            Muat
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total visit" value={recap?.summary.total ?? 0} />
        <StatCard label="Selesai" value={recap?.summary.selesai ?? 0} />
        <StatCard label="Menunggu" value={recap?.summary.pending ?? 0} />
        <StatCard label="Petugas" value={recap?.summary.user_count ?? 0} />
      </div>

      <Card className="p-4">
        {loading ? (
          <Spinner />
        ) : (
          <DataTable
            columns={columns}
            rows={recap?.rows ?? []}
            getRowKey={(row) => row.key}
            empty={
              <EmptyState
                title="Belum ada data rekap"
                description={
                  error ||
                  "Ubah rentang tanggal atau filter untuk melihat data kunjungan."
                }
              />
            }
          />
        )}
      </Card>
    </div>
  );
}

