import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles, Compass } from "lucide-react";
import { useAvailableCredits } from "../hooks/useCredits";
import { useAuth } from "../contexts/AuthContext";
import { useServices } from "../hooks/useServices";
import { loadOnboarding } from "../lib/onboarding";
import { ServiceCard } from "../components/ServiceCard";
import Landing from "./Landing";

export default function Home() {
  const { credits } = useAvailableCredits();
  const { status, data } = useServices();
  const { session } = useAuth(); const onboarded = loadOnboarding().done || Boolean(session);
  if (!session) return <Landing />;
  return (
    <div className="container-dga pt-6 sm:pt-12">
      <p className="eyebrow text-charcoal/60">Welcome to your community</p>
      <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">
        You don't have to <em className="bg-chartreuse px-1.5 not-italic">do it all</em> yourself.
      </h1>
      <p className="mt-5 max-w-xl text-base text-charcoal/80 sm:text-lg">There are women here who can help you bring your ideas to life. Share what you know. Find the skills you need. Exchange time, not money.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/discover" className="btn-primary">Explore the community <ArrowUpRight size={16} /></Link>
        <Link to="/share" className="btn-ghost">Offer your skills</Link>
      </div>
      {!onboarded && <Link to="/welcome" className="eyebrow mt-5 inline-block underline">New here? Take the two-minute welcome</Link>}

      <Link to="/wallet" className="mt-8 flex items-center justify-between rounded-2xl bg-paper p-4 ring-1 ring-grey transition active:scale-[0.99]">
        <div><p className="eyebrow">Your time balance</p><p className="mt-1 text-xs text-charcoal/60">{credits === 0 ? "Your time bank starts with you." : "Available credits"}</p></div>
        <span className="font-mono text-2xl">{credits} <span className="text-sm text-charcoal/50">credits</span></span>
      </Link>

      <section className="mt-8 rounded-3xl bg-charcoal p-6 text-ivory">
        <p className="eyebrow text-chartreuse">30 minutes = 1 credit</p>
        <p className="mt-3 font-serif text-2xl leading-snug">Give 30 minutes of your expertise and earn a credit. Use credits to access another member's expertise. Credits are non-monetary and everyone starts at zero.</p>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Link to="/share" className="group flex min-h-[170px] flex-col justify-between rounded-3xl bg-chartreuse p-6 transition active:scale-[0.98]">
          <div className="flex items-start justify-between"><Sparkles size={26} /><ArrowUpRight className="transition group-hover:-translate-y-1 group-hover:translate-x-1" /></div>
          <div><p className="eyebrow">Share a skill</p><h2 className="mt-1 text-3xl">Give your time. Earn credits.</h2></div>
        </Link>
        <Link to="/discover" className="group flex min-h-[170px] flex-col justify-between rounded-3xl bg-paper p-6 ring-1 ring-charcoal/20 transition active:scale-[0.98]">
          <div className="flex items-start justify-between"><Compass size={26} /><ArrowUpRight className="transition group-hover:-translate-y-1 group-hover:translate-x-1" /></div>
          <div><p className="eyebrow">Discover skills</p><h2 className="mt-1 text-3xl">Find the support and expertise you need.</h2></div>
        </Link>
      </div>

      <section className="mt-12" aria-live="polite">
        <h2 className="text-3xl">Community in motion</h2>
        {status === "loading" && <div className="mt-4 h-32 animate-pulse rounded-3xl bg-grey/50" />}
        {status === "error" && <p className="mt-4 rounded-3xl bg-paper p-5 text-sm ring-1 ring-grey">We couldn't load community activity right now. <Link to="/discover" className="underline">Try Discover</Link>.</p>}
        {status === "ready" && data.length > 0 && <div className="mt-4 grid gap-4 md:grid-cols-2">{data.slice(0, 4).map((s) => <ServiceCard key={s.id} s={s} />)}</div>}
        {status === "ready" && data.length === 0 && (
          <div className="mt-4 rounded-3xl border border-dashed border-charcoal/30 bg-paper p-6">
            <h3 className="text-2xl">Our founding community is just beginning.</h3>
            <p className="mt-2 max-w-md text-sm text-charcoal/70">Skills, requests and completed exchanges will appear here as members join. The first ones are yours to start.</p>
            <Link to="/share" className="btn-primary mt-5">Offer your first skill</Link>
          </div>
        )}
      </section>
      <div className="h-14" />
    </div>
  );
}
