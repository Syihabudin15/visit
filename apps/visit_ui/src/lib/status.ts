import type { EVisitStatus } from "@visitapp/shared-types";

export type StatusTone = "amber" | "blue" | "emerald" | "rose" | "slate";

export const visitStatusMeta: Record<
  EVisitStatus,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "Menunggu", tone: "amber" },
  proses: { label: "Diproses", tone: "blue" },
  selesai: { label: "Selesai", tone: "emerald" },
  batal: { label: "Dibatalkan", tone: "rose" },
};

export const visitStatusTabs: Array<{ key: "" | EVisitStatus; label: string }> = [
  { key: "", label: "Semua" },
  { key: "pending", label: "Menunggu" },
  { key: "proses", label: "Diproses" },
  { key: "selesai", label: "Selesai" },
  { key: "batal", label: "Dibatalkan" },
];
