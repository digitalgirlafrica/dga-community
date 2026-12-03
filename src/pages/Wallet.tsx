import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { listTransactions } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { ErrorNote, Loading, fmtTime } from "../components/ui";
import { plural } from "../lib/credits";

const sign: Record<string, string> = { earned: "+", granted: "+", spent: "−", reserved: "held", released: "freed" };
export default function Wallet() {
  const { wallet, session, ready } = useAuth();
  const tx = useAsync(() => (session ? listTransactions() : Promise.resolve([])), [session]);
  return (
    <div className="container-dga max-w-3xl py-6">
      <h1 className="eyebrow text-charcoal/60">Your time balance</h1>
      <div className="mt-3 rounded-3xl bg-charcoal p-6 text-ivory">
        <p className="eyebrow text-ivory/60">Available</p>
        <p className="mt-2 font-mono text-5xl">{wallet.available} <span className="text-lg text-ivory/60">{wallet.available === 1 ? "credit" : "credits"}</span></p>
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-ivory/20 pt-4 font-mono text-sm">
          <div><div className="text-ivory/60">Earned</div>{wallet.earned}</div><div><div className="text-ivory/60">Used</div>{wallet.spent}</div><div><div className="text-ivory/60">Reserved</div>{wallet.reserved}</div></div>
        <p className="mt-4 text-xs text-ivory/60">30 minutes = 1 credit.</p>
      </div>
      {ready && !session && (<div className="mt-4 rounded-3xl bg-sage p-6"><h2 className="text-2xl">Your time bank starts with you.</h2><p className="mt-2 text-sm text-charcoal/80">Join to start building a balance. Everyone begins at zero.</p><Link to="/join" className="btn bg-charcoal text-ivory mt-5 hover:bg-ivory hover:text-charcoal">Join the community</Link></div>)}
      {session && wallet.earned === 0 && wallet.available === 0 && (<div className="mt-4 rounded-3xl bg-sage p-6"><h2 className="text-2xl">Your time bank starts with you.</h2>
        <p className="mt-2 text-sm text-charcoal/80">You haven't earned any credits yet. Offer a skill, complete your first exchange and start building your balance.</p>
        <Link to="/share" className="btn bg-charcoal text-ivory mt-5 hover:bg-ivory hover:text-charcoal">Offer your first skill</Link></div>)}
      <Link to="/discover" className="btn-ghost mt-4 w-full justify-center">Discover skills</Link>
      {session && (<section className="mt-8"><h2 className="text-2xl">History</h2>
        <div className="mt-3 grid gap-2">
          {tx.status === "loading" && <Loading />}{tx.status === "error" && <ErrorNote msg={tx.error} retry={tx.reload} />}
          {tx.status === "ready" && tx.data!.length === 0 && <p className="text-sm text-charcoal/70">No transactions yet.</p>}
          {tx.data?.map((t) => (<div key={t.id} className="flex items-center justify-between gap-4 rounded-2xl bg-paper p-4 ring-1 ring-grey"><div><p className="text-sm">{t.description}</p><p className="eyebrow mt-1 text-charcoal/50">{fmtTime(t.createdAt)}</p></div>
            <span className="whitespace-nowrap font-mono text-sm">{sign[t.type]} {plural(t.amount)}</span></div>))}
        </div></section>)}
      <p className="mt-8 text-sm text-charcoal/70">Credits are non-monetary and cannot be redeemed for cash. Your balance is calculated by the platform, never in your browser.</p>
    </div>
  );
}
