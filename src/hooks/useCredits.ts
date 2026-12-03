import { useAuth } from "../contexts/AuthContext";

/** Available credits, calculated by the database ledger. Zero for visitors who are not signed in. */
export function useAvailableCredits() {
  const { wallet, session, ready } = useAuth();
  return { credits: wallet.available, loading: !ready, signedIn: Boolean(session) };
}
