import { useState } from "react";
import { adminCounts, adminDisputes, adminGrant, adminLedger, adminMembers, adminMemberStatus, adminResolve, adminServiceStatus, adminServices, listExchanges } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { friendly } from "../lib/errors";
import { Avatar, ErrorNote, Loading, fmtDate, fmtTime } from "../components/ui";
import { Badge } from "./Exchanges";
import { formatDuration, plural } from "../lib/credits";

const tabs = ["Overview", "Members", "Services", "Exchanges", "Ledger", "Disputes"] as const;
export default function Admin() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  return (
    <div className="container-dga py-6">
      <p className="eyebrow text-charcoal/60">Administration</p><h1 className="mt-2 text-4xl">Community admin</h1>
      <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">{tabs.map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`whitespace-nowrap rounded-full border px-5 py-2 text-sm ${tab === t ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{t}</button>)}</div>
      <div className="mt-6">{tab === "Overview" && <Overview />}{tab === "Members" && <Members />}{tab === "Services" && <Services />}{tab === "Exchanges" && <Exchanges />}{tab === "Ledger" && <Ledger />}{tab === "Disputes" && <Disputes />}</div>
    </div>
  );
}
function Wrap<T>({ q, children }: { q: ReturnType<typeof useAsync<T>>; children: (d: T) => React.ReactNode }) {
  if (q.status === "loading") return <Loading />; if (q.status === "error") return <ErrorNote msg={q.error} retry={q.reload} />; return <>{children(q.data as T)}</>;
}
function Overview() {
  const q = useAsync(adminCounts, []);
  return <Wrap q={q}>{(c) => (<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {[["Members", c.members], ["Active skills", c.services], ["Open requests", c.requests], ["Exchanges", c.exchanges], ["Completed", c.completed], ["Hours exchanged", c.hoursExchanged], ["Open disputes", c.disputes]].map(([l, v]) => (
      <div key={String(l)} className="rounded-3xl bg-paper p-5 ring-1 ring-grey"><div className="font-mono text-3xl">{v}</div><div className="eyebrow mt-1 text-charcoal/60">{l}</div></div>))}
    <p className="col-span-2 text-sm text-charcoal/70 md:col-span-4">Collective time unlocked: {c.hoursExchanged} hours of expertise exchanged so far.</p></div>)}</Wrap>;
}
function Members() {
  const q = useAsync(adminMembers, []); const [amount, setAmount] = useState<Record<string, string>>({}); const [msg, setMsg] = useState("");
  async function run(fn: () => Promise<unknown>, ok: string) { setMsg(""); try { await fn(); setMsg(ok); q.reload(); } catch (e) { setMsg(friendly(e)); } }
  return <Wrap q={q}>{(m) => (<div className="grid gap-3">{msg && <p role="status" className="text-sm">{msg}</p>}
    {m.map((p) => (<div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-paper p-4 ring-1 ring-grey"><Avatar name={p.displayName} /><div className="min-w-[160px] flex-1"><p className="font-medium">{p.displayName}</p><p className="eyebrow text-charcoal/60">{p.country ?? "—"} · joined {fmtDate(p.createdAt)} · {p.status}</p></div>
      <input aria-label={`Credits to grant ${p.displayName}`} inputMode="numeric" value={amount[p.id] ?? ""} onChange={(e) => setAmount({ ...amount, [p.id]: e.target.value.replace(/\D/g, "") })} placeholder="Credits" className="w-24 rounded-full border border-grey bg-ivory px-3 py-2 text-sm" />
      <button disabled={!amount[p.id]} onClick={() => run(() => adminGrant(p.id, Number(amount[p.id]), "founding member"), `Granted ${amount[p.id]} credits to ${p.displayName}.`)} className="btn-ghost !px-4 !py-2 disabled:opacity-40">Grant</button>
      {p.status !== "deleted" && <button onClick={() => run(() => adminMemberStatus(p.id, p.status === "active" ? "suspended" : "active"), `${p.displayName} is now ${p.status === "active" ? "suspended" : "active"}.`)} className="btn-ghost !px-4 !py-2">{p.status === "active" ? "Suspend" : "Reinstate"}</button>}</div>))}</div>)}</Wrap>;
}
function Services() {
  const q = useAsync(adminServices, []);
  return <Wrap q={q}>{(s) => (<div className="grid gap-3 md:grid-cols-2">{s.length === 0 && <p className="text-sm text-charcoal/70">No services yet.</p>}{s.map((x) => (
    <div key={x.id} className="rounded-2xl bg-paper p-4 ring-1 ring-grey"><p className="font-medium">{x.title}</p><p className="eyebrow mt-1 text-charcoal/60">{x.provider} · {x.category} · {formatDuration(x.minutes)} · {x.status}</p>
      <button onClick={async () => { await adminServiceStatus(x.id, x.status === "removed" ? "active" : "removed"); q.reload(); }} className="mt-3 text-sm underline">{x.status === "removed" ? "Restore" : "Remove"}</button></div>))}</div>)}</Wrap>;
}
function Exchanges() {
  const q = useAsync(listExchanges, []);
  return <Wrap q={q}>{(x) => (<div className="grid gap-3">{x.length === 0 && <p className="text-sm text-charcoal/70">No exchanges yet.</p>}{x.map((e) => (
    <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper p-4 ring-1 ring-grey"><div><p className="font-medium">{e.title}</p><p className="eyebrow text-charcoal/60">{e.providerName} → {e.requesterName} · {fmtDate(e.createdAt)}</p></div><div className="flex items-center gap-3"><span className="font-mono text-sm">{plural(e.credits)}</span><Badge s={e.status} /></div></div>))}</div>)}</Wrap>;
}
function Ledger() {
  const q = useAsync(adminLedger, []);
  return <Wrap q={q}>{(t) => (<div className="overflow-x-auto rounded-2xl ring-1 ring-grey"><table className="w-full min-w-[560px] bg-paper text-left text-sm"><thead className="eyebrow text-charcoal/60"><tr><th className="p-3">When</th><th className="p-3">Type</th><th className="p-3">Credits</th><th className="p-3">Description</th></tr></thead>
    <tbody>{t.length === 0 && <tr><td colSpan={4} className="p-4 text-charcoal/70">No ledger entries yet.</td></tr>}{t.map((r) => <tr key={r.id} className="border-t border-grey"><td className="p-3 whitespace-nowrap">{fmtTime(r.createdAt)}</td><td className="p-3 font-mono">{r.type}</td><td className="p-3 font-mono">{r.amount}</td><td className="p-3">{r.description}</td></tr>)}</tbody></table></div>)}</Wrap>;
}
function Disputes() {
  const q = useAsync(adminDisputes, []); const [note, setNote] = useState<Record<string, string>>({}); const [err, setErr] = useState("");
  async function resolve(id: string, o: "pay_provider" | "refund_requester") { setErr(""); try { await adminResolve(id, o, note[id] ?? ""); q.reload(); } catch (e) { setErr(friendly(e)); } }
  return <Wrap q={q}>{(d) => (<div className="grid gap-3">{err && <p role="alert" className="text-sm text-red-700">{err}</p>}{d.length === 0 && <p className="text-sm text-charcoal/70">No disputes.</p>}{d.map((x) => (
    <div key={x.id} className="rounded-2xl bg-paper p-4 ring-1 ring-grey"><p className="font-medium">{x.title} · {plural(x.credits)}</p><p className="eyebrow text-charcoal/60">{fmtTime(x.createdAt)} · {x.status}{x.outcome ? ` · ${x.outcome}` : ""}</p><p className="mt-2 text-sm">{x.reason}</p>
      {x.status === "open" ? (<div className="mt-3 grid gap-2"><input value={note[x.id] ?? ""} onChange={(e) => setNote({ ...note, [x.id]: e.target.value })} placeholder="Resolution note" className="rounded-full border border-grey bg-ivory px-4 py-2 text-sm" />
        <div className="flex flex-wrap gap-2"><button onClick={() => resolve(x.id, "pay_provider")} className="btn-primary !px-4 !py-2">Pay the provider</button><button onClick={() => resolve(x.id, "refund_requester")} className="btn-ghost !px-4 !py-2">Refund the requester</button></div></div>)
        : x.note && <p className="mt-2 text-sm text-charcoal/70">Note: {x.note}</p>}</div>))}</div>)}</Wrap>;
}
