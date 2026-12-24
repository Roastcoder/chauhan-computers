import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (value: number) => void;
  label: string;
  max?: number;
}

export function Quantity({ value, onChange, label, max = 20 }: Props) {
  const btn = "flex h-11 w-11 items-center justify-center rounded-full hover:bg-brand-soft disabled:opacity-40";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full bg-canvas">
      <button type="button" className={btn} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="One less"><Minus className="h-4 w-4" aria-hidden="true" /></button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="One more"><Plus className="h-4 w-4" aria-hidden="true" /></button>
    </div>
  );
}
