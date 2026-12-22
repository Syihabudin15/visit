import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { IPaginated } from "@visitapp/shared-types";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { useToast } from "./Toast";
import { DataTable, type Column } from "./DataTable";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from "./ui";

export interface MasterPageProps<T extends { id: string }> {
  title: string;
  description: string;
  endpoint: string;
  permissionPath: string;
  columns: Column<T>[];
  renderForm: (ctx: {
    record: T | null;
    onClose: () => void;
    onSaved: () => void;
  }) => ReactNode;
  searchPlaceholder?: string;
  addLabel?: string;
  canDelete?: boolean;
}

export function MasterPage<T extends { id: string }>({
  title,
  description,
  endpoint,
  permissionPath,
  columns,
  renderForm,
  searchPlaceholder,
  addLabel,
  canDelete = true,
}: MasterPageProps<T>) {
  const { hasAccess } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const canWrite = hasAccess(permissionPath, "write");
  const canUpdate = hasAccess(permissionPath, "update");
  const canRemove = canDelete && hasAccess(permissionPath, "delete");

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      ...(debounced ? { search: debounced } : {}),
    });
    const result = await api<IPaginated<T>>(`${endpoint}?${query.toString()}`);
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
  }, [debounced, endpoint, limit, page]);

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
    const result = await api(`${endpoint}/${deleting.id}`, {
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


  const tableColumns: Column<T>[] = [
    ...columns,
    {
      key: "__actions",
      header: "",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          {canUpdate && (
            <Button
              size="sm"
              variant="ghost"
              icon={<Pencil size={14} />}
              aria-label="Ubah data"
              onClick={() => {
                setEditing(row);
                setFormOpen(true);
              }}
            />
          )}
          {canRemove && (
            <Button
              size="sm"
              variant="ghost"
              icon={<Trash2 size={14} />}
              aria-label="Hapus data"
              className="text-rose-600 hover:bg-rose-50"
              onClick={() => setDeleting(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          canWrite ? (
            <Button
              icon={<Plus size={16} />}
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              {addLabel || "Tambah"}
            </Button>
          ) : null
        }
      />

      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder || "Cari data..."}
              className="pl-9"
            />
          </div>
          <span className="text-xs text-slate-500">{total} data</span>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <DataTable
            columns={tableColumns}
            rows={rows}
            empty={
              <EmptyState
                title="Belum ada data"
                description={
                  error ||
                  "Tambahkan data baru atau ubah kata kunci pencarian Anda."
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

      {formOpen && (
        <Modal
          open={formOpen}
          title={`${editing ? "Ubah" : "Tambah"} ${title}`}
          description={description}
          onClose={() => setFormOpen(false)}
          size="lg"
        >
          {renderForm({
            record: editing,
            onClose: () => setFormOpen(false),
            onSaved: () => {
              setFormOpen(false);
              void load();
            },
          })}
        </Modal>
      )}

      <Modal
        open={deleting !== null}
        title="Hapus data"
        description="Data akan dinonaktifkan dan tidak tampil lagi pada daftar."
        onClose={() => setDeleting(null)}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={deleteBusy}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => void confirmDelete()}
            >
              Ya, hapus
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Yakin ingin menghapus data ini? Tindakan ini dapat memengaruhi data
          yang terkait.
        </p>
      </Modal>
    </div>
  );
}

