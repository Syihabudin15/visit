import type { IPayOffice } from "@visitapp/shared-types";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { Badge } from "../../components/ui";
import { EntityForm } from "./EntityForm";

export default function PayOffices() {
  const columns: Column<IPayOffice>[] = [
    {
      key: "name",
      header: "Pay Office",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-[11px] text-slate-500">{row.code}</p>
        </div>
      ),
    },
    {
      key: "address",
      header: "Alamat",
      render: (row) => (
        <span className="text-xs text-slate-600">{row.address || "-"}</span>
      ),
    },
    {
      key: "contact",
      header: "Kontak",
      render: (row) => (
        <div className="text-xs text-slate-600">
          <p>{row.phone || "-"}</p>
          <p className="text-[11px] text-slate-500">{row.email || "-"}</p>
        </div>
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
    <MasterPage<IPayOffice>
      title="Pay Office"
      description="Kelola kantor bayar yang digunakan pada data master."
      endpoint="/api/master/payoffices"
      permissionPath="/master/payoffices"
      columns={columns}
      addLabel="Tambah Pay Office"
      searchPlaceholder="Cari pay office..."
      renderForm={({ record, onClose, onSaved }) => (
        <EntityForm
          record={record as unknown as Record<string, unknown> | null}
          endpoint="/api/master/payoffices"
          fields={[
            { name: "name", label: "Nama pay office", required: true },
            { name: "code", label: "Kode", required: true },
            { name: "desc", label: "Deskripsi", type: "textarea" },
            { name: "address", label: "Alamat", type: "textarea" },
            { name: "phone", label: "Telepon" },
            { name: "email", label: "Email", type: "email" },
            { name: "pic", label: "PIC" },
          ]}
          buildPayload={(values) => ({
            name: String(values.name).trim(),
            code: String(values.code).trim(),
            desc: String(values.desc).trim(),
            address: String(values.address).trim(),
            phone: String(values.phone).trim(),
            email: String(values.email).trim(),
            pic: String(values.pic).trim(),
          })}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    />
  );
}
