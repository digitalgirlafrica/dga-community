import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { deleteMyAccount } from "../services/api";
import { friendly } from "../lib/errors";

export default function Settings() {
  const { session, signOut } = useAuth(); const [confirm, setConfirm] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function del() { setBusy(true); setErr(""); try { await deleteMyAccount(); await signOut(); } catch (e) { setErr(friendly(e)); setBusy(false); } }
  return (
    <div className="container-dga max-w-xl py-6">
      <p className="eyebrow text-charcoal/60">Settings</p><h1 className="mt-2 text-4xl">Your account</h1>
      <p className="mt-2 text-sm text-charcoal/70">Signed in as {session?.user.email}</p>
      <button onClick={signOut} className="btn-ghost mt-6">Log out</button>
      <section className="mt-10 rounded-3xl bg-paper p-6 ring-1 ring-grey">
        <h2 className="text-2xl">Delete my account</h2>
        <p className="mt-2 text-sm text-charcoal/75">Your profile is anonymised and your listings are archived. Credit records are kept for the community's audit trail but are no longer linked to your name. You must finish or cancel open exchanges first.</p>
        <label className="mt-4 block text-sm font-medium">Type DELETE to confirm<input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 w-full rounded-2xl border border-grey bg-ivory px-4 py-3" /></label>
        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
        <button disabled={confirm !== "DELETE" || busy} onClick={del} className="btn mt-4 bg-red-700 text-white disabled:opacity-40">Delete my account</button>
      </section>
    </div>
  );
}
