import { supabase, supabaseConfigured } from "../lib/supabase";
import type { CommunityRequest, Exchange, Message, Notice, Profile, Service, Txn, Wallet } from "../types";

function db() { if (!supabase) throw new Error("Accounts aren't connected yet."); return supabase; }
async function ok<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p; if (error) throw new Error(error.message); return data as T;
}
export async function rpc<T = unknown>(name: string, args?: Record<string, unknown>): Promise<T> {
  return ok<T>(db().rpc(name, args) as any);
}

const mapService = (r: any): Service => ({
  id: r.id, title: r.title, category: r.category, description: r.description, deliverables: r.deliverables,
  minutes: r.estimated_minutes, remote: r.remote, languages: r.languages ?? [],
  providerId: r.provider_id, providerName: r.provider_name ?? "DGA member", providerCountry: r.provider_country ?? null,
  rating: r.provider_rating === null || r.provider_rating === undefined ? null : Number(r.provider_rating), completed: r.provider_completed ?? 0,
});
const mapProfile = (r: any): Profile => ({
  id: r.id, displayName: r.display_name, country: r.country, timezone: r.timezone, bio: r.bio, background: r.professional_background,
  skills: r.skills ?? [], interests: r.interests ?? [], needs: r.needs ?? [], onboarded: r.onboarded, status: r.status, createdAt: r.created_at,
});
const EX = "*, requester:profiles!exchanges_requester_id_fkey(display_name), provider:profiles!exchanges_provider_id_fkey(display_name)";
const mapExchange = (r: any): Exchange => ({
  id: r.id, title: r.title, scope: r.scope, credits: r.credits, status: r.status,
  requesterId: r.requester_id, providerId: r.provider_id, initiatedBy: r.initiated_by,
  requesterName: r.requester?.display_name ?? "Member", providerName: r.provider?.display_name ?? "Member",
  createdAt: r.created_at, acceptedAt: r.accepted_at, deliveredAt: r.delivered_at, completedAt: r.completed_at,
});

// ---- services and requests
export async function listServices(): Promise<Service[]> {
  if (!supabaseConfigured) return [];
  const rows = await ok<any[]>(db().from("service_listings").select("*").order("created_at", { ascending: false }).limit(100));
  return rows.map(mapService);
}
export async function createService(i: { providerId: string; title: string; category: string; description: string; minutes: number; remote: boolean }) {
  await ok(db().from("services").insert({ provider_id: i.providerId, title: i.title, category: i.category,
    deliverables: i.description || null, estimated_minutes: i.minutes, remote: i.remote }));
}
export async function myServices(uid: string) {
  const rows = await ok<any[]>(db().from("services").select("*").eq("provider_id", uid).neq("status", "removed").order("created_at", { ascending: false }));
  return rows.map((r) => ({ id: r.id as string, title: r.title as string, category: r.category as string, minutes: r.estimated_minutes as number, status: r.status as string }));
}
export async function setMyServiceStatus(id: string, status: "active" | "paused" | "archived") {
  await ok(db().from("services").update({ status }).eq("id", id));
}
export async function listRequests(): Promise<CommunityRequest[]> {
  const rows = await ok<any[]>(db().from("request_listings").select("*").order("created_at", { ascending: false }).limit(100));
  return rows.map((r) => ({ id: r.id, title: r.title, description: r.description, category: r.category, minutes: r.estimated_minutes,
    neededBy: r.needed_by, requesterId: r.requester_id, requesterName: r.requester_name, requesterCountry: r.requester_country, createdAt: r.created_at }));
}
export async function createRequest(i: { requesterId: string; title: string; description: string; category: string; minutes: number }) {
  await ok(db().from("service_requests").insert({ requester_id: i.requesterId, title: i.title, description: i.description, category: i.category, estimated_minutes: i.minutes }));
}

