import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  right?: boolean;
  className?: string;
}

interface Props<T> {
  /** Read out to screen readers. */
  label: string;
  rows: T[];
  /** The first column names the row and becomes the card title on phones. */
  columns: Column<NoInfer<T>>[];
  rowKey: (row: NoInfer<T>) => string;
  onOpen?: (row: NoInfer<T>) => void;
  actions?: (row: NoInfer<T>) => ReactNode;
  pageSize?: number;
}

/** A table from the lg breakpoint up; the same rows as cards below it. */
export function DataTable<T>({ label, rows, columns, rowKey, onOpen, actions, pageSize = 50 }: Props<T>) {
  const [limit, setLimit] = useState(pageSize);
  const shown = rows.slice(0, limit);
  const [first, ...rest] = columns;
  const title = (row: T) => onOpen
    ? <button type="button" onClick={() => onOpen(row)} className="min-h-11 text-left font-semibold underline-offset-4 hover:underline lg:min-h-0">{first.cell(row)}</button>
    : <div className="font-semibold">{first.cell(row)}</div>;

  return (
    <>
      <div className="relative hidden overflow-x-auto lg:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="border-b">
              {columns.map((c) => (
                <th key={c.header} scope="col" className={cn("h-12 whitespace-nowrap px-3 text-left font-medium text-muted-foreground first:pl-5 last:pr-5", c.right && "text-right")}>{c.header}</th>
              ))}
              {actions && <th scope="col" className="pr-5"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {shown.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-canvas">
                <td className={cn("py-3 pl-5 pr-3", first.className)}>{title(row)}</td>
                {rest.map((c) => <td key={c.header} className={cn("px-3 py-3 last:pr-5", c.right && "text-right tabular-nums", c.className)}>{c.cell(row)}</td>)}
                {actions && <td className="py-2 pr-4"><div className="flex items-center justify-end">{actions(row)}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y lg:hidden">
        {shown.map((row) => (
          <li key={rowKey(row)} className="px-4 py-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">{title(row)}</div>
              {actions && <div className="-mr-2 -mt-1 flex shrink-0">{actions(row)}</div>}
            </div>
            <dl className="mt-1 space-y-1.5">
              {rest.map((c) => (
                <div key={c.header} className="flex items-center justify-between gap-4 text-sm">
                  <dt className="shrink-0 text-muted-foreground">{c.header}</dt>
                  <dd className="min-w-0 break-words text-right">{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {rows.length > limit && (
        <div className="flex items-center justify-center gap-3 border-t p-4 text-sm text-muted-foreground">
          Showing {limit} of {rows.length}
          <Button variant="outline" size="sm" onClick={() => setLimit((l) => l + pageSize)}>Show more</Button>
        </div>
      )}
    </>
  );
}
