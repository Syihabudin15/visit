import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export interface MasterOptions {
  roles: Array<{ id: string; name: string; data: string; auth_face: boolean }>;
  regionals: Array<{ id: string; name: string }>;
  branches: Array<{ id: string; name: string; regionalId: string }>;
  partners: Array<{ id: string; name: string; code: string }>;
  payoffices: Array<{ id: string; name: string; code: string }>;
}

export function useOptions(): MasterOptions | null {
  const [options, setOptions] = useState<MasterOptions | null>(null);

  useEffect(() => {
    void api<MasterOptions>("/api/master/options").then((result) => {
      if (result.ok && result.data) {
        setOptions(result.data);
      }
    });
  }, []);

  return options;
}

export const roleDataLabels: Record<string, string> = {
  all: "Semua Data",
  partner: "Partner",
  payoffice: "Pay Office",
  regional: "Regional",
  branch: "Branch",
  user: "User",
};
