import type { IUser } from "@visitapp/shared-types";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { Badge } from "../../components/ui";
import { EntityForm } from "./EntityForm";
import { roleDataLabels, useOptions } from "./useOptions";

export default function Users() {
  const options = useOptions();
  const roleOptions = (options?.roles ?? []).map((role) => ({
    value: role.id,
    label: `${role.name} (${roleDataLabels[role.data] || role.data})`,
  }));
  const branchOptions = (options?.branches ?? []).map((branch) => ({
    value: branch.id,
    label: branch.name,
  }));
  const partnerOptions = (options?.partners ?? []).map((partner) => ({
    value: partner.id,
    label: `${partner.name} (${partner.code})`,
  }));

  const columns: Column<IUser>[] = [
    {
      key: "name",
      header: "User",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.fullname}</p>
          <p className="text-[11px] text-slate-500">{row.email}</p>
          <p className="text-[11px] text-slate-400">{row.phone}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-700">
            {row.DetailUsers?.Role?.name || "-"}
          </p>
          {row.DetailUsers?.Role?.auth_face && (
            <Badge tone="emerald" className="mt-1">
              Verifikasi wajah
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "branch",
      header: "Branch",
      render: (row) => (
        <div className="text-xs text-slate-600">
          <p>{row.DetailUsers?.Branch?.name || "-"}</p>
          <p className="text-[11px] text-slate-500">
            {row.DetailUsers?.Branch?.Regional?.name || "-"}
          </p>
        </div>
      ),
    },
    {
      key: "partner",
      header: "Partner",
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.DetailUsers?.Partner?.name || "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge tone={row.status ? "emerald" : "slate"}>
          {row.status ? "Aktif" : "Nonaktif"}
        </Badge>
      ),
    },
  ];

  return (
    <MasterPage<IUser>
      title="User"
      description="Kelola akun pengguna, role, wilayah kerja, dan data kepegawaian."
      endpoint="/api/master/users"
      permissionPath="/master/users"
      columns={columns}
      addLabel="Tambah User"
      searchPlaceholder="Cari nama, email, atau telepon..."
      renderForm={({ record, onClose, onSaved }) => {
        const detail = record?.DetailUsers;
        const formRecord = record
          ? {
              ...record,
              roleId: detail?.roleId ?? "",
              branchId: detail?.branchId ?? "",
              partnerId: detail?.partnerId ?? "",
              position: detail?.position ?? "",
              nik: detail?.nik ?? "",
              salary: detail?.salary ?? "",
            }
          : null;
        return (
        <EntityForm
          record={formRecord as unknown as Record<string, unknown> | null}
          endpoint="/api/master/users"
          note={
            record
              ? "Kosongkan password jika tidak ingin mengubah kata sandi."
              : "Password minimal 6 karakter."
          }
          fields={[
            { name: "fullname", label: "Nama lengkap", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Telepon", required: true },
            {
              name: "password",
              label: record ? "Password baru" : "Password",
              type: "password",
              hint: record ? "Opsional" : "Minimal 6 karakter",
            },
            {
              name: "roleId",
              label: "Role",
              type: "select",
              required: true,
              options: roleOptions,
            },
            {
              name: "branchId",
              label: "Branch",
              type: "select",
              required: true,
              options: branchOptions,
            },
            {
              name: "partnerId",
              label: "Partner",
              type: "select",
              options: partnerOptions,
            },
            { name: "position", label: "Jabatan" },
            { name: "nik", label: "NIK" },
            { name: "salary", label: "Gaji", type: "number" },
          ]}
          buildPayload={(values) => ({
            fullname: String(values.fullname).trim(),
            email: String(values.email).trim(),
            phone: String(values.phone).trim(),
            roleId: String(values.roleId),
            branchId: String(values.branchId),
            partnerId: String(values.partnerId) || null,
            position: String(values.position).trim(),
            nik: String(values.nik).trim(),
            salary: Number(values.salary) || 0,
            ...(String(values.password).trim()
              ? { password: String(values.password) }
              : {}),
          })}
          onClose={onClose}
          onSaved={onSaved}
        />
        );
      }}
    />
  );
}
