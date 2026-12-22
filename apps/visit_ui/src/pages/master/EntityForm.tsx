import { useState } from "react";
import { api } from "../../lib/api";
import { useToast } from "../../components/Toast";
import {
  Button,
  Field,
  Input,
  Select,
  Textarea,
} from "../../components/ui";

export interface FieldConfig {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "select"
    | "checkbox";
  required?: boolean;
  hint?: string;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
}

export type FormValues = Record<string, string | boolean>;

export function EntityForm({
  record,
  endpoint,
  fields,
  note,
  buildPayload,
  onClose,
  onSaved,
  saveLabel = "Simpan",
}: {
  record: Record<string, unknown> | null;
  endpoint: string;
  fields: FieldConfig[];
  note?: string;
  buildPayload: (
    values: FormValues,
    record: Record<string, unknown> | null,
  ) => Record<string, unknown>;
  onClose: () => void;
  onSaved: () => void;
  saveLabel?: string;
}) {
  const toast = useToast();
  const [values, setValues] = useState<FormValues>(() => {
    const initial: FormValues = {};
    for (const field of fields) {
      const raw = record?.[field.name];
      initial[field.name] =
        field.type === "checkbox"
          ? raw === true
          : raw === null || raw === undefined
            ? ""
            : String(raw);
    }
    return initial;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setValue = (name: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const submit = async () => {
    const missing = fields.find(
      (field) =>
        field.required &&
        (field.type === "checkbox" || !String(values[field.name] ?? "").trim()),
    );
    if (missing) {
      setError(`${missing.label} wajib diisi.`);
      return;
    }

    setSaving(true);
    setError("");
    const payload = buildPayload(values, record);
    const result = record
      ? await api(`${endpoint}/${String(record.id)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await api(endpoint, {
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

  return (
    <div className="space-y-4">
      {note && (
        <p className="rounded-xl bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-800">
          {note}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => {
          if (field.type === "checkbox") {
            return (
              <label
                key={field.name}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 sm:col-span-2"
              >
                <input
                  type="checkbox"
                  checked={values[field.name] === true}
                  onChange={(event) =>
                    setValue(field.name, event.target.checked)
                  }
                  className="size-4 accent-[var(--brand-primary,#0f766e)]"
                />
                <span className="text-sm font-medium text-slate-700">
                  {field.label}
                </span>
              </label>
            );
          }

          return (
            <Field
              key={field.name}
              label={field.label}
              required={field.required}
              hint={field.hint}
              className={field.type === "textarea" ? "sm:col-span-2" : ""}
            >
              {field.type === "textarea" ? (
                <Textarea
                  value={String(values[field.name] ?? "")}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    setValue(field.name, event.target.value)
                  }
                />
              ) : field.type === "select" ? (
                <Select
                  value={String(values[field.name] ?? "")}
                  onChange={(event) =>
                    setValue(field.name, event.target.value)
                  }
                >
                  <option value="">Pilih {field.label.toLowerCase()}</option>
                  {(field.options ?? []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  type={field.type || "text"}
                  value={String(values[field.name] ?? "")}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    setValue(field.name, event.target.value)
                  }
                />
              )}
            </Field>
          );
        })}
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
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
