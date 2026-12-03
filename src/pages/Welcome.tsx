import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { categories } from "../lib/categories";
import { loadOnboarding, saveOnboarding } from "../lib/onboarding";
import { useAuth } from "../contexts/AuthContext";
import { updateProfile } from "../services/api";
import { friendly } from "../lib/errors";

type Key = "offer" | "need" | "interests";
const groups: { key: Key; title: string; hint: string }[] = [
  { key: "offer", title: "Skills I can share", hint: "What could you help someone with?" },
  { key: "need", title: "Support I might need", hint: "Where would an extra pair of hands help?" },
  { key: "interests", title: "Interests and expertise", hint: "What do you love to explore?" },
];

export default function Welcome() {
  const nav = useNavigate(); const { session, userId, refresh } = useAuth(); const [err, setErr] = useState("");
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState(() => loadOnboarding());
  const toggle = (k: Key, c: string) => setSel((s) => ({ ...s, [k]: s[k].includes(c) ? s[k].filter((x) => x !== c) : [...s[k], c] }));
  const finish = async () => {
    saveOnboarding({ ...sel, done: true });
    if (session && userId) {
      try { await updateProfile(userId, { skills: sel.offer, needs: sel.need, interests: sel.interests, onboarded: true }); await refresh(); nav("/"); }
      catch (e) { setErr(friendly(e)); }
    } else nav("/join");
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory pt-[env(safe-area-inset-top)]">
      <div className="container-dga flex h-14 max-w-xl items-center justify-between">
        <button aria-label="Back" onClick={() => (step ? setStep(step - 1) : nav("/"))} className="grid h-10 w-10 place-items-center rounded-full active:bg-sage"><ArrowLeft size={20} /></button>
        <div className="flex gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label="Onboarding progress">
          {[0, 1, 2].map((i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-8 bg-charcoal" : i < step ? "w-4 bg-charcoal" : "w-4 bg-grey"}`} />)}
        </div>
        <button onClick={() => (session ? nav("/") : nav("/join"))} className="eyebrow px-2 py-2">Skip</button>
      </div>

      <div key={step} className="container-dga max-w-xl flex-1 animate-[fadeup_.3s_ease-out] pb-6 pt-8">
        {step === 0 && (<>
          <p className="eyebrow text-charcoal/60">Welcome to your community</p>
          <h1 className="mt-4 text-5xl leading-[1.05]">Welcome to a <em className="bg-chartreuse px-1.5 not-italic">different kind</em> of economy.</h1>
          <p className="mt-6 text-lg text-charcoal/80">DGA Community is a global, women-led space where we exchange skills, knowledge and time, without exchanging money.</p>
          <p className="mt-4 text-charcoal/70">You don't have to do it all yourself. There are women here who can help you bring your ideas to life, and you have something to give too.</p>
        </>)}
        {step === 1 && (<>
          <p className="eyebrow text-charcoal/60">How it works</p>
          <h1 className="mt-4 text-5xl leading-[1.05]">Your time is your currency.</h1>
          <ul className="mt-8 grid gap-3">
            {[["30 minutes = 1 credit", "Every 30 minutes you contribute earns one credit, whatever your profession."],
              ["Use credits with anyone", "Spend them to access another member's expertise."],
              ["Non-monetary", "Credits can't be bought, sold or turned into cash."],
              ["Start at zero", "Everyone begins with 0 credits and builds from the first exchange."]].map(([t, d]) => (
              <li key={t} className="rounded-2xl bg-paper p-4 ring-1 ring-grey"><b className="font-mono text-sm">{t}</b><p className="mt-1 text-sm text-charcoal/75">{d}</p></li>))}
          </ul>
        </>)}
        {step === 2 && (<>
          <p className="eyebrow text-charcoal/60">Get involved</p>
          <h1 className="text-4xl leading-[1.05] mt-4">What would you like to bring to the community?</h1>
          {groups.map((g) => (
            <fieldset key={g.key} className="mt-7">
              <legend className="font-serif text-xl">{g.title}</legend>
              <p className="text-sm text-charcoal/60">{g.hint}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((c) => <button type="button" key={c} aria-pressed={sel[g.key].includes(c)} onClick={() => toggle(g.key, c)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${sel[g.key].includes(c) ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{c}</button>)}
              </div>
            </fieldset>))}
          {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
          {!session && <p className="eyebrow mt-6 text-charcoal/50">Next, create your free account. Your choices are kept for you.</p>}
        </>)}
      </div>

      <div className="sticky bottom-0 border-t border-grey bg-ivory/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-xl">
          {step < 2
            ? <button onClick={() => setStep(step + 1)} className="btn-primary w-full justify-center !py-4 text-base">Continue <ArrowRight size={16} /></button>
            : <button onClick={finish} className="btn-primary w-full justify-center !py-4 text-base">{session ? "Enter the community" : "Create my account"}</button>}
          {!session && <p className="mt-3 text-center text-xs text-charcoal/60">Already a member? <Link to="/login" className="underline">Log in</Link></p>}
        </div>
      </div>
    </div>
  );
}
