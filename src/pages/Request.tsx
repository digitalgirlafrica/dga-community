import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories } from "../lib/categories";
import { HoursStepper } from "../components/HoursStepper";
import { useAuth } from "../contexts/AuthContext";
import { createRequest } from "../services/api";
import { friendly } from "../lib/errors";
import { creditsForMinutes, plural } from "../lib/credits";

export default function Request() {
  const { session, userId, configured } = useAuth(); const nav = useNavigate();
  const [title, setTitle] = useState(""); const [need, setNeed] = useState(""); const [category, setCategory] = useState(""); const [minutes, setMinutes] = useState(60);
  const [gate, setGate] = useState(false); const [tried, setTried] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const valid = title.trim().length >= 3 && need.trim().length >= 10 && category !== "";
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setTried(true); if (!valid) return;
    if (!session || !userId) return setGate(true);
    setBusy(true); setErr("");
    try { await createRequest({ requesterId: userId, title: title.trim(), description: need.trim(), category, minutes }); nav("/community"); }
    catch (e2) { setErr(friendly(e2)); setBusy(false); }
  }
  return (
    <form noValidate className="container-dga max-w-xl py-6" onSubmit={submit}>
      <p className="eyebrow text-charcoal/60">Use credits</p>
      <h1 className="mt-2 text-4xl">Request support</h1>
      <p className="mt-2 text-sm text-charcoal/70">Tell the community what you're working on. A member who can help will offer their time.</p>
      <label className="mt-6 block text-sm font-medium">Short title<input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. Feedback on my funding pitch" />
        {tried && title.trim().length < 3 && <span role="alert" className="mt-1 block text-sm text-red-700">Add a short title.</span>}</label>
      <label className="mt-6 block text-sm font-medium">What do you need help with?<textarea className={field} rows={4} maxLength={1000} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="Say a little about your idea and what would help" />
        {tried && need.trim().length < 10 && <span role="alert" className="mt-1 block text-sm text-red-700">Please describe it in at least 10 characters.</span>}</label>
      <fieldset className="mt-6"><legend className="text-sm font-medium">Skill category</legend>
        <div className="mt-2 flex flex-wrap gap-2">{categories.map((c) => <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={`rounded-full border px-4 py-2 text-sm ${category === c ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>)}</div>
        {tried && !category && <span role="alert" className="mt-1 block text-sm text-red-700">Choose a category.</span>}</fieldset>
      <div className="mt-6"><div className="mb-2 text-sm font-medium">Estimated time needed</div><HoursStepper value={minutes} onChange={setMinutes} />
        <p className="mt-2 text-sm text-charcoal/60">Whoever helps will earn {plural(creditsForMinutes(minutes))} from you once you confirm the work is done.</p></div>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <div className="sticky bottom-24 mt-8 md:bottom-4"><button type="submit" disabled={busy} className="btn-primary w-full justify-center !py-4 text-base disabled:opacity-50">{busy ? "Posting…" : "Post my request"}</button></div>
      {gate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center">
          <div className="w-full animate-[sheet_.2s_ease-out] rounded-t-3xl bg-ivory p-6 pb-10 md:max-w-md md:rounded-3xl">
            <h2 className="text-2xl">{configured ? "Join or log in to post" : "Accounts aren't connected yet"}</h2>
            <p className="mt-2 text-sm text-charcoal/75">{configured ? "Members start with zero credits, so offering a skill first is the quickest way to build a balance." : "Nothing can be posted until this site is linked to the member database."}</p>
            {configured && <><Link to="/join" className="btn-primary mt-6 w-full justify-center">Join the community</Link><Link to="/login" state={{ from: "/request" }} className="btn-ghost mt-3 w-full justify-center">Log in</Link></>}
            <button type="button" onClick={() => setGate(false)} className="btn-ghost mt-3 w-full justify-center">Keep editing</button>
          </div>
        </div>)}
    </form>
  );
}
