import { categories } from "../lib/categories";
export function SkillPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => { const on = value.includes(c); return (
        <button type="button" key={c} aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== c) : [...value, c])}
          className={`rounded-full border px-4 py-2 text-sm transition ${on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>); })}
    </div>
  );
}
