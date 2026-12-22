import type { IPartner } from "@visitapp/shared-types";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { Badge } from "../../components/ui";
import { EntityForm } from "./EntityForm";

export default function Partners() {
  const columns: Column<IPartner>[] = [
    {
      key: "name",
      header: "Partner",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-[11px] text-slate-500">{row.code}</p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Kontak",
      render: (row) => (
        <div className="text-xs text-slate-600">
          <p>{row.pic || "-"}</p>
          <p className="text-[11px] text-slate-500">
            {row.phone || row.email || "-"}
          </p>
        </div>
      ),
    },
    {
      key: "origin",
      header: "Origin",
      render: (row) => (
        <span className="text-xs text-slate-500">{row.origin || "-"}</span>
      ),
    },
    {
      key: "absence",
      header: "Absensi",
      render: (row) => (
        <Badge tone={row.absence ? "emerald" : "slate"}>
          {row.absence ? "Aktif" : "Nonaktif"}
        </Badge>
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
    <MasterPage<IPartner>
      title="Partner"
      description="Kelola data partner beserta origin yang diizinkan mengakses API."
      endpoint="/api/master/partners"
      permissionPath="/master/partners"
      columns={columns}
      addLabel="Tambah Partner"
      searchPlaceholder="Cari partner atau kode..."
      renderForm={({ record, onClose, onSaved }) => (
        <EntityForm
          record={record as unknown as Record<string, unknown> | null}
          endpoint="/api/master/partners"
          fields={[
            { name: "name", label: "Nama partner", required: true },
            { name: "code", label: "Kode partner", required: true },
            { name: "desc", label: "Deskripsi", type: "textarea" },
            { name: "address", label: "Alamat", type: "textarea" },
            { name: "phone", label: "Telepon" },
            { name: "email", label: "Email", type: "email" },
            { name: "pic", label: "PIC" },
            {
              name: "origin",
              label: "Origin CORS",
              hint: "Contoh: https://visit.perusahaan.com",
            },
            { name: "absence", label: "Aktifkan fitur absensi", type: "checkbox" },
          ]}
          buildPayload={(values) => ({
            name: String(values.name).trim(),
            code: String(values.code).trim(),
            desc: String(values.desc).trim(),
            address: String(values.address).trim(),
            phone: String(values.phone).trim(),
            email: String(values.email).trim(),
            pic: String(values.pic).trim(),
            origin: String(values.origin).trim(),
            absence: values.absence === true,
          })}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    />
  );
}
