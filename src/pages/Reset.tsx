import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { friendly } from "../lib/errors";

export default function Reset() {
  const nav = useNavigate(); const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!supabase || pw.length < 8) return; setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw }); setBusy(false);
    if (error) setErr(friendly(error)); else nav("/");
  }
  return (
    <form onSubmit={submit} className="container-dga max-w-md py-8">
      <h1 className="text-4xl">Choose a new password</h1>
      <label className="mt-6 block text-sm font-medium">New password (8+ characters)
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 outline-none focus:border-charcoal" autoComplete="new-password" /></label>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <button disabled={pw.length < 8 || busy} className="btn-primary mt-6 w-full justify-center !py-4 disabled:opacity-40">Save password</button>
    </form>
  );
}
