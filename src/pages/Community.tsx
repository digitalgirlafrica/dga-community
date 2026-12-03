import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { listMembers, listRequests } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../contexts/AuthContext";
import { Avatar, Chip, Empty, ErrorNote, Loading, NotConfigured } from "../components/ui";
import { RequestModal } from "../components/RequestModal";
import { formatDuration, plural, creditsForMinutes } from "../lib/credits";
import type { CommunityRequest } from "../types";

export default function Community() {
  const { configured, session, ready } = useAuth();
  const [tab, setTab] = useState<"members" | "requests">("members"); const [q, setQ] = useState("");
  const [help, setHelp] = useState<CommunityRequest | null>(null);
  const members = useAsync(() => (session ? listMembers() : Promise.resolve([])), [session]);
  const requests = useAsync(() => (configured ? listRequests() : Promise.resolve([])), [configured, session]);
  const shown = useMemo(() => (members.data ?? []).filter((m) => !q || `${m.displayName} ${m.country ?? ""} ${m.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase())), [members.data, q]);
  if (!configured) return <NotConfigured />;
  const tabBtn = (t: typeof tab, l: string) => <button onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-full border px-5 py-2 text-sm ${tab === t ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-paper"}`}>{l}</button>;
  return (
    <div className="container-dga py-8">
      <p className="eyebrow text-charcoal/60">The community</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Meet the women building together.</h1>
      <div className="mt-6 flex gap-2">{tabBtn("members", "Members")}{tabBtn("requests", "Requests for support")}</div>

      {tab === "members" && (<div className="mt-6">
        {ready && !session ? <Empty title="Members see each other here." body="Join to browse the directory and connect through exchanges." to="/join" cta="Join the community" /> : (<>
          <div className="relative max-w-md"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/50" />
            <input aria-label="Search members" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, country or skill" className="w-full rounded-full border border-grey bg-paper py-3 pl-11 pr-4 outline-none focus:border-charcoal" /></div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {members.status === "loading" && [0, 1, 2].map((i) => <Loading key={i} />)}
            {members.status === "error" && <ErrorNote msg={members.error} retry={members.reload} />}
            {members.status === "ready" && shown.map((m) => (
              <Link key={m.id} to={`/members/${m.id}`} className="rounded-3xl bg-paper p-5 ring-1 ring-grey transition hover:ring-charcoal">
                <div className="flex items-center gap-3"><Avatar name={m.displayName} /><div><p className="font-medium">{m.displayName}</p><p className="eyebrow text-charcoal/50">{m.country ?? "Global"}</p></div></div>
                {m.bio && <p className="mt-3 line-clamp-2 text-sm text-charcoal/75">{m.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">{m.skills.slice(0, 3).map((s) => <Chip key={s}>{s}</Chip>)}</div>
              </Link>))}
          </div>
          {members.status === "ready" && shown.length === 0 && <div className="mt-6"><Empty title={q ? "No one matches that search." : "You're among the first."} body={q ? "Try a different word." : "More members will appear here as the community grows."} /></div>}
        </>)}
      </div>)}

      {tab === "requests" && (<div className="mt-6 grid gap-4 md:grid-cols-2">
        {requests.status === "loading" && [0, 1].map((i) => <Loading key={i} />)}
        {requests.status === "error" && <ErrorNote msg={requests.error} retry={requests.reload} />}
        {requests.status === "ready" && requests.data!.map((r) => (
          <article key={r.id} className="rounded-3xl bg-paper p-5 ring-1 ring-grey">
            <Link to={`/members/${r.requesterId}`} className="eyebrow text-charcoal/60 underline">{r.requesterName}</Link>
            <h3 className="mt-2 text-2xl leading-tight">{r.title}</h3><p className="eyebrow mt-1 text-charcoal/60">{r.category}</p>
            <p className="mt-3 text-sm text-charcoal/75">{r.description}</p>
            <div className="mt-5 flex items-center justify-between"><span className="font-mono text-sm">{formatDuration(r.minutes)} · earn {plural(creditsForMinutes(r.minutes))}</span>
              <button onClick={() => setHelp(r)} className="btn-primary !px-4 !py-2">I can help</button></div>
          </article>))}
        {requests.status === "ready" && requests.data!.length === 0 && <div className="md:col-span-2"><Empty title="No requests yet." body="When a member asks the community for support, it appears here." to="/request" cta="Request support" /></div>}
      </div>)}
      {help && <RequestModal request={help} onClose={() => setHelp(null)} />}
    </div>
  );
}
