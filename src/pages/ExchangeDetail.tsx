import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { createReview, exchangeAction, getExchange, listMessages, myReviewFor, raiseDispute, sendMessage } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../contexts/AuthContext";
import { friendly } from "../lib/errors";
import { ErrorNote, Loading, fmtTime } from "../components/ui";
import { plural } from "../lib/credits";
import { Badge } from "./Exchanges";

export default function ExchangeDetail() {
  const { id } = useParams(); const { userId, refresh } = useAuth();
  const q = useAsync(async () => { const x = await getExchange(id!); return x ? { x, reviewed: await myReviewFor(id!, userId!) } : null; }, [id, userId]);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [dispute, setDispute] = useState(false); const [reason, setReason] = useState("");
  const [rating, setRating] = useState(5); const [comment, setComment] = useState("");
  if (q.status === "loading") return <div className="container-dga py-8"><Loading /></div>;
  if (q.status === "error") return <div className="container-dga py-8"><ErrorNote msg={q.error} retry={q.reload} /></div>;
  if (!q.data) return <div className="container-dga py-16"><h1 className="text-4xl">Exchange not found.</h1><Link to="/exchanges" className="btn-ghost mt-6">Back to exchanges</Link></div>;
  const { x, reviewed } = q.data;
  const me = userId!; const iGive = x.providerId === me; const other = iGive ? x.requesterName : x.providerName; const otherId = iGive ? x.requesterId : x.providerId;
  const waitingOnMe = x.status === "requested" && x.initiatedBy !== me;

  async function act(fn: Parameters<typeof exchangeAction>[0]) {
    setBusy(true); setErr("");
    try { await exchangeAction(fn, x.id); await refresh(); q.reload(); } catch (e) { setErr(friendly(e)); } finally { setBusy(false); }
  }
  async function submitDispute(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await raiseDispute(x.id, reason.trim()); setDispute(false); await refresh(); q.reload(); } catch (e2) { setErr(friendly(e2)); } finally { setBusy(false); }
  }
  async function submitReview(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await createReview(x.id, me, otherId, rating, comment.trim()); q.reload(); } catch (e2) { setErr(friendly(e2)); } finally { setBusy(false); }
  }
  const btn = "btn-primary justify-center disabled:opacity-50"; const ghost = "btn-ghost justify-center disabled:opacity-50";
  const steps = ["requested", "accepted", "delivered", "completed"]; const at = steps.indexOf(x.status);

  return (
    <div className="container-dga max-w-6xl py-6">
      <Link to="/exchanges" className="eyebrow text-charcoal/60 underline">All exchanges</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-4xl leading-tight">{x.title}</h1>
        <p className="mt-1 text-sm text-charcoal/70">{iGive ? "You're giving time to" : "You're receiving time from"} <Link to={`/members/${otherId}`} className="underline">{other}</Link> · {plural(x.credits)}</p></div><Badge s={x.status} /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_3fr]">
        <section className="grid content-start gap-4">
          {at >= 0 && <ol className="grid grid-cols-4 gap-2 text-center">{steps.map((s, i) => <li key={s} className={`rounded-2xl p-2 text-xs ${i <= at ? "bg-chartreuse" : "bg-grey/50"}`}>{["Requested", "Accepted", "Delivered", "Done"][i]}</li>)}</ol>}
          {x.scope && <div className="rounded-2xl bg-paper p-4 text-sm ring-1 ring-grey"><p className="eyebrow mb-1 text-charcoal/60">Message</p>{x.scope}</div>}

          <div className="grid gap-3 rounded-3xl bg-paper p-5 ring-1 ring-grey">
            {x.status === "requested" && (waitingOnMe ? (<><p className="text-sm">{other} would like to exchange time with you. {iGive ? `You'll earn ${plural(x.credits)} when the work is confirmed.` : `Accepting holds ${plural(x.credits)} of your credits until the work is done.`}</p>
              <button disabled={busy} onClick={() => act("accept_exchange")} className={btn}>Accept</button><button disabled={busy} onClick={() => act("decline_exchange")} className={ghost}>Decline</button></>)
              : (<><p className="text-sm">Waiting for {other} to reply. No credits are held until they accept.</p><button disabled={busy} onClick={() => act("cancel_exchange")} className={ghost}>Cancel request</button></>))}
            {x.status === "accepted" && (<>
              <p className="text-sm">{iGive ? "Agree the details in the chat, do the work, then mark it delivered." : `${plural(x.credits)} are held for this exchange. ${other} will mark it delivered when ready.`}</p>
              {iGive && <button disabled={busy} onClick={() => act("mark_delivered")} className={btn}>Mark as delivered</button>}
              <button disabled={busy} onClick={() => act("cancel_exchange")} className={ghost}>Cancel exchange</button></>)}
            {x.status === "delivered" && (<>
              <p className="text-sm">{iGive ? "Marked as delivered. Waiting for confirmation." : `${other} says the work is done. Confirm to transfer ${plural(x.credits)}.`}</p>
              {!iGive && <button disabled={busy} onClick={() => act("confirm_completion")} className={btn}>Confirm and transfer credits</button>}</>)}
            {x.status === "completed" && <p className="text-sm">Completed {x.completedAt ? fmtTime(x.completedAt) : ""}. {iGive ? `You earned ${plural(x.credits)}.` : `${plural(x.credits)} used.`}</p>}
            {x.status === "disputed" && <p className="text-sm">A dispute is open. The credits stay held until a DGA administrator resolves it.</p>}
            {(x.status === "declined" || x.status === "cancelled") && <p className="text-sm">This exchange was {x.status}. Any held credits were released.</p>}
            {(x.status === "accepted" || x.status === "delivered") && !dispute && <button onClick={() => setDispute(true)} className="text-left text-sm underline">Something wrong? Raise a dispute</button>}
            {dispute && (<form onSubmit={submitDispute} className="grid gap-2"><label className="text-sm font-medium">What happened? <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="mt-1 w-full rounded-2xl border border-grey bg-ivory px-3 py-2" /></label>
              <button disabled={busy || reason.trim().length < 10} className={ghost}>Send to DGA</button><button type="button" onClick={() => setDispute(false)} className="text-sm underline">Never mind</button></form>)}
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
          </div>

          {x.status === "completed" && !reviewed && (<form onSubmit={submitReview} className="grid gap-3 rounded-3xl bg-paper p-5 ring-1 ring-grey"><p className="font-serif text-xl">How was it with {other}?</p>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)} className={`h-11 w-11 rounded-full text-lg ${n <= rating ? "bg-chartreuse" : "bg-grey/50"}`}>★</button>)}</div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={2} placeholder="A line for the community (optional)" className="w-full rounded-2xl border border-grey bg-ivory px-3 py-2" />
            <button disabled={busy} className={btn}>Leave review</button></form>)}
          {x.status === "completed" && reviewed && <p className="text-sm text-charcoal/70">Thanks, your review is in.</p>}
        </section>
        <Chat exchangeId={x.id} me={me} otherName={other} closed={x.status === "declined" || x.status === "cancelled"} />
      </div>
    </div>
  );
}

