import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { myServices, setMyServiceStatus, updateProfile } from "../services/api";
import { useAsync } from "../hooks/useAsync";
import { friendly } from "../lib/errors";
import { SkillPicker } from "../components/SkillPicker";
import { Avatar, ErrorNote, Loading } from "../components/ui";
import { countries } from "../lib/countries";
import { formatDuration, plural, creditsForMinutes } from "../lib/credits";

export default function Profile() {
  const { profile, userId, refresh, signOut, session, isAdmin } = useAuth();
  const [f, setF] = useState({ displayName: "", country: "", bio: "", background: "", skills: [] as string[], needs: [] as string[], interests: [] as string[] });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (profile) setF({ displayName: profile.displayName, country: profile.country ?? "", bio: profile.bio ?? "", background: profile.background ?? "", skills: profile.skills, needs: profile.needs, interests: profile.interests }); }, [profile]);
  const svc = useAsync(() => myServices(userId!), [userId]);
  if (!profile || !userId) return <div className="container-dga py-8"><Loading /></div>;
  const field = "mt-2 w-full rounded-2xl border border-grey bg-paper px-4 py-3 text-base outline-none focus:border-charcoal";

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(""); setErr("");
    try { await updateProfile(userId!, { displayName: f.displayName.trim(), country: f.country || null, bio: f.bio || null, background: f.background || null, skills: f.skills, needs: f.needs, interests: f.interests, onboarded: true }); await refresh(); setMsg("Profile saved."); }
    catch (e2) { setErr(friendly(e2)); } finally { setBusy(false); }
  }
  async function toggle(id: string, status: "active" | "paused" | "archived") { await setMyServiceStatus(id, status); svc.reload(); }

  return (
    <div className="container-dga max-w-5xl py-8">
      <div className="flex items-center gap-4"><Avatar name={profile.displayName} size={56} />
        <div><p className="eyebrow text-charcoal/60">Your profile</p><h1 className="text-4xl">{profile.displayName}</h1><p className="text-sm text-charcoal/60">{session?.user.email}</p></div></div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <form onSubmit={save}>
          <label className="block text-sm font-medium">Display name<input className={field} value={f.displayName} onChange={(e) => setF({ ...f, displayName: e.target.value })} maxLength={60} /></label>
          <label className="mt-4 block text-sm font-medium">Country<input list="countries" className={field} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></label>
          <datalist id="countries">{countries.map((c) => <option key={c} value={c} />)}</datalist>
          <label className="mt-4 block text-sm font-medium">About you<textarea className={field} rows={3} maxLength={600} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} placeholder="A few lines other members will see" /></label>
          <label className="mt-4 block text-sm font-medium">Professional background<input className={field} maxLength={300} value={f.background} onChange={(e) => setF({ ...f, background: e.target.value })} /></label>
          <fieldset className="mt-6"><legend className="font-serif text-xl">Skills I can share</legend><div className="mt-2"><SkillPicker value={f.skills} onChange={(v) => setF({ ...f, skills: v })} /></div></fieldset>
          <fieldset className="mt-6"><legend className="font-serif text-xl">Support I might need</legend><div className="mt-2"><SkillPicker value={f.needs} onChange={(v) => setF({ ...f, needs: v })} /></div></fieldset>
          <fieldset className="mt-6"><legend className="font-serif text-xl">Interests and expertise</legend><div className="mt-2"><SkillPicker value={f.interests} onChange={(v) => setF({ ...f, interests: v })} /></div></fieldset>
          {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}{msg && <p role="status" className="mt-4 text-sm">{msg}</p>}
          <button disabled={busy || f.displayName.trim().length < 2} className="btn-primary mt-6 w-full justify-center !py-4 disabled:opacity-40 sm:w-auto sm:px-10">{busy ? "Saving…" : "Save profile"}</button>
        </form>
        <aside className="grid content-start gap-6">
          <section className="rounded-3xl bg-paper p-5 ring-1 ring-grey">
            <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">My skills</h2><Link to="/share" className="eyebrow underline">Offer another</Link></div>
            <div className="mt-4 grid gap-3">
              {svc.status === "loading" && <Loading />}{svc.status === "error" && <ErrorNote msg={svc.error} retry={svc.reload} />}
              {svc.status === "ready" && svc.data!.length === 0 && <p className="text-sm text-charcoal/70">You haven't offered a skill yet. <Link to="/share" className="underline">Offer your first skill</Link>.</p>}
              {svc.data?.map((s) => (
                <div key={s.id} className="rounded-2xl border border-grey p-3">
                  <p className="font-medium">{s.title}</p><p className="eyebrow mt-1 text-charcoal/60">{s.category} · {formatDuration(s.minutes)} · {plural(creditsForMinutes(s.minutes))} · {s.status}</p>
                  <div className="mt-2 flex gap-2 text-sm">
                    {s.status === "active" && <button onClick={() => toggle(s.id, "paused")} className="underline">Pause</button>}
                    {s.status === "paused" && <button onClick={() => toggle(s.id, "active")} className="underline">Resume</button>}
                    {s.status !== "archived" && <button onClick={() => toggle(s.id, "archived")} className="underline">Archive</button>}
                  </div>
                </div>))}
            </div>
          </section>
          <section className="rounded-3xl bg-paper p-5 ring-1 ring-grey">
            <Link to={`/members/${userId}`} className="underline">See how others view your profile</Link>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {isAdmin && <Link to="/admin" className="btn-ghost !py-2">Admin</Link>}
              <Link to="/settings" className="btn-ghost !py-2">Settings</Link>
              <button onClick={signOut} className="btn-ghost !py-2">Log out</button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
