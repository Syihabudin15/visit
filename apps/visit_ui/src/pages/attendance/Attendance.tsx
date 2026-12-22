import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { IAttendance, IPaginated } from "@visitapp/shared-types";
import { api, assetUrl } from "../../lib/api";
import { formatDate, formatTime, jakartaMonth } from "../../lib/format";
import AttendancePanel from "../../components/AttendancePanel";
import { DataTable, type Column } from "../../components/DataTable";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Spinner,
} from "../../components/ui";

export default function Attendance() {
  const [month, setMonth] = useState(jakartaMonth());
  const [rows, setRows] = useState<IAttendance[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 20;

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({
      month,
      page: String(page),
      limit: String(limit),
    });
    const result = await api<IPaginated<IAttendance>>(
      `/api/attendance?${query.toString()}`,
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
  }, [month, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const columns: Column<IAttendance>[] = [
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
          <p className="font-semibold text-slate-800">
            {row.DetailUser?.User.fullname || "-"}
          </p>
          <p className="text-[11px] text-slate-500">
            {row.DetailUser?.Branch?.name || "-"}
          </p>
        </div>
      ),
    },
    {
      key: "in",
      header: "Masuk",
      render: (row) => {
        const detail = row.Details.find((item) => item.type === "in");
        return detail ? (
          <div className="flex items-center gap-2">
            <Badge tone="emerald">{formatTime(detail.time)}</Badge>
            {detail.file && (
              <a
                href={assetUrl(detail.file)}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[var(--brand-primary,#0f766e)] hover:underline"
              >
                Foto
              </a>
            )}
          </div>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        );
      },
    },
    {
      key: "leave",
      header: "Keluar",
      render: (row) => {
        const detail = row.Details.find((item) => item.type === "leave");
        return detail ? (
          <div className="flex items-center gap-2">
            <Badge tone="blue">{formatTime(detail.time)}</Badge>
            {detail.file && (
              <a
                href={assetUrl(detail.file)}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[var(--brand-primary,#0f766e)] hover:underline"
              >
                Foto
              </a>
            )}
          </div>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        );
      },
    },
  ];


  return (
    <div className="space-y-4">
      <PageHeader
        title="Absensi"
        description="Rekap kehadiran harian dengan verifikasi wajah dan lokasi."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <AttendancePanel onChanged={() => void load()} />
        </div>

        <Card className="p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Riwayat absensi
              </h2>
              <p className="text-xs text-slate-500">{total} data</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="month"
                value={month}
                onChange={(event) => {
                  setMonth(event.target.value);
                  setPage(1);
                }}
                className="w-40"
              />
              <Button
                size="sm"
                variant="outline"
                icon={<RefreshCw size={14} />}
                loading={loading}
                onClick={() => void load()}
              >
                Muat
              </Button>
            </div>
          </div>

          {loading ? (
            <Spinner />
          ) : (
            <DataTable
              columns={columns}
              rows={rows}
              empty={
                <EmptyState
                  title="Belum ada absensi"
                  description={
                    error || "Data absensi pada bulan ini belum tersedia."
                  }
                />
              }
            />
          )}

          <Pagination
            page={page}
            limit={limit}
            total={total}
            onChange={setPage}
          />
        </Card>
      </div>
    </div>
  );
}

