import type { IRegional } from "@visitapp/shared-types";
import { MasterPage } from "../../components/MasterPage";
import type { Column } from "../../components/DataTable";
import { Badge } from "../../components/ui";
import { EntityForm } from "./EntityForm";
import { useOptions } from "./useOptions";

export default function Regionals() {
  const options = useOptions();
  const partnerOptions = (options?.partners ?? []).map((partner) => ({
    value: partner.id,
    label: `${partner.name} (${partner.code})`,
  }));

  const columns: Column<IRegional>[] = [
    {
      key: "name",
      header: "Regional",
      render: (row) => (
        <p className="font-semibold text-slate-800">{row.name}</p>
      ),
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
    <MasterPage<IRegional>
      title="Regional"
      description="Kelola wilayah kerja tingkat regional."
      endpoint="/api/master/regionals"
      permissionPath="/master/regionals"
      columns={columns}
      addLabel="Tambah Regional"
      searchPlaceholder="Cari regional..."
      renderForm={({ record, onClose, onSaved }) => (
        <EntityForm
          record={record as unknown as Record<string, unknown> | null}
          endpoint="/api/master/regionals"
          fields={[
            { name: "name", label: "Nama regional", required: true },
            {
              name: "partnerId",
              label: "Partner",
              type: "select",
              options: partnerOptions,
            },
          ]}
          buildPayload={(values) => ({
            name: String(values.name).trim(),
            partnerId: String(values.partnerId) || null,
          })}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    />
  );
}
