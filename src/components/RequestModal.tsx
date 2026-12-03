import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import type { CommunityRequest, Service } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { createExchange } from "../services/api";
import { friendly } from "../lib/errors";
import { creditsForMinutes, formatDuration, plural } from "../lib/credits";
import { HoursStepper } from "./HoursStepper";

/** Starts an exchange: either requesting a member's service, or offering to help with a community request. */
export function RequestModal({ service, request, onClose }: { service?: Service; request?: CommunityRequest; onClose: () => void }) {
  const { session, userId, wallet, refresh } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const base = service?.minutes ?? request!.minutes;
  const [minutes, setMinutes] = useState(base); const [scope, setScope] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const credits = creditsForMinutes(minutes);
  const spending = Boolean(service);                                   // requesting a service spends credits; helping earns them
  const short = spending ? credits - wallet.available : 0;
  const self = (service?.providerId ?? request?.requesterId) === userId;
  const other = service?.providerName ?? request!.requesterName;

  async function go() {
    if (!session) return nav("/login", { state: { from: loc.pathname + loc.search } });
    setBusy(true); setErr("");
    try { const id = await createExchange(service?.id ?? null, request?.id ?? null, scope.trim(), minutes); await refresh(); nav(`/exchanges/${id}`); }
    catch (e) { setErr(friendly(e)); setBusy(false); }
  }
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center" onClick={onClose}>
      <div className="max-h-[90vh] w-full animate-[sheet_.2s_ease-out] overflow-y-auto rounded-t-3xl bg-ivory p-6 pb-[calc(2rem+env(safe-area-inset-bottom))] md:max-w-lg md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-charcoal/60">{spending ? "Request this skill" : "Offer your help"}</p><h2 className="mt-1 text-3xl leading-tight">{service?.title ?? request!.title}</h2><p className="mt-1 text-sm text-charcoal/60">with {other}</p></div>
          <button aria-label="Close" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full active:bg-sage"><X size={20} /></button></div>
        <div className="mt-5"><div className="mb-2 text-sm font-medium">Time</div><HoursStepper value={minutes} onChange={setMinutes} /></div>
        <label className="mt-5 block text-sm font-medium">Message {spending ? `for ${other}` : "to them"} <span className="text-charcoal/50">(optional)</span>
          <textarea rows={3} value={scope} onChange={(e) => setScope(e.target.value)} maxLength={1000} placeholder="What would you like to cover? Any timing that suits you?" className="mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 outline-none focus:border-charcoal" /></label>
        <p className="mt-4 text-sm text-charcoal/75">{spending ? <>This will use <b>{plural(credits)}</b> ({formatDuration(minutes)}). Credits are only held once {other} accepts, and only transferred when you confirm the work is done.</> : <>You'll earn <b>{plural(credits)}</b> once the work is delivered and confirmed.</>}</p>
        {self && <p role="alert" className="mt-3 text-sm text-red-700">This is your own listing.</p>}
        {session && spending && short > 0 && <p role="alert" className="mt-3 rounded-2xl bg-sage/60 p-3 text-sm">You need {plural(short)} more to request this. <Link to="/share" onClick={onClose} className="underline">Offer a skill</Link> to start earning.</p>}
        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
        <button onClick={go} disabled={busy || self || (Boolean(session) && short > 0)} className="btn-primary mt-5 w-full justify-center !py-4 disabled:opacity-40">{!session ? "Log in to continue" : busy ? "Sending…" : spending ? "Send request" : "Offer to help"}</button>
      </div>
    </div>
  );
}
