import type { IBranch } from "@visitapp/shared-types";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { Badge } from "../../components/ui";
import { EntityForm } from "./EntityForm";
import { useOptions } from "./useOptions";

export default function Branches() {
  const options = useOptions();
  const regionalOptions = (options?.regionals ?? []).map((regional) => ({
    value: regional.id,
    label: regional.name,
  }));
  const partnerOptions = (options?.partners ?? []).map((partner) => ({
    value: partner.id,
    label: `${partner.name} (${partner.code})`,
  }));

  const columns: Column<IBranch>[] = [
    {
      key: "name",
      header: "Branch",
      render: (row) => (
        <p className="font-semibold text-slate-800">{row.name}</p>
      ),
    },
    {
      key: "regional",
      header: "Regional",
      render: (row) => row.Regional?.name || "-",
    },
    {
      key: "partner",
      header: "Partner",
      render: (row) => row.Partner?.name || "-",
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
    <MasterPage<IBranch>
      title="Branch"
      description="Kelola cabang yang berada di bawah regional."
      endpoint="/api/master/branches"
      permissionPath="/master/branches"
      columns={columns}
      addLabel="Tambah Branch"
      searchPlaceholder="Cari branch..."
      renderForm={({ record, onClose, onSaved }) => (
        <EntityForm
          record={record as unknown as Record<string, unknown> | null}
          endpoint="/api/master/branches"
          fields={[
            { name: "name", label: "Nama branch", required: true },
            {
              name: "regionalId",
              label: "Regional",
              type: "select",
              required: true,
              options: regionalOptions,
            },
            {
              name: "partnerId",
              label: "Partner",
              type: "select",
              options: partnerOptions,
            },
          ]}
          buildPayload={(values) => ({
            name: String(values.name).trim(),
            regionalId: String(values.regionalId),
            partnerId: String(values.partnerId) || null,
          })}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    />
  );
}
