import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, LifeBuoy, X } from "lucide-react";

export function ActionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  const item = "flex items-center gap-4 rounded-2xl bg-paper p-4 ring-1 ring-grey active:bg-sage";
  return (
    <div role="dialog" aria-modal="true" aria-label="Offer or request" className="fixed inset-0 z-40 flex items-end bg-charcoal/50 md:items-center md:justify-center" onClick={onClose}>
      <div className="w-full animate-[sheet_.2s_ease-out] rounded-t-3xl bg-ivory p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:max-w-md md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><p className="eyebrow">What would you like to do?</p>
          <button aria-label="Close" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full active:bg-sage"><X size={20} /></button></div>
        <div className="mt-4 grid gap-3">
          <Link to="/share" onClick={onClose} className={item}><span className="grid h-11 w-11 place-items-center rounded-full bg-chartreuse"><Sparkles size={20} /></span>
            <span><b className="block font-serif text-xl font-normal">Offer a skill</b><span className="text-sm text-charcoal/70">Give your time, earn credits.</span></span></Link>
          <Link to="/request" onClick={onClose} className={item}><span className="grid h-11 w-11 place-items-center rounded-full bg-charcoal text-ivory"><LifeBuoy size={20} /></span>
            <span><b className="block font-serif text-xl font-normal">Request support</b><span className="text-sm text-charcoal/70">Tell the community what you need.</span></span></Link>
        </div>
      </div>
    </div>
  );
}
