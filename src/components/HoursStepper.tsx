import { Minus, Plus } from "lucide-react";
import { MAX_MINUTES, MINUTES_PER_CREDIT, creditsForMinutes, formatDuration, plural } from "../lib/credits";

/** value is in minutes, stepped in 30-minute blocks (1 credit each). */
export function HoursStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const set = (n: number) => onChange(Math.min(MAX_MINUTES, Math.max(MINUTES_PER_CREDIT, n)));
  const btn = "grid h-12 w-12 place-items-center rounded-full border border-charcoal/30 active:bg-sage disabled:opacity-30";
  return (
    <div className="flex items-center justify-between rounded-2xl bg-paper p-3 ring-1 ring-grey">
      <button type="button" aria-label="30 minutes less" className={btn} disabled={value <= MINUTES_PER_CREDIT} onClick={() => set(value - MINUTES_PER_CREDIT)}><Minus size={18} /></button>
      <div className="text-center" aria-live="polite">
        <div className="font-mono text-3xl">{formatDuration(value)}</div>
        <div className="eyebrow text-charcoal/60">{formatDuration(value)} = {plural(creditsForMinutes(value))}</div>
      </div>
      <button type="button" aria-label="30 minutes more" className={btn} disabled={value >= MAX_MINUTES} onClick={() => set(value + MINUTES_PER_CREDIT)}><Plus size={18} /></button>
    </div>
  );
}
