import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../lib/categories";
import { HoursStepper } from "../components/HoursStepper";

export default function Share() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("");
  const [desc, setDesc] = useState("");
  const [minutes, setMinutes] = useState(60);
  const [remote, setRemote] = useState(true);
  const [gate, setGate] = useState(false);
  const [tried, setTried] = useState(false);
  const titleOk = title.trim().length >= 3;
  const valid = titleOk && category !== "";
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";

  return (
    <form noValidate className="container-dga max-w-xl py-6" onSubmit={(e) => { e.preventDefault(); setTried(true); if (valid) setGate(true); }}>
      <p className="eyebrow text-charcoal/60">Give time, earn credits</p>
      <h1 className="mt-2 text-4xl">Share a skill</h1>
      <p className="mt-2 text-sm text-charcoal/70">What are you good at? Someone in this community might need exactly what you know.</p>

      <label className="mt-6 block text-sm font-medium">What can you offer?
        <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Brand identity consultation" maxLength={80} aria-invalid={tried && !titleOk} />
        {tried && !titleOk && <span role="alert" className="mt-1 block text-sm text-red-700">Give your skill a title of at least 3 characters.</span>}
      </label>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">Skill category</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {categories.map((c) => <button type="button" key={c} onClick={() => setCategory(c)} aria-pressed={category === c}
            className={`rounded-full border px-4 py-2 text-sm transition ${category === c ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>)}
        </div>
        {tried && !category && <span role="alert" className="mt-1 block text-sm text-red-700">Choose a category.</span>}
      </fieldset>

      <div className="mt-6"><div className="mb-2 text-sm font-medium">Estimated time</div><HoursStepper value={minutes} onChange={setMinutes} /></div>

      <label className="mt-6 block text-sm font-medium">Deliverables <span className="text-charcoal/50">(optional)</span>
        <textarea className={field} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What will someone walk away with?" />
      </label>

      <div className="mt-6 grid grid-cols-2 gap-2 rounded-full bg-paper p-1 ring-1 ring-grey">
        {[true, false].map((r) => <button type="button" key={String(r)} aria-pressed={remote === r} onClick={() => setRemote(r)} className={`rounded-full py-2 text-sm ${remote === r ? "bg-charcoal text-ivory" : ""}`}>{r ? "Remote" : "In person"}</button>)}
      </div>

      <div className="sticky bottom-24 mt-8 md:bottom-4">
        <button type="submit" className="btn-primary w-full justify-center !py-4 text-base">Publish my skill</button>
      </div>

      {gate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center">
          <div className="w-full animate-[sheet_.2s_ease-out] rounded-t-3xl bg-ivory p-6 pb-10 md:max-w-md md:rounded-3xl">
            <h2 className="text-2xl">Join to publish your skill</h2>
            <p className="mt-2 text-sm text-charcoal/75">"{title}" is ready. Member accounts and publishing open in the next build phase, so nothing has been saved yet.</p>
            <Link to="/welcome" className="btn-primary mt-6 w-full justify-center">Join the community</Link>
            <button type="button" onClick={() => setGate(false)} className="btn-ghost mt-3 w-full justify-center">Keep editing</button>
          </div>
        </div>
      )}
    </form>
  );
}
