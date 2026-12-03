import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { categories } from "../lib/categories";
import { useServices } from "../hooks/useServices";
import { useAvailableCredits } from "../hooks/useCredits";
import { creditsForHours } from "../lib/credits";
import { ServiceCard } from "../components/ServiceCard";

export default function Discover() {
  const [params, setParams] = useSearchParams();
  const active = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const mode = params.get("mode") ?? "";
  const affordable = params.get("affordable") === "1";
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };
  const { status, data, error, reload } = useServices();
  const { credits } = useAvailableCredits();

  const shown = useMemo(() => data.filter((s) =>
    (!active || s.category === active) &&
    (!q || `${s.title} ${s.description ?? ""} ${s.providerName}`.toLowerCase().includes(q.toLowerCase())) &&
    (!mode || (mode === "remote") === s.remote) &&
    (!affordable || creditsForHours(s.hours) <= credits)), [data, active, q, mode, affordable, credits]);

  const chip = (on: boolean) => `whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`;

  return (
    <div className="container-dga max-w-3xl py-6">
      <p className="eyebrow text-charcoal/60">Discover skills</p>
      <h1 className="mt-2 text-4xl">Find the support you need.</h1>
      <p className="mt-2 text-sm text-charcoal/70">Discover skills, expertise and services offered by women across the community.</p>

      <div className="relative mt-5">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/50" />
        <input aria-label="Search skills" value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search skills" className="w-full rounded-full border border-grey bg-paper py-3 pl-11 pr-4 outline-none focus:border-charcoal" />
      </div>
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {["", ...categories].map((c) => <button key={c || "all"} onClick={() => set("category", c)} aria-pressed={active === c} className={chip(active === c)}>{c || "All"}</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {[["", "Any format"], ["remote", "Remote"], ["in-person", "In person"]].map(([v, l]) => <button key={v} onClick={() => set("mode", v)} aria-pressed={mode === v} className={chip(mode === v)}>{l}</button>)}
        <button onClick={() => set("affordable", affordable ? "" : "1")} aria-pressed={affordable} className={chip(affordable)}>Within my credits</button>
      </div>

      <div className="mt-8 grid gap-4" aria-live="polite">
        {status === "loading" && [0, 1].map((i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-grey/50" />)}
        {status === "error" && (
          <div className="rounded-3xl bg-paper p-6 ring-1 ring-grey" role="alert">
            <h2 className="text-2xl">We couldn't load skills.</h2>
            <p className="mt-2 text-sm text-charcoal/70">{error}</p>
            <button onClick={reload} className="btn-ghost mt-4">Try again</button>
          </div>
        )}
        {status === "ready" && shown.map((s) => <ServiceCard key={s.id} s={s} />)}
        {status === "ready" && data.length === 0 && (
          <div className="rounded-3xl border border-dashed border-charcoal/30 bg-paper p-8 text-center">
            <h2 className="text-3xl">No skills listed yet.</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-charcoal/70">Be one of the first to share what you know.</p>
            <Link to="/share" className="btn-primary mt-6">Offer your first skill</Link>
          </div>
        )}
        {status === "ready" && data.length > 0 && shown.length === 0 && (
          <p className="rounded-3xl bg-paper p-6 text-sm ring-1 ring-grey">Nothing matches those filters. Try widening your search.</p>
        )}
      </div>
    </div>
  );
}
