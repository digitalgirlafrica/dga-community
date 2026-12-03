import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { friendly } from "../lib/errors";
import { useAuth } from "../contexts/AuthContext";
import { NotConfigured } from "../components/ui";

export default function Login() {
  const { configured, session } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const from = (loc.state as any)?.from ?? "/";
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [info, setInfo] = useState("");
  if (!configured) return <NotConfigured />;
  if (session) return <Navigate to={from} replace />;
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";

  async function submit(e: FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setErr(""); setInfo("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false); if (error) setErr(friendly(error)); else nav(from, { replace: true });
  }
  async function forgot() {
    if (!supabase || !/\S+@\S+\.\S+/.test(email)) return setErr("Enter your email above first.");
    setErr(""); const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + window.location.pathname });
    if (error) setErr(friendly(error)); else setInfo("If that email has an account, a reset link is on its way.");
  }
  return (
    <form onSubmit={submit} className="container-dga max-w-md py-8">
      <p className="eyebrow text-charcoal/60">Welcome back</p>
      <h1 className="mt-2 text-4xl">Log in</h1>
      <label className="mt-6 block text-sm font-medium">Email<input type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <label className="mt-4 block text-sm font-medium">Password<input type="password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      {info && <p role="status" className="mt-4 text-sm">{info}</p>}
      <button disabled={busy || !email || !password} className="btn-primary mt-6 w-full justify-center !py-4 text-base disabled:opacity-40">{busy ? "Logging in…" : "Log in"}</button>
      <button type="button" onClick={forgot} className="mt-4 block w-full text-center text-sm underline">Forgot your password?</button>
      <p className="mt-4 text-center text-sm">New here? <Link to="/join" className="underline">Join the community</Link></p>
    </form>
  );
}
