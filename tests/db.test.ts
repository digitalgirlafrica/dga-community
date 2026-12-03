// Runs the real migration in an in-process Postgres (PGlite) and tries to break the credit rules.
// Run: npm run test:db
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const ids = {
  admin: "00000000-0000-0000-0000-00000000000a",
  amara: "00000000-0000-0000-0000-000000000001",
  zanele: "00000000-0000-0000-0000-000000000002",
  nandi: "00000000-0000-0000-0000-000000000003",
};

/** Run SQL as a signed-in member (RLS applies), or as anon when uid is null. */
async function as<T = any>(uid: string | null, sql: string, params: unknown[] = []) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid ?? ""]);
  await db.exec(uid ? "set role authenticated" : "set role anon");
  try {
    const r = await db.query<T>(sql, params);
    return r.rows;
  } finally {
    await db.exec("reset role");
  }
}
const fails = (p: Promise<unknown>, re: RegExp) => assert.rejects(p, re);
const wallet = async (uid: string) => (await as(uid, "select * from my_wallet()"))[0] as any;

before(async () => {
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    grant usage on schema public to anon, authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await db.exec(readFileSync(process.env.MIGRATION ?? new URL("../supabase/migrations/20261203000000_init.sql", import.meta.url), "utf8"));
  for (const [name, id] of Object.entries(ids)) {
    await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [
      id, `${name}@example.com`, JSON.stringify({ display_name: name[0].toUpperCase() + name.slice(1), country: "ZA" }),
    ]);
  }
  await db.query("insert into admin_roles (user_id) values ($1)", [ids.admin]);
});

let serviceId: string;
let x1: string;

test("signup creates a profile and a zero balance", async () => {
  const [p] = await as(ids.amara, "select display_name, country, status from profiles where id = $1", [ids.amara]);
  assert.equal(p.display_name, "Amara");
  assert.deepEqual(await wallet(ids.amara), { earned: 0, spent: 0, reserved: 0, available: 0 });
});

test("members cannot suspend themselves or edit someone else's profile", async () => {
  await fails(as(ids.amara, "update profiles set status = 'active' where id = $1", [ids.amara]), /permission denied/);
  const rows = await as(ids.amara, "update profiles set bio = 'hacked' where id = $1 returning id", [ids.zanele]);
  assert.equal(rows.length, 0);
  const ok = await as(ids.amara, "update profiles set bio = 'Designer' where id = $1 returning bio", [ids.amara]);
  assert.equal(ok[0].bio, "Designer");
});

test("members cannot write or read other people's ledger rows", async () => {
  await fails(as(ids.amara, "insert into credit_transactions (member_id, type, amount, description, idempotency_key) values ($1,'earned',99,'cheat','k1')", [ids.amara]), /permission denied/);
  await fails(as(ids.amara, "select * from wallet_of($1)", [ids.zanele]), /permission denied/);
  assert.equal((await as(ids.nandi, "select * from credit_transactions")).length, 0);
});

test("only admins can grant founding credits", async () => {
  await fails(as(ids.amara, "select admin_grant_credits($1, 5, 'x')", [ids.amara]), /not_admin/);
  await as(ids.admin, "select admin_grant_credits($1, 4, 'founding member')", [ids.amara]);
  assert.equal((await wallet(ids.amara)).available, 4);
});

test("a provider publishes a 1-hour service (2 credits); members cannot publish as someone else", async () => {
  await fails(as(ids.amara, "insert into services (provider_id, title, category, estimated_minutes) values ($1,'Fake','Technology',60)", [ids.zanele]), /row-level security/);
  await fails(as(ids.zanele, "insert into services (provider_id, title, category, estimated_minutes) values ($1,'Bad','Technology',45)", [ids.zanele]), /check constraint/);
  const [s] = await as(ids.zanele, "insert into services (provider_id, title, category, estimated_minutes, description) values ($1,'Business strategy','Business & strategy',60,'One hour') returning id", [ids.zanele]);
  serviceId = s.id;
  const pub = await as(null, "select title, provider_name, estimated_minutes from service_listings");
  assert.equal(pub.length, 1);
  assert.equal(pub[0].provider_name, "Zanele");
});

test("anonymous visitors see listings but not members, exchanges or the ledger", async () => {
  await fails(as(null, "select * from profiles"), /permission denied/);
  await fails(as(null, "select * from exchanges"), /permission denied/);
  await fails(as(null, "select * from credit_transactions"), /permission denied/);
});

test("requesting needs enough credits; a zero-credit member is blocked", async () => {
  await fails(as(ids.nandi, "select create_exchange($1, null, 'hi')", [serviceId]), /insufficient_credits/);
  await fails(as(ids.zanele, "select create_exchange($1, null, 'self')", [serviceId]), /cannot_exchange_with_self/);
  await fails(as(ids.amara, "select create_exchange($1, null, 'x', 45)", [serviceId]), /invalid_duration/);
  await fails(as(ids.amara, "select create_exchange($1, null, 'x', 660)", [serviceId]), /invalid_duration/);
});

