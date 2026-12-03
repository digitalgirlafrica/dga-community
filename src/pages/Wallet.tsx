import { Link } from "react-router-dom";
import { useAvailableCredits } from "../hooks/useCredits";

export default function Wallet() {
  const { credits } = useAvailableCredits();
  return (
    <div className="container-dga max-w-xl py-6">
      <h1 className="eyebrow text-charcoal/60">Your time balance</h1>
      <div className="mt-3 rounded-3xl bg-charcoal p-6 text-ivory">
        <p className="eyebrow text-ivory/60">Available</p>
        <p className="mt-2 font-mono text-5xl">{credits} <span className="text-lg text-ivory/60">credits</span></p>
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ivory/20 pt-4 font-mono text-sm">
          <div><div className="text-ivory/60">Earned</div>0</div><div><div className="text-ivory/60">Reserved</div>0</div>
        </div>
      </div>
      {credits === 0 && (
        <div className="mt-4 rounded-3xl bg-sage p-6">
          <h2 className="text-2xl">Your time bank starts with you.</h2>
          <p className="mt-2 text-sm text-charcoal/80">You haven't earned any credits yet. Offer a skill, complete your first exchange and start building your balance.</p>
          <Link to="/share" className="btn bg-charcoal text-ivory mt-5 hover:bg-ivory hover:text-charcoal">Offer your first skill</Link>
        </div>
      )}
      <Link to="/discover" className="btn-ghost mt-4 w-full justify-center">Discover skills</Link>
      <p className="mt-6 text-sm text-charcoal/70">Credits are non-monetary and cannot be redeemed for cash. Your balance is calculated by the platform, never in your browser.</p>
    </div>
  );
}
