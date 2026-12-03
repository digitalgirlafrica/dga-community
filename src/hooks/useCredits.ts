/**
 * Available credits for the current member.
 * Accounts and the server-side ledger arrive in later phases, so every visitor
 * is a zero-balance member for now. Never compute real balances in the browser.
 */
export function useAvailableCredits() {
  return { credits: 0, loading: false, signedIn: false };
}
