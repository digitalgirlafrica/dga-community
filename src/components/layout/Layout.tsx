import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ActionSheet } from "../ActionSheet";
import { Home, Compass, Plus, Wallet, User, Bell } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Avatar } from "../ui";

const tabs = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "#offer", label: "Offer", icon: Plus, primary: true },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/profile", label: "Profile", icon: User },
];

export function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [sheet, setSheet] = useState(false);
  const { session, profile, isAdmin, unread } = useAuth();
  if (pathname === "/welcome") return <Outlet />;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-grey bg-ivory/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="container-dga flex h-14 items-center justify-between">
          <Link to="/" className="font-serif text-xl">DGA<span className="text-charcoal/40"> Community</span></Link>
          <nav className="hidden items-center gap-8 md:flex">
            {tabs.filter((t) => !t.primary && t.to !== "/profile").map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `eyebrow hover:underline ${isActive ? "underline" : ""}`}>{t.label}</NavLink>
            ))}
            <NavLink to="/community" className="eyebrow hover:underline">Community</NavLink>
            {session && <NavLink to="/exchanges" className="eyebrow hover:underline">Exchanges</NavLink>}
            {isAdmin && <NavLink to="/admin" className="eyebrow hover:underline">Admin</NavLink>}
            <button onClick={() => setSheet(true)} className="eyebrow hover:underline">Offer</button>
          </nav>
          <div className="flex items-center gap-3">
            {session ? (<>
              <Link to="/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-grey/50"><Bell size={20} />{unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-charcoal px-1 text-[10px] text-ivory">{unread > 9 ? "9+" : unread}</span>}</Link>
              <Link to="/profile" aria-label="Your profile" className="hidden md:block"><Avatar name={profile?.displayName ?? "Me"} /></Link>
            </>) : (<>
              <Link to="/login" className="eyebrow hover:underline">Log in</Link>
              <Link to="/join" className="btn-primary !px-4 !py-2">Join</Link>
            </>)}
          </div>
        </div>
      </header>
      <main className="flex-1 pb-24 md:pb-0"><Outlet /></main>
      {isHome && <Footer />}
      <BottomNav onOffer={() => setSheet(true)} />
      <ActionSheet open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}

function BottomNav({ onOffer }: { onOffer: () => void }) {
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 border-t border-grey bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
        {tabs.map(({ to, label, icon: Icon, end, primary }) => (
          <li key={to} className="flex justify-center">
            {primary ? (
              <button onClick={onOffer} aria-label="Offer or request" className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium">
                <span className="-mt-5 grid h-14 w-14 place-items-center rounded-full bg-chartreuse text-charcoal shadow-lg ring-4 ring-ivory transition active:scale-95"><Icon size={26} /></span>
                <span>{label}</span>
              </button>
            ) : (
              <NavLink to={to} end={end} className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? "text-charcoal" : "text-charcoal/50"}`}>
                <Icon size={22} /><span>{label}</span>
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Footer() {
  const pillars = [
    { name: "DGA Intelligence", desc: "Research and knowledge" },
    { name: "DGA Lab", desc: "Experimentation and innovation" },
    { name: "DGA Community", desc: "Participation and exchange" },
  ];
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="container-dga py-14 pb-28 md:pb-14">
        <p className="max-w-2xl font-serif text-2xl leading-snug sm:text-3xl">
          Digital Girl Africa is a social AI lab advancing women's participation in the AI economy.
        </p>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.name} className="border-t border-ivory/20 pt-4">
              <h3 className="font-serif text-xl">{p.name}</h3>
              <p className="eyebrow mt-2 text-ivory/60">{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="eyebrow mt-12 flex flex-wrap gap-x-8 gap-y-2 text-ivory/70">
          <Link to="/about" className="hover:text-chartreuse">About</Link>
          <Link to="/resources" className="hover:text-chartreuse">Resources</Link>
          <Link to="/guidelines" className="hover:text-chartreuse">Guidelines</Link>
          <Link to="/join" className="hover:text-chartreuse">Join</Link>
        </div>
        <p className="eyebrow mt-8 text-ivory/40">© {new Date().getFullYear()} Digital Girl Africa · Time credits are non-monetary and cannot be redeemed for cash.</p>
      </div>
    </footer>
  );
}
