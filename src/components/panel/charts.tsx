import { useState } from "react";
import { format, isSameDay, subDays } from "date-fns";

export interface DayPoint {
  date: Date;
  value: number;
}

/** One entry per day, oldest first, ending on `end`. */
export function byDay(dates: string[], days: number, end = new Date()): DayPoint[] {
  const counts = new Map<string, number>();
  for (const d of dates) {
    const key = new Date(d).toDateString();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = subDays(end, days - 1 - i);
    return { date, value: counts.get(date.toDateString()) || 0 };
  });
}

/** Bars for a single daily count. Hover, focus or tap a day for its number; the table holds all of them. */
export function DayBars({ data, unit }: { data: DayPoint[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const every = Math.ceil(data.length / 7);
  const current = active != null ? data[active] : null;

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
        <p aria-live="polite">
          <span className="font-semibold tabular-nums">{current ? current.value : total}</span>{" "}
          <span className="text-muted-foreground">
            {current ? `on ${format(current.date, "EEE, d MMM")}` : `${unit} in ${data.length} days`}
          </span>
        </p>
        <button type="button" onClick={() => setTable((t) => !t)} className="min-h-9 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <div className="max-h-52 overflow-y-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th scope="col" className="py-2 font-medium">Day</th><th scope="col" className="py-2 text-right font-medium">{unit}</th></tr></thead>
            <tbody className="divide-y">
              {data.map((d) => <tr key={d.date.toISOString()}><td className="py-1.5">{format(d.date, "EEE, d MMM")}</td><td className="py-1.5 text-right tabular-nums">{d.value}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div onMouseLeave={() => setActive(null)}>
          <div className="relative mt-7 flex h-44 border-b border-foreground/30">
            <span className="pointer-events-none absolute -top-5 left-0 text-xs tabular-nums text-muted-foreground">{max}</span>
            <span className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed" />
            {data.map((d, i) => (
              <button key={d.date.toISOString()} type="button" aria-label={`${format(d.date, "d MMMM")}: ${d.value} ${unit}`}
                onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)}
                className="relative flex h-full flex-1 items-end justify-center px-px">
                <span style={{ height: `${(d.value / max) * 100}%` }}
                  className={`block w-full max-w-6 rounded-t ${active == null || active === i ? "bg-ink" : "bg-ink/30"} ${d.value ? "min-h-1" : ""}`} />
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex text-xs text-muted-foreground" aria-hidden="true">
            {data.map((d, i) => (
              <span key={d.date.toISOString()} className="flex flex-1 justify-center">
                <span className="w-0 overflow-visible whitespace-nowrap"><span className="block w-max -translate-x-1/2">{(data.length - 1 - i) % every === 0 ? (isSameDay(d.date, new Date()) ? "Today" : format(d.date, "d MMM")) : ""}</span></span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Labelled horizontal bars; the number sits next to each one. */
export function BarList({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const total = items.reduce((sum, i) => sum + i.value, 0);
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <span>{item.label}</span>
            <span className="tabular-nums"><span className="font-semibold">{item.value}</span>{total > 0 && <span className="ml-1.5 text-muted-foreground">{Math.round((item.value / total) * 100)}%</span>}</span>
          </div>
          <div className="h-2 rounded-r bg-muted"><div className="h-2 rounded-r bg-ink" style={{ width: `${(item.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
