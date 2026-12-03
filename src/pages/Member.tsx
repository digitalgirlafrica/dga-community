import { Link, useParams } from "react-router-dom";
import { getProfile, memberReviews, memberStats, servicesBy } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { Avatar, Chip, ErrorNote, Loading, fmtDate } from "../components/ui";
import { ServiceCard } from "../components/ServiceCard";

export default function Member() {
  const { id } = useParams();
  const q = useAsync(async () => {
    const p = await getProfile(id!);
    if (!p || p.status !== "active") return null;
    const [stats, reviews, services] = await Promise.all([memberStats(id!), memberReviews(id!), servicesBy(id!)]);
    return { p, stats, reviews, services };
  }, [id]);
  if (q.status === "loading") return <div className="container-dga py-8"><Loading /></div>;
  if (q.status === "error") return <div className="container-dga py-8"><ErrorNote msg={q.error} retry={q.reload} /></div>;
  if (!q.data) return <div className="container-dga py-16"><h1 className="text-4xl">Member not found.</h1><Link to="/community" className="btn-ghost mt-6">Back to the community</Link></div>;
  const { p, stats, reviews, services } = q.data;
  return (
    <div className="container-dga max-w-5xl py-8">
      <div className="flex items-center gap-4"><Avatar name={p.displayName} size={64} />
        <div><h1 className="text-4xl">{p.displayName}</h1><p className="eyebrow text-charcoal/60">{p.country ?? "Global"}{p.timezone ? ` · ${p.timezone}` : ""} · joined {fmtDate(p.createdAt)}</p></div></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_3fr]">
        <aside className="grid content-start gap-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            {[[stats.completed, "exchanges"], [stats.creditsGiven, "credits given"], [stats.rating ?? "–", stats.reviews ? `${stats.reviews} reviews` : "no reviews"]].map(([v, l]) => (
              <div key={String(l)} className="rounded-2xl bg-paper p-3 ring-1 ring-grey"><div className="font-mono text-2xl">{v}</div><div className="eyebrow text-charcoal/60">{l}</div></div>))}
          </div>
          {p.bio && <p className="rounded-2xl bg-paper p-4 text-sm ring-1 ring-grey">{p.bio}</p>}
          {p.background && <p className="text-sm text-charcoal/75">{p.background}</p>}
          {p.skills.length > 0 && <div><p className="eyebrow mb-2">Can share</p><div className="flex flex-wrap gap-2">{p.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div></div>}
          {p.interests.length > 0 && <div><p className="eyebrow mb-2">Interests</p><div className="flex flex-wrap gap-2">{p.interests.map((s) => <Chip key={s}>{s}</Chip>)}</div></div>}
          {reviews.length > 0 && <div><p className="eyebrow mb-2">Reviews</p><div className="grid gap-2">{reviews.map((r) => <div key={r.id} className="rounded-2xl bg-paper p-3 text-sm ring-1 ring-grey"><b className="font-mono">{"★".repeat(r.rating)}</b> <span className="text-charcoal/60">{r.reviewer}</span>{r.comment && <p className="mt-1">{r.comment}</p>}</div>)}</div></div>}
        </aside>
        <section>
          <h2 className="text-2xl">Skills offered</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">{services.length === 0 ? <p className="text-sm text-charcoal/70">No skills listed right now.</p> : services.map((s) => <ServiceCard key={s.id} s={s} />)}</div>
        </section>
      </div>
    </div>
  );
}
