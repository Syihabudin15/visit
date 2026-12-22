import type { ReactNode } from "react";
import { cn } from "./ui";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  getRowKey?: (row: T, index: number) => string;
  empty?: ReactNode;
}) {
  if (!rows.length) {
    return <>{empty}</>;
  }

  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn("whitespace-nowrap px-3 py-2.5 font-semibold", column.className)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={
                getRowKey
                  ? getRowKey(row, index)
                  : ((row as { id?: string }).id ?? String(index))
              }
              className="border-b border-slate-100 align-middle last:border-0 hover:bg-slate-50/60"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn("px-3 py-3 text-slate-700", column.className)}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
