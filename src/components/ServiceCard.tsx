import { useState } from "react";
import { Link } from "react-router-dom";
import type { Service } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { creditsForMinutes, formatDuration, plural } from "../lib/credits";
import { Avatar } from "./ui";
import { RequestModal } from "./RequestModal";

export function ServiceCard({ s }: { s: Service }) {
  const { userId } = useAuth(); const [open, setOpen] = useState(false);
  const cost = creditsForMinutes(s.minutes); const mine = s.providerId === userId;
  return (
    <article className="flex flex-col rounded-3xl bg-paper p-5 ring-1 ring-grey">
      <Link to={`/members/${s.providerId}`} className="flex items-center gap-3">
        <Avatar name={s.providerName} />
        <div><p className="text-sm font-medium">{s.providerName}</p>
          <p className="eyebrow text-charcoal/50">{s.providerCountry ?? "Global"} · {s.remote ? "Remote" : "In person"}{s.rating ? ` · ★ ${s.rating}` : ""}</p></div>
      </Link>
      <h3 className="mt-4 text-2xl leading-tight">{s.title}</h3>
      <p className="eyebrow mt-1 text-charcoal/60">{s.category}</p>
      {(s.deliverables || s.description) && <p className="mt-3 line-clamp-3 text-sm text-charcoal/75">{s.deliverables ?? s.description}</p>}
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="font-mono text-sm">{formatDuration(s.minutes)} · {plural(cost)}</span>
        {mine ? <span className="eyebrow text-charcoal/50">Your skill</span> : <button onClick={() => setOpen(true)} className="btn-ghost !px-4 !py-2">Request</button>}
      </div>
      {open && <RequestModal service={s} onClose={() => setOpen(false)} />}
    </article>
  );
}
