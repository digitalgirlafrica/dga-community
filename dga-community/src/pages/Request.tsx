import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../lib/categories";
import { HoursStepper } from "../components/HoursStepper";

export default function Request() {
  const [need, setNeed] = useState("");
  const [category, setCategory] = useState("");
  const [minutes, setMinutes] = useState(60);
  const [gate, setGate] = useState(false);
  const [tried, setTried] = useState(false);
  const valid = need.trim().length >= 10 && category !== "";
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";
  return (
    <form noValidate className="container-dga max-w-xl py-6" onSubmit={(e) => { e.preventDefault(); setTried(true); if (valid) setGate(true); }}>
      <p className="eyebrow text-charcoal/60">Use credits</p>
      <h1 className="mt-2 text-4xl">Request support</h1>
      <p className="mt-2 text-sm text-charcoal/70">Tell the community what you're working on. A member who can help will offer their time.</p>
      <label className="mt-6 block text-sm font-medium">What do you need help with?
        <textarea className={field} rows={4} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="e.g. I'd like feedback on my business plan before a funding pitch" />
        {tried && need.trim().length < 10 && <span role="alert" className="mt-1 block text-sm text-red-700">Please describe it in at least 10 characters.</span>}
      </label>
      <fieldset className="mt-6"><legend className="text-sm font-medium">Skill category</legend>
        <div className="mt-2 flex flex-wrap gap-2">{categories.map((c) => <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)}
          className={`rounded-full border px-4 py-2 text-sm ${category === c ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>)}</div>
        {tried && !category && <span role="alert" className="mt-1 block text-sm text-red-700">Choose a category.</span>}
      </fieldset>
      <div className="mt-6"><div className="mb-2 text-sm font-medium">Estimated time needed</div><HoursStepper value={minutes} onChange={setMinutes} /></div>
      <div className="sticky bottom-24 mt-8 md:bottom-4"><button type="submit" className="btn-primary w-full justify-center !py-4 text-base">Post my request</button></div>
      {gate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center">
          <div className="w-full animate-[sheet_.2s_ease-out] rounded-t-3xl bg-ivory p-6 pb-10 md:max-w-md md:rounded-3xl">
            <h2 className="text-2xl">Join to post your request</h2>
            <p className="mt-2 text-sm text-charcoal/75">Member accounts open in the next build phase, so nothing has been saved yet. Members start with zero credits, so offering a skill first is the quickest way to build a balance.</p>
            <Link to="/welcome" className="btn-primary mt-6 w-full justify-center">Join the community</Link>
            <button type="button" onClick={() => setGate(false)} className="btn-ghost mt-3 w-full justify-center">Keep editing</button>
          </div>
        </div>
      )}
    </form>
  );
}