// ---- members
export async function getProfile(id: string): Promise<Profile | null> {
  const r = await ok<any | null>(db().from("profiles").select("*").eq("id", id).maybeSingle());
  return r ? mapProfile(r) : null;
}
export async function listMembers(): Promise<Profile[]> {
  const rows = await ok<any[]>(db().from("profiles").select("*").eq("status", "active").order("created_at", { ascending: false }).limit(200));
  return rows.map(mapProfile);
}
export async function updateProfile(id: string, p: Partial<Pick<Profile, "displayName" | "country" | "timezone" | "bio" | "background" | "skills" | "interests" | "needs" | "onboarded">>) {
  const patch: Record<string, unknown> = {};
  if (p.displayName !== undefined) patch.display_name = p.displayName;
  if (p.country !== undefined) patch.country = p.country;
  if (p.timezone !== undefined) patch.timezone = p.timezone;
  if (p.bio !== undefined) patch.bio = p.bio;
  if (p.background !== undefined) patch.professional_background = p.background;
  if (p.skills !== undefined) patch.skills = p.skills;
  if (p.interests !== undefined) patch.interests = p.interests;
  if (p.needs !== undefined) patch.needs = p.needs;
  if (p.onboarded !== undefined) patch.onboarded = p.onboarded;
  await ok(db().from("profiles").update(patch).eq("id", id));
}
export async function memberStats(id: string) {
  const r = await ok<any | null>(db().from("member_stats").select("*").eq("member_id", id).maybeSingle());
  return { completed: r?.completed_exchanges ?? 0, creditsGiven: r?.credits_given ?? 0, rating: r?.avg_rating == null ? null : Number(r.avg_rating), reviews: r?.review_count ?? 0 };
}
export async function memberReviews(id: string) {
  const rows = await ok<any[]>(db().from("reviews").select("id, rating, comment, created_at, reviewer:profiles!reviews_reviewer_id_fkey(display_name)").eq("reviewee_id", id).order("created_at", { ascending: false }).limit(20));
  return rows.map((r) => ({ id: r.id as string, rating: r.rating as number, comment: r.comment as string | null, createdAt: r.created_at as string, reviewer: (r.reviewer?.display_name ?? "Member") as string }));
}
export async function servicesBy(id: string): Promise<Service[]> {
  const rows = await ok<any[]>(db().from("service_listings").select("*").eq("provider_id", id));
  return rows.map(mapService);
}

// ---- exchanges
export async function listExchanges(): Promise<Exchange[]> {
  const rows = await ok<any[]>(db().from("exchanges").select(EX).order("created_at", { ascending: false }).limit(200));
  return rows.map(mapExchange);
}
export async function getExchange(id: string): Promise<Exchange | null> {
  const r = await ok<any | null>(db().from("exchanges").select(EX).eq("id", id).maybeSingle());
  return r ? mapExchange(r) : null;
}
export const createExchange = (serviceId: string | null, requestId: string | null, scope: string, minutes: number | null) =>
  rpc<string>("create_exchange", { p_service_id: serviceId, p_request_id: requestId, p_scope: scope, p_minutes: minutes });
export const exchangeAction = (fn: "accept_exchange" | "decline_exchange" | "cancel_exchange" | "mark_delivered" | "confirm_completion", id: string) => rpc(fn, { p_id: id });
export const raiseDispute = (id: string, reason: string) => rpc("raise_dispute", { p_id: id, p_reason: reason });
export async function listMessages(exchangeId: string): Promise<Message[]> {
  const rows = await ok<any[]>(db().from("messages").select("*").eq("exchange_id", exchangeId).order("created_at", { ascending: true }).limit(500));
  return rows.map((r) => ({ id: r.id, senderId: r.sender_id, body: r.body, createdAt: r.created_at }));
}
export async function sendMessage(exchangeId: string, senderId: string, body: string) {
  await ok(db().from("messages").insert({ exchange_id: exchangeId, sender_id: senderId, body }));
}
export async function myReviewFor(exchangeId: string, reviewerId: string) {
  const r = await ok<any | null>(db().from("reviews").select("id").eq("exchange_id", exchangeId).eq("reviewer_id", reviewerId).maybeSingle());
  return Boolean(r);
}
export async function createReview(exchangeId: string, reviewerId: string, revieweeId: string, rating: number, comment: string) {
  await ok(db().from("reviews").insert({ exchange_id: exchangeId, reviewer_id: reviewerId, reviewee_id: revieweeId, rating, comment: comment || null }));
}

