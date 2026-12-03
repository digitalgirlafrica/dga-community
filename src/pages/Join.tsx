import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { friendly } from "../lib/errors";
import { useAuth } from "../contexts/AuthContext";
import { NotConfigured } from "../components/ui";
import { countries, timezone } from "../lib/countries";

export default function Join() {
  const { configured, session } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", country: "", agree: false });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [sent, setSent] = useState(false);
  if (!configured) return <NotConfigured />;
  if (session) return <Navigate to="/welcome" replace />;
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";
  const valid = f.name.trim().length >= 2 && /\S+@\S+\.\S+/.test(f.email) && f.password.length >= 8 && f.agree;

  async function submit(e: FormEvent) {
    e.preventDefault(); if (!valid || !supabase) return;
    setBusy(true); setErr("");
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(), password: f.password,
      options: { emailRedirectTo: window.location.origin + window.location.pathname,
        data: { display_name: f.name.trim(), country: f.country || null, timezone: timezone() } },
    });
    setBusy(false);
    if (error) return setErr(friendly(error));
    if (data.session) nav("/welcome"); else setSent(true);
  }
  if (sent) return (
    <div className="container-dga max-w-md py-16">
      <p className="eyebrow text-charcoal/60">One more step</p>
      <h1 className="mt-2 text-4xl">Check your email.</h1>
      <p className="mt-3 text-charcoal/75">We've sent a verification link to <b>{f.email}</b>. Open it to confirm your account, then log in to finish setting up your profile.</p>
      <Link to="/login" className="btn-primary mt-6">Go to log in</Link>
    </div>
  );
  return (
    <form onSubmit={submit} className="container-dga max-w-md py-8">
      <p className="eyebrow text-charcoal/60">Welcome to your community</p>
      <h1 className="mt-2 text-4xl">Join DGA Community</h1>
      <p className="mt-2 text-sm text-charcoal/70">Free to join. Exchange time, not money. You start with zero credits and earn them by sharing what you know.</p>
      <label className="mt-6 block text-sm font-medium">Your name<input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={60} /></label>
      <label className="mt-4 block text-sm font-medium">Email<input type="email" className={field} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
      <label className="mt-4 block text-sm font-medium">Password <span className="text-charcoal/50">(8+ characters)</span><input type="password" className={field} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></label>
      <label className="mt-4 block text-sm font-medium">Country<input list="countries" className={field} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} placeholder="Start typing" /></label>
      <datalist id="countries">{countries.map((c) => <option key={c} value={c} />)}</datalist>
      <label className="mt-5 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} />
        <span>I agree to the <Link to="/guidelines" className="underline">community guidelines</Link>.</span></label>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <button disabled={!valid || busy} className="btn-primary mt-6 w-full justify-center !py-4 text-base disabled:opacity-40">{busy ? "Creating your account…" : "Join the community"}</button>
      <p className="mt-4 text-center text-sm">Already a member? <Link to="/login" className="underline">Log in</Link></p>
    </form>
  );
}
