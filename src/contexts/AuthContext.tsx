import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { getProfile, getWallet, isAdmin as fetchIsAdmin, unreadCount, updateProfile } from "../services/api";
import { loadOnboarding, saveOnboarding } from "../lib/onboarding";
import type { Profile, Wallet } from "../types";

const zero: Wallet = { earned: 0, spent: 0, reserved: 0, available: 0 };
interface AuthState {
  configured: boolean; ready: boolean; session: Session | null; userId: string | null; profile: Profile | null;
  isAdmin: boolean; wallet: Wallet; unread: number; refresh: () => Promise<void>; signOut: () => Promise<void>;
}
const Ctx = createContext<AuthState>({ configured: false, ready: true, session: null, userId: null, profile: null, isAdmin: false, wallet: zero, unread: 0, refresh: async () => {}, signOut: async () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabaseConfigured);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [admin, setAdmin] = useState(false);
  const [wallet, setWallet] = useState<Wallet>(zero);
  const [unread, setUnread] = useState(0);
  const uid = session?.user.id ?? null;

  const refresh = useCallback(async () => {
    if (!uid) { setProfile(null); setAdmin(false); setWallet(zero); setUnread(0); return; }
    try {
      let p = await getProfile(uid);
      // Apply onboarding choices made before the member had an account.
      const ob = loadOnboarding();
      if (p && !p.onboarded && ob.done) {
        await updateProfile(uid, { skills: ob.offer, needs: ob.need, interests: ob.interests, onboarded: true });
        saveOnboarding({ ...ob, offer: [], need: [], interests: [] });
        p = await getProfile(uid);
      }
      setProfile(p);
      const [a, w, n] = await Promise.all([fetchIsAdmin(), getWallet(), unreadCount()]);
      setAdmin(a); setWallet(w); setUnread(n);
    } catch { /* leave previous state; pages show their own errors */ }
  }, [uid]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") nav("/reset");
    });
    return () => sub.subscription.unsubscribe();
  }, [nav]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!uid) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, 30000);
    return () => clearInterval(t);
  }, [uid, refresh]);

  const signOut = useCallback(async () => { await supabase?.auth.signOut(); nav("/"); }, [nav]);
  return <Ctx.Provider value={{ configured: supabaseConfigured, ready, session, userId: uid, profile, isAdmin: admin, wallet, unread, refresh, signOut }}>{children}</Ctx.Provider>;
}
