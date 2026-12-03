import { useState } from "react";
import { Link } from "react-router-dom";
import { listExchanges } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../contexts/AuthContext";
import { Empty, ErrorNote, Loading, fmtDate } from "../components/ui";
import { plural } from "../lib/credits";
import type { ExchangeStatus } from "../types";

export const statusLabel: Record<ExchangeStatus, string> = {
  requested: "Awaiting reply", accepted: "In progress", delivered: "Awaiting confirmation", completed: "Completed",
  declined: "Declined", cancelled: "Cancelled", disputed: "In dispute",
};
const ACTIVE: ExchangeStatus[] = ["requested", "accepted", "delivered", "disputed"];
export const Badge = ({ s }: { s: ExchangeStatus }) => (
  <span className={`rounded-full px-3 py-1 text-xs ${s === "completed" ? "bg-chartreuse" : s === "disputed" ? "bg-red-100 text-red-800" : ACTIVE.includes(s) ? "bg-sage" : "bg-grey/60"}`}>{statusLabel[s]}</span>
);

export default function Exchanges() {
  const { userId } = useAuth(); const [tab, setTab] = useState<"active" | "past">("active");
  const q = useAsync(listExchanges, []);
  const rows = (q.data ?? []).filter((x) => (tab === "active") === ACTIVE.includes(x.status));
  return (
    <div className="container-dga max-w-4xl py-6">
      <p className="eyebrow text-charcoal/60">Your exchanges</p>
      <h1 className="mt-2 text-4xl">Time given and received.</h1>
      <div className="mt-5 flex gap-2">{(["active", "past"] as const).map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-full border px-5 py-2 text-sm capitalize ${tab === t ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{t}</button>)}</div>
      <div className="mt-6 grid gap-3">
        {q.status === "loading" && <Loading />}{q.status === "error" && <ErrorNote msg={q.error} retry={q.reload} />}
        {q.status === "ready" && rows.length === 0 && <Empty title={tab === "active" ? "No active exchanges." : "Nothing here yet."} body="Request a skill or offer your help to start your first exchange." to="/discover" cta="Discover skills" />}
        {rows.map((x) => { const giving = x.providerId === userId; const other = giving ? x.requesterName : x.providerName; return (
          <Link key={x.id} to={`/exchanges/${x.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-paper p-5 ring-1 ring-grey transition hover:ring-charcoal">
            <div><p className="text-xl font-serif">{x.title}</p><p className="eyebrow mt-1 text-charcoal/60">{giving ? "You give" : "You receive"} · with {other} · {fmtDate(x.createdAt)}</p></div>
            <div className="flex items-center gap-3"><span className="font-mono text-sm">{giving ? "+" : "−"}{plural(x.credits)}</span><Badge s={x.status} /></div>
          </Link>); })}
      </div>
    </div>
  );
}