// ---- wallet, notifications
export async function getWallet(): Promise<Wallet> {
  const rows = await rpc<Wallet[]>("my_wallet");
  return rows?.[0] ?? { earned: 0, spent: 0, reserved: 0, available: 0 };
}
export async function listTransactions(): Promise<Txn[]> {
  const rows = await ok<any[]>(db().from("credit_transactions").select("*").order("created_at", { ascending: false }).limit(100));
  return rows.map((r) => ({ id: r.id, type: r.type, amount: r.amount, description: r.description, createdAt: r.created_at, memberId: r.member_id }));
}
export async function listNotifications(): Promise<Notice[]> {
  const rows = await ok<any[]>(db().from("notifications").select("*").order("created_at", { ascending: false }).limit(50));
  return rows.map((r) => ({ id: r.id, type: r.type, title: r.title, body: r.body, link: r.link, read: r.read, createdAt: r.created_at }));
}
export async function unreadCount(): Promise<number> {
  const { count, error } = await db().from("notifications").select("id", { count: "exact", head: true }).eq("read", false);
  if (error) throw new Error(error.message); return count ?? 0;
}
export async function markAllRead(uid: string) { await ok(db().from("notifications").update({ read: true }).eq("user_id", uid).eq("read", false)); }

// ---- account + admin
export const deleteMyAccount = () => rpc("delete_my_account");
export async function isAdmin(): Promise<boolean> { return Boolean(await rpc<boolean>("is_admin")); }
export async function adminCounts() {
  const c = async (t: string, f?: (q: any) => any) => { let q: any = db().from(t).select("id", { count: "exact", head: true }); if (f) q = f(q); const { count } = await q; return count ?? 0; };
  const [members, services, requests, exchanges, completed, disputes] = await Promise.all([
    c("profiles", (q) => q.eq("status", "active")), c("services", (q) => q.eq("status", "active")), c("service_requests", (q) => q.eq("status", "open")),
    c("exchanges"), c("exchanges", (q) => q.eq("status", "completed")), c("disputes", (q) => q.eq("status", "open")),
  ]);
  const minutes = await ok<any[]>(db().from("exchanges").select("credits").eq("status", "completed"));
  return { members, services, requests, exchanges, completed, disputes, hoursExchanged: minutes.reduce((a, r) => a + r.credits, 0) / 2 };
}
export async function adminMembers(): Promise<(Profile & { })[]> {
  const rows = await ok<any[]>(db().from("profiles").select("*").order("created_at", { ascending: false }).limit(500)); return rows.map(mapProfile);
}
export async function adminServices() {
  const rows = await ok<any[]>(db().from("services").select("id,title,category,estimated_minutes,status,provider:profiles!services_provider_id_fkey(display_name)").order("created_at", { ascending: false }).limit(300));
  return rows.map((r) => ({ id: r.id as string, title: r.title as string, category: r.category as string, minutes: r.estimated_minutes as number, status: r.status as string, provider: (r.provider?.display_name ?? "Member") as string }));
}
export async function adminDisputes() {
  const rows = await ok<any[]>(db().from("disputes").select("id,reason,status,outcome,resolution_note,created_at,exchange:exchanges(id,title,credits)").order("created_at", { ascending: false }).limit(100));
  return rows.map((r) => ({ id: r.id as string, reason: r.reason as string, status: r.status as string, outcome: r.outcome as string | null, note: r.resolution_note as string | null, createdAt: r.created_at as string, exchangeId: r.exchange?.id as string, title: r.exchange?.title as string, credits: r.exchange?.credits as number }));
}
export async function adminLedger(): Promise<Txn[]> { return listTransactions(); }
export const adminGrant = (member: string, amount: number, reason: string) => rpc("admin_grant_credits", { p_member: member, p_amount: amount, p_reason: reason });
export const adminMemberStatus = (member: string, status: "active" | "suspended") => rpc("admin_set_member_status", { p_member: member, p_status: status });
export const adminServiceStatus = (service: string, status: "active" | "paused" | "removed") => rpc("admin_set_service_status", { p_service: service, p_status: status });
export const adminResolve = (dispute: string, outcome: "pay_provider" | "refund_requester", note: string) => rpc("admin_resolve_dispute", { p_dispute: dispute, p_outcome: outcome, p_note: note });
