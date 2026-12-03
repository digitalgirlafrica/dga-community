import { useState } from "react";
import { Link } from "react-router-dom";
import type { Service } from "../types";
import { useAvailableCredits } from "../hooks/useCredits";
import { creditsForHours, formatDuration, plural } from "../lib/credits";

export function ServiceCard({ s }: { s: Service }) {
  const { credits } = useAvailableCredits();
  const [note, setNote] = useState(false);
  const cost = creditsForHours(s.hours);
  const short = cost - credits;
  const initials = s.providerName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <article className="rounded-3xl bg-paper p-5 ring-1 ring-grey">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-sage font-mono text-xs">{initials}</span>
        <div><p className="text-sm font-medium">{s.providerName}</p><p className="eyebrow text-charcoal/50">{s.providerCountry ?? "Global"} · {s.remote ? "Remote" : "In person"}</p></div>
      </div>
      <h3 className="mt-4 text-2xl leading-tight">{s.title}</h3>
      <p className="eyebrow mt-1 text-charcoal/60">{s.category}</p>
      {s.description && <p className="mt-3 line-clamp-3 text-sm text-charcoal/75">{s.description}</p>}
      <div className="mt-5 flex items-center justify-between">
        <span className="font-mono text-sm">{formatDuration(Math.round(s.hours * 60))} · {plural(cost)}</span>
        <button onClick={() => setNote(true)} className="btn-ghost !px-4 !py-2">Request</button>
      </div>
      {note && (
        <p role="status" className="mt-4 rounded-2xl bg-sage/60 p-3 text-sm">
          {short > 0
            ? <>You need {plural(short)} more to confirm this exchange. <Link to="/share" className="underline">Offer a skill</Link> to start earning.</>
            : <>Exchange requests open with member accounts in the next phase.</>}
        </p>
      )}
    </article>
  );
}
