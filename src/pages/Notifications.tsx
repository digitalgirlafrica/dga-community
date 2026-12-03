import { useEffect } from "react";
import { Link } from "react-router-dom";
import { listNotifications, markAllRead } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../contexts/AuthContext";
import { Empty, ErrorNote, Loading, fmtTime } from "../components/ui";

export default function Notifications() {
  const { userId, refresh } = useAuth(); const q = useAsync(listNotifications, []);
  useEffect(() => { if (q.status === "ready" && q.data!.some((n) => !n.read)) { markAllRead(userId!).then(refresh).catch(() => {}); } }, [q.status]);  // eslint-disable-line
  return (
    <div className="container-dga max-w-2xl py-6">
      <p className="eyebrow text-charcoal/60">Notifications</p><h1 className="mt-2 text-4xl">What's new.</h1>
      <div className="mt-6 grid gap-3">
        {q.status === "loading" && <Loading />}{q.status === "error" && <ErrorNote msg={q.error} retry={q.reload} />}
        {q.status === "ready" && q.data!.length === 0 && <Empty title="All quiet." body="Updates about your exchanges and credits appear here." />}
        {q.data?.map((n) => { const body = <><p className={n.read ? "" : "font-medium"}>{n.title}</p>{n.body && <p className="text-sm text-charcoal/70">{n.body}</p>}<p className="eyebrow mt-1 text-charcoal/50">{fmtTime(n.createdAt)}</p></>;
          return n.link ? <Link key={n.id} to={n.link} className="rounded-2xl bg-paper p-4 ring-1 ring-grey hover:ring-charcoal">{body}</Link> : <div key={n.id} className="rounded-2xl bg-paper p-4 ring-1 ring-grey">{body}</div>; })}
      </div>
    </div>
  );
}
