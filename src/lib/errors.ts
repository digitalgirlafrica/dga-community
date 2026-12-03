const messages: Record<string, string> = {
  insufficient_credits: "You don't have enough available credits for this yet. Offering a skill is the quickest way to earn some.",
  cannot_exchange_with_self: "You can't exchange with yourself.",
  invalid_duration: "Choose a duration between 30 minutes and 10 hours, in 30-minute steps.",
  service_unavailable: "This skill is no longer available.",
  request_unavailable: "This request is no longer open.",
  member_unavailable: "That member isn't available right now.",
  account_inactive: "Your account isn't active.",
  not_authenticated: "Please log in first.",
  not_allowed: "You can't do that on this exchange.",
  invalid_state: "This exchange has already moved on. Refresh to see its latest status.",
  open_exchanges: "Finish or cancel your open exchanges before deleting your account.",
  not_admin: "Only administrators can do that.",
  "Invalid login credentials": "That email and password don't match.",
  "Email not confirmed": "Please verify your email first. Check your inbox for the link.",
  "User already registered": "An account with this email already exists. Try logging in.",
  "row-level security": "You don't have permission to do that.",
};
export function friendly(e: unknown): string {
  const m = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as any).message) : String(e);
  for (const k of Object.keys(messages)) if (m.includes(k)) return messages[k];
  return m;
}