function Chat({ exchangeId, me, otherName, closed }: { exchangeId: string; me: string; otherName: string; closed: boolean }) {
  const { data, status, error, reload } = useAsync(() => listMessages(exchangeId), [exchangeId]);
  const [text, setText] = useState(""); const [err, setErr] = useState(""); const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible") reload(); }, 6000); return () => clearInterval(t); }, [reload]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [data?.length]);
  async function send(e: FormEvent) { e.preventDefault(); const b = text.trim(); if (!b) return; setText(""); setErr("");
    try { await sendMessage(exchangeId, me, b); reload(); } catch (e2) { setErr(friendly(e2)); setText(b); } }
  return (
    <section className="flex min-h-[360px] flex-col rounded-3xl bg-paper ring-1 ring-grey">
      <h2 className="border-b border-grey p-4 font-serif text-xl">Chat with {otherName}</h2>
      <div className="flex-1 space-y-2 overflow-y-auto p-4" style={{ maxHeight: 420 }} aria-live="polite">
        {status === "loading" && <Loading />}{status === "error" && <p className="text-sm text-red-700">{error}</p>}
        {data?.length === 0 && <p className="text-sm text-charcoal/60">Say hello and agree the details here.</p>}
        {data?.map((m) => <div key={m.id} className={`flex ${m.senderId === me ? "justify-end" : ""}`}><div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.senderId === me ? "bg-chartreuse" : "bg-sage/60"}`}>{m.body}<div className="eyebrow mt-1 text-charcoal/50">{fmtTime(m.createdAt)}</div></div></div>)}
        <div ref={end} />
      </div>
      {closed ? <p className="border-t border-grey p-4 text-sm text-charcoal/60">This conversation is closed.</p> : (
        <form onSubmit={send} className="flex gap-2 border-t border-grey p-3"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Write a message" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-grey bg-ivory px-4 py-2 outline-none focus:border-charcoal" />
          <button disabled={!text.trim()} className="btn-primary !px-5 !py-2 disabled:opacity-40">Send</button></form>)}
      {err && <p role="alert" className="px-4 pb-3 text-sm text-red-700">{err}</p>}
    </section>
  );
}