test("exchange request -> accept reserves credits; only the other party can accept", async () => {
  const made = await as(ids.amara, "select create_exchange($1, null, 'Need a strategy session')", [serviceId]);
  x1 = made[0].create_exchange;
  const [x] = await as(ids.amara, "select status, credits from exchanges where id = $1", [x1]);
  assert.deepEqual({ ...x }, { status: "requested", credits: 2 });
  assert.equal((await as(ids.nandi, "select * from exchanges")).length, 0, "outsiders cannot see it");
  await fails(as(ids.amara, "select accept_exchange($1)", [x1]), /not_allowed/);
  await fails(as(ids.nandi, "select accept_exchange($1)", [x1]), /not_allowed/);
  await as(ids.zanele, "select accept_exchange($1)", [x1]);
  assert.deepEqual(await wallet(ids.amara), { earned: 4, spent: 0, reserved: 2, available: 2 });
  await fails(as(ids.zanele, "select accept_exchange($1)", [x1]), /invalid_state/);
});

test("double-spend guard: two pending requests cannot both reserve the same credits", async () => {
  // Amara has 2 available (the other 2 are reserved for x1). Two 2-credit requests can be created...
  const [{ create_exchange: a }] = await as(ids.amara, "select create_exchange($1, null, 'second')", [serviceId]) as any;
  const [{ create_exchange: b }] = await as(ids.amara, "select create_exchange($1, null, 'third')", [serviceId]) as any;
  await as(ids.zanele, "select accept_exchange($1)", [a]);            // ...the first acceptance reserves them
  assert.equal((await wallet(ids.amara)).available, 0);
  await fails(as(ids.zanele, "select accept_exchange($1)", [b]), /insufficient_credits/);  // ...the second cannot
  // and with nothing available a brand new request is refused outright
  await fails(as(ids.amara, "select create_exchange($1, null, 'fourth')", [serviceId]), /insufficient_credits/);
  await as(ids.amara, "select cancel_exchange($1)", [a]);             // freeing the credits lets b through
  await as(ids.zanele, "select accept_exchange($1)", [b]);
  await as(ids.amara, "select cancel_exchange($1)", [b]);
  assert.deepEqual(await wallet(ids.amara), { earned: 4, spent: 0, reserved: 2, available: 2 });
});

test("ledger idempotency key blocks a repeated reservation", async () => {
  await assert.rejects(db.query(
    "insert into credit_transactions (member_id, exchange_id, type, amount, description, idempotency_key) values ($1,$2,'reserved',2,'dup',$3)",
    [ids.amara, x1, `reserve:${x1}`]), /unique/);
});

test("delivery then confirmation transfers credits exactly once", async () => {
  await fails(as(ids.amara, "select mark_delivered($1)", [x1]), /not_allowed/);
  await as(ids.zanele, "select mark_delivered($1)", [x1]);
  await fails(as(ids.zanele, "select confirm_completion($1)", [x1]), /not_allowed/);
  await as(ids.amara, "select confirm_completion($1)", [x1]);
  assert.deepEqual(await wallet(ids.amara), { earned: 4, spent: 2, reserved: 0, available: 2 });
  assert.deepEqual(await wallet(ids.zanele), { earned: 2, spent: 0, reserved: 0, available: 2 });
  await fails(as(ids.amara, "select confirm_completion($1)", [x1]), /invalid_state/);
  assert.deepEqual(await wallet(ids.zanele), { earned: 2, spent: 0, reserved: 0, available: 2 });
});

test("cancelling an accepted exchange releases the reservation", async () => {
  const [{ create_exchange: id }] = await as(ids.amara, "select create_exchange($1, null, 'to cancel', 60)", [serviceId]) as any;
  await as(ids.zanele, "select accept_exchange($1)", [id]);
  assert.equal((await wallet(ids.amara)).available, 0);
  await as(ids.zanele, "select cancel_exchange($1)", [id]);
  assert.equal((await wallet(ids.amara)).available, 2);
  await fails(as(ids.amara, "select cancel_exchange($1)", [id]), /invalid_state/);
});

test("community request flow: the helper initiates, the requester's credits are reserved on accept", async () => {
  const [r] = await as(ids.amara, "insert into service_requests (requester_id, title, description, category, estimated_minutes) values ($1,'Logo feedback','Need feedback on my logo','Creative & design',30) returning id", [ids.amara]);
  const [{ create_exchange: id }] = await as(ids.nandi, "select create_exchange(null, $1, 'I can help')", [r.id]) as any;
  await fails(as(ids.nandi, "select accept_exchange($1)", [id]), /not_allowed/);
  await as(ids.amara, "select accept_exchange($1)", [id]);
  assert.equal((await wallet(ids.amara)).reserved, 1);
  await as(ids.nandi, "select mark_delivered($1)", [id]);
  await as(ids.amara, "select confirm_completion($1)", [id]);
  assert.equal((await wallet(ids.nandi)).earned, 1);
});

