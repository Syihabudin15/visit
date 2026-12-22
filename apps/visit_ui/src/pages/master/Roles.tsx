import { useMemo, useState } from "react";
import {
  ACCESS_LABELS,
  flattenMenu,
  type EAccessRole,
  type EDataRole,
  type IRole,
} from "@visitapp/shared-types";
import { api } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { useToast } from "../../components/Toast";
import {
  Badge,
  Button,
  Field,
  Input,
  Select,
  cn,
} from "../../components/ui";
import { roleDataLabels, useOptions } from "./useOptions";

const permissionMenu = flattenMenu();

const dataTone: Record<string, "slate" | "teal" | "blue" | "amber"> = {
  all: "teal",
  partner: "blue",
  payoffice: "blue",
  regional: "amber",
  branch: "amber",
  user: "slate",
};

export default function Roles() {
  const columns: Column<IRole>[] = [
    {
      key: "name",
      header: "Role",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="max-w-xs truncate text-[11px] text-slate-500">
            {row.desc || "-"}
          </p>
        </div>
      ),
    },
    {
      key: "data",
      header: "Cakupan",
      render: (row) => (
        <Badge tone={dataTone[row.data] || "slate"}>
          {roleDataLabels[row.data] || row.data}
        </Badge>
      ),
    },
    {
      key: "auth_face",
      header: "Verifikasi Wajah",
      render: (row) =>
        row.auth_face ? (
          <Badge tone="emerald">Aktif</Badge>
        ) : (
          <Badge tone="slate">Nonaktif</Badge>
        ),
    },
    {
      key: "permissions",
      header: "Permission",
      render: (row) => (
        <span className="text-xs text-slate-500">
          {row.data === "all"
            ? "Semua akses"
            : `${row.RolePermissions?.length ?? 0} akses`}
        </span>
      ),
    },
    {
      key: "updated",
      header: "Diperbarui",
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(row.updated_at)}
        </span>
      ),
    },
  ];

  return (
    <MasterPage<IRole>
      title="Role"
      description="Atur cakupan data, permission menu, dan kebijakan verifikasi wajah."
      endpoint="/api/master/roles"
      permissionPath="/master/roles"
      columns={columns}
      addLabel="Tambah Role"
      searchPlaceholder="Cari nama role..."
      renderForm={({ record, onClose, onSaved }) => (
        <RoleForm record={record} onClose={onClose} onSaved={onSaved} />
      )}
    />
  );
}


function RoleForm({
  record,
  onClose,
  onSaved,
}: {
  record: IRole | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const options = useOptions();
  const [name, setName] = useState(record?.name ?? "");
  const [data, setData] = useState<EDataRole>(record?.data ?? "user");
  const [desc, setDesc] = useState(record?.desc ?? "");
  const [authFace, setAuthFace] = useState(record?.auth_face ?? false);
  const [partnerId, setPartnerId] = useState(record?.partnerId ?? "");
  const [checked, setChecked] = useState<Set<string>>(
    () =>
      new Set(
        (record?.RolePermissions ?? []).map(
          (item) => `${item.path}::${item.access}`,
        ),
      ),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalChecked = useMemo(() => checked.size, [checked]);

  const toggle = (path: string, access: EAccessRole) => {
    setChecked((current) => {
      const next = new Set(current);
      const key = `${path}::${access}`;
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const submit = async () => {
    if (!name.trim()) {
      setError("Nama role wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    const permissions = [...checked].map((key) => {
      const [path, access] = key.split("::");
      const menu = permissionMenu.find((item) => item.path === path);
      return {
        path,
        access: access as EAccessRole,
        label: menu?.label ?? path,
        model: menu?.model ?? "",
      };
    });
    const payload = {
      name: name.trim(),
      data,
      desc: desc.trim(),
      auth_face: authFace,
      partnerId: partnerId || null,
      permissions,
    };
    const result = record
      ? await api(`/api/master/roles/${record.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await api("/api/master/roles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(result.message);
    onSaved();
  };

  // __FORM_RENDER__

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nama role" required>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contoh: Petugas Lapangan"
          />
        </Field>
        <Field label="Cakupan data" required>
          <Select
            value={data}
            onChange={(event) => setData(event.target.value as EDataRole)}
          >
            {Object.entries(roleDataLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Partner (opsional)">
          <Select
            value={partnerId}
            onChange={(event) => setPartnerId(event.target.value)}
          >
            <option value="">Tanpa partner</option>
            {(options?.partners ?? []).map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.name} ({partner.code})
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Deskripsi">
          <Input
            value={desc}
            onChange={(event) => setDesc(event.target.value)}
            placeholder="Opsional"
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <input
          type="checkbox"
          checked={authFace}
          onChange={(event) => setAuthFace(event.target.checked)}
          className="mt-0.5 size-4 accent-[var(--brand-primary,#0f766e)]"
        />
        <span>
          <span className="block text-sm font-semibold text-slate-800">
            Verifikasi wajah saat login (auth_face)
          </span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-500">
            Jika aktif, pengguna harus memverifikasi wajah setelah login sebelum
            diarahkan ke dashboard. Scan pertama akan mendaftarkan wajah.
          </span>
        </span>
      </label>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-800">Permission menu</p>
          <span className="text-xs text-slate-500">
            {data === "all"
              ? "Role semua data otomatis memiliki seluruh akses."
              : `${totalChecked} akses dipilih`}
          </span>
        </div>

        <div className="space-y-1.5 rounded-xl border border-slate-200 p-2">
          {permissionMenu.map((item) => (
            <div
              key={item.path}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700">
                  {item.label}
                </p>
                <p className="truncate text-[10px] text-slate-400">
                  {item.path}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {item.access.map((access) => {
                  const key = `${item.path}::${access}`;
                  const active = checked.has(key);
                  return (
                    <button
                      key={access}
                      type="button"
                      onClick={() => toggle(item.path, access)}
                      className={cn(
                        "rounded-md border px-2 py-1 text-[10px] font-semibold transition",
                        active
                          ? "border-[var(--brand-primary,#0f766e)] bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]"
                          : "border-slate-200 text-slate-500 hover:border-slate-300",
                      )}
                    >
                      {ACCESS_LABELS[access]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Batal
        </Button>
        <Button onClick={() => void submit()} loading={saving}>
          Simpan Role
        </Button>
      </div>
    </div>
  );
}


