import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories } from "../lib/categories";
import { HoursStepper } from "../components/HoursStepper";
import { useAuth } from "../contexts/AuthContext";
import { createService } from "../services/api";
import { friendly } from "../lib/errors";
import { creditsForMinutes, plural } from "../lib/credits";

const DRAFT = "dga.draft.share";
export default function Share() {
  const { session, userId, configured, refresh } = useAuth(); const nav = useNavigate();
  const [title, setTitle] = useState(""); const [category, setCategory] = useState<string>(""); const [desc, setDesc] = useState("");
  const [minutes, setMinutes] = useState(60); const [remote, setRemote] = useState(true);
  const [gate, setGate] = useState(false); const [tried, setTried] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const titleOk = title.trim().length >= 3; const valid = titleOk && category !== "";
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";

  useEffect(() => { try { const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null"); if (d) { setTitle(d.title); setCategory(d.category); setDesc(d.desc); setMinutes(d.minutes); setRemote(d.remote); } } catch { /* ignore */ } }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setTried(true); if (!valid) return;
    if (!session || !userId) { try { sessionStorage.setItem(DRAFT, JSON.stringify({ title, category, desc, minutes, remote })); } catch { /* ignore */ } setGate(true); return; }
    setBusy(true); setErr("");
    try { await createService({ providerId: userId, title: title.trim(), category, description: desc.trim(), minutes, remote }); sessionStorage.removeItem(DRAFT); await refresh(); nav("/profile"); }
    catch (e2) { setErr(friendly(e2)); setBusy(false); }
  }
  return (
    <form noValidate className="container-dga max-w-xl py-6" onSubmit={submit}>
      <p className="eyebrow text-charcoal/60">Give time, earn credits</p>
      <h1 className="mt-2 text-4xl">Share a skill</h1>
      <p className="mt-2 text-sm text-charcoal/70">What are you good at? Someone in this community might need exactly what you know.</p>
      <label className="mt-6 block text-sm font-medium">What can you offer?
        <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Brand identity consultation" maxLength={80} aria-invalid={tried && !titleOk} />
        {tried && !titleOk && <span role="alert" className="mt-1 block text-sm text-red-700">Give your skill a title of at least 3 characters.</span>}</label>
      <fieldset className="mt-6"><legend className="text-sm font-medium">Skill category</legend>
        <div className="mt-2 flex flex-wrap gap-2">{categories.map((c) => <button type="button" key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={`rounded-full border px-4 py-2 text-sm transition ${category === c ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>)}</div>
        {tried && !category && <span role="alert" className="mt-1 block text-sm text-red-700">Choose a category.</span>}</fieldset>
      {category === "Finance & legal" && <p className="mt-3 rounded-2xl bg-sage/60 p-3 text-sm">Regulated advice may only be offered by appropriately qualified members. Offer general information unless you hold the relevant qualification.</p>}
      <div className="mt-6"><div className="mb-2 text-sm font-medium">Estimated time</div><HoursStepper value={minutes} onChange={setMinutes} />
        <p className="mt-2 text-sm text-charcoal/60">You'll earn {plural(creditsForMinutes(minutes))} when someone confirms the work is done.</p></div>
      <label className="mt-6 block text-sm font-medium">Deliverables <span className="text-charcoal/50">(optional)</span>
        <textarea className={field} rows={3} maxLength={1000} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What will someone walk away with?" /></label>
      <div className="mt-6 grid grid-cols-2 gap-2 rounded-full bg-paper p-1 ring-1 ring-grey">{[true, false].map((r) => <button type="button" key={String(r)} aria-pressed={remote === r} onClick={() => setRemote(r)} className={`rounded-full py-2 text-sm ${remote === r ? "bg-charcoal text-ivory" : ""}`}>{r ? "Remote" : "In person"}</button>)}</div>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <div className="sticky bottom-24 mt-8 md:bottom-4"><button type="submit" disabled={busy} className="btn-primary w-full justify-center !py-4 text-base disabled:opacity-50">{busy ? "Publishing…" : "Publish my skill"}</button></div>
      {gate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center">
          <div className="w-full animate-[sheet_.2s_ease-out] rounded-t-3xl bg-ivory p-6 pb-10 md:max-w-md md:rounded-3xl">
            <h2 className="text-2xl">{configured ? "Join or log in to publish" : "Accounts aren't connected yet"}</h2>
            <p className="mt-2 text-sm text-charcoal/75">{configured ? `"${title}" is saved on this device. Once you're in, come back to this page and it will be waiting.` : "This version isn't linked to the member database yet, so nothing can be published."}</p>
            {configured && <><Link to="/join" className="btn-primary mt-6 w-full justify-center">Join the community</Link><Link to="/login" state={{ from: "/share" }} className="btn-ghost mt-3 w-full justify-center">Log in</Link></>}
            <button type="button" onClick={() => setGate(false)} className="btn-ghost mt-3 w-full justify-center">Keep editing</button>
          </div>
        </div>)}
    </form>
  );
}