test("disputes freeze credits until an admin resolves them", async () => {
  await as(ids.admin, "select admin_grant_credits($1, 4, 'top up')", [ids.amara]);
  const [{ create_exchange: id }] = await as(ids.amara, "select create_exchange($1, null, 'disputed', 60)", [serviceId]) as any;
  await as(ids.zanele, "select accept_exchange($1)", [id]);
  const [{ raise_dispute: d }] = await as(ids.amara, "select raise_dispute($1, 'Work was not delivered as agreed')", [id]) as any;
  const before = await wallet(ids.amara);
  assert.equal(before.reserved, 2);
  assert.equal(before.available, 3);
  await fails(as(ids.amara, "select cancel_exchange($1)", [id]), /invalid_state/);
  await fails(as(ids.amara, "select admin_resolve_dispute($1, 'refund_requester', 'x')", [d]), /not_admin/);
  await as(ids.admin, "select admin_resolve_dispute($1, 'refund_requester', 'Refunded')", [d]);
  assert.equal((await wallet(ids.amara)).reserved, 0);
  assert.equal((await wallet(ids.amara)).available, before.available + 2);
  assert.equal((await as(ids.admin, "select count(*)::int n from audit_log where action = 'resolve_dispute'"))[0].n, 1);
});

test("the ledger cannot be edited or deleted, even by the database owner", async () => {
  await assert.rejects(db.query("update credit_transactions set amount = 1000"), /immutable/);
  await assert.rejects(db.query("delete from credit_transactions"), /immutable/);
});

test("messages: only participants can chat on an exchange", async () => {
  await as(ids.amara, "insert into messages (exchange_id, sender_id, body) values ($1,$2,'Hello!')", [x1, ids.amara]);
  await fails(as(ids.nandi, "insert into messages (exchange_id, sender_id, body) values ($1,$2,'spam')", [x1, ids.nandi]), /row-level security/);
  await fails(as(ids.amara, "insert into messages (exchange_id, sender_id, body) values ($1,$2,'spoof')", [x1, ids.zanele]), /row-level security/);
  assert.equal((await as(ids.nandi, "select * from messages")).length, 0);
  const n = await as(ids.zanele, "select title from notifications where type = 'message'");
  assert.ok(n.length >= 1, "the other party is notified");
});

test("reviews: only participants, only after completion, once each", async () => {
  await as(ids.amara, "insert into reviews (exchange_id, reviewer_id, reviewee_id, rating, comment) values ($1,$2,$3,5,'Brilliant')", [x1, ids.amara, ids.zanele]);
  await fails(as(ids.amara, "insert into reviews (exchange_id, reviewer_id, reviewee_id, rating) values ($1,$2,$3,5)", [x1, ids.amara, ids.zanele]), /unique/);
  await fails(as(ids.nandi, "insert into reviews (exchange_id, reviewer_id, reviewee_id, rating) values ($1,$2,$3,1)", [x1, ids.nandi, ids.zanele]), /row-level security/);
  const [s] = await as(null, "select provider_rating, provider_completed from service_listings");
  assert.equal(Number(s.provider_rating), 5);
});

test("admins can suspend members, which hides their listings; members cannot", async () => {
  await fails(as(ids.amara, "select admin_set_member_status($1,'suspended')", [ids.zanele]), /not_admin/);
  await as(ids.admin, "select admin_set_member_status($1,'suspended')", [ids.zanele]);
  assert.equal((await as(null, "select * from service_listings")).length, 0);
  await as(ids.admin, "select admin_set_member_status($1,'active')", [ids.zanele]);
});

test("account deletion anonymises the profile and is blocked while exchanges are open", async () => {
  const [{ create_exchange: id }] = await as(ids.amara, "select create_exchange($1, null, 'open', 60)", [serviceId]) as any;
  await fails(as(ids.amara, "select delete_my_account()"), /open_exchanges/);
  await as(ids.zanele, "select decline_exchange($1)", [id]);
  await as(ids.nandi, "select delete_my_account()");
  const [p] = await as(ids.nandi, "select display_name, status from profiles where id = $1", [ids.nandi]);
  assert.deepEqual({ ...p }, { display_name: "Former member", status: "deleted" });
});

test("conservation: credits earned from exchanges always equal credits spent", async () => {
  const [t] = await db.query<any>(`select
    coalesce(sum(amount) filter (where type = 'earned'), 0)::int earned,
    coalesce(sum(amount) filter (where type = 'spent'), 0)::int spent,
    coalesce(sum(amount) filter (where type = 'reserved'), 0)::int - coalesce(sum(amount) filter (where type = 'released'), 0)::int open_holds
    from credit_transactions`).then((r) => r.rows);
  assert.equal(t.earned, t.spent);
  assert.equal(t.open_holds, 0);
});
