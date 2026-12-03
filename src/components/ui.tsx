import { Link } from "react-router-dom";

export const Loading = () => <div className="h-32 animate-pulse rounded-3xl bg-grey/50" aria-busy="true" />;
export function ErrorNote({ msg, retry }: { msg: string; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-3xl bg-paper p-6 ring-1 ring-grey">
      <h2 className="text-2xl">Something went wrong.</h2>
      <p className="mt-2 text-sm text-charcoal/70">{msg}</p>
      {retry && <button onClick={retry} className="btn-ghost mt-4">Try again</button>}
    </div>
  );
}
export function Empty({ title, body, to, cta }: { title: string; body: string; to?: string; cta?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-charcoal/30 bg-paper p-8 text-center">
      <h2 className="text-3xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-charcoal/70">{body}</p>
      {to && cta && <Link to={to} className="btn-primary mt-6">{cta}</Link>}
    </div>
  );
}
export function NotConfigured() {
  return (
    <div className="container-dga max-w-xl py-16">
      <p className="eyebrow text-charcoal/60">Almost there</p>
      <h1 className="mt-2 text-4xl">Accounts aren't connected yet.</h1>
      <p className="mt-3 text-charcoal/75">This version of the site isn't linked to its member database. Once it is, you'll be able to join, offer skills and exchange time here.</p>
    </div>
  );
}
export const Chip = ({ children }: { children: React.ReactNode }) => <span className="rounded-full bg-sage/70 px-3 py-1 text-xs">{children}</span>;
export const fmtDate = (s: string) => new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
export const fmtTime = (s: string) => new Date(s).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const Avatar = ({ name, size = 40 }: { name: string; size?: number }) => (
  <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-sage font-mono text-xs">{initials(name)}</span>
);
