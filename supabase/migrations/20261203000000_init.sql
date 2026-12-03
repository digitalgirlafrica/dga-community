-- DGA Community: initial schema, row-level security and secure credit engine.
-- 30 minutes = 1 credit. Credits are whole numbers. Run in the Supabase SQL editor (or `supabase db push`).

-- ---------------------------------------------------------------- settings
create table app_settings (key text primary key, value int not null);
insert into app_settings (key, value) values
  ('welcome_credits', 0),          -- starting balance for new members (brief: 0)
  ('max_exchange_minutes', 600);   -- 10 hours per exchange during the beta

-- ---------------------------------------------------------------- core tables
create table profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  display_name text not null check (char_length(display_name) between 2 and 60),
  country text,
  timezone text,
  bio text check (char_length(bio) <= 600),
  professional_background text check (char_length(professional_background) <= 300),
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  needs text[] not null default '{}',
  onboarded boolean not null default false,
  status text not null default 'active' check (status in ('active', 'suspended', 'deleted')),
  created_at timestamptz not null default now()
);

create table admin_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create table skills (name text primary key, sort int not null default 0);
insert into skills (name, sort) values
  ('Creative & design', 1), ('Technology', 2), ('Business & strategy', 3), ('Marketing & media', 4),
  ('Research & writing', 5), ('Operations', 6), ('Career development', 7), ('Finance & legal', 8);

create table services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references profiles (id),
  title text not null check (char_length(title) between 3 and 80),
  category text not null references skills (name),
  description text check (char_length(description) <= 1000),
  deliverables text check (char_length(deliverables) <= 1000),
  estimated_minutes int not null check (estimated_minutes between 30 and 600 and estimated_minutes % 30 = 0),
  remote boolean not null default true,
  languages text[] not null default '{English}',
  status text not null default 'active' check (status in ('active', 'paused', 'archived', 'removed')),
  created_at timestamptz not null default now()
);
create index services_status_category_idx on services (status, category);
create index services_provider_idx on services (provider_id);

create table service_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles (id),
  title text not null check (char_length(title) between 3 and 80),
  description text not null check (char_length(description) between 10 and 1000),
  category text not null references skills (name),
  estimated_minutes int not null check (estimated_minutes between 30 and 600 and estimated_minutes % 30 = 0),
  needed_by date,
  status text not null default 'open' check (status in ('open', 'fulfilled', 'closed', 'removed')),
  created_at timestamptz not null default now()
);
create index service_requests_status_idx on service_requests (status, category);

create table exchanges (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references services (id),
  request_id uuid references service_requests (id),
  requester_id uuid not null references profiles (id),   -- the member who spends credits
  provider_id uuid not null references profiles (id),    -- the member who gives time and earns credits
  initiated_by uuid not null references profiles (id),
  title text not null,
  scope text,
  credits int not null check (credits between 1 and 20),
  status text not null default 'requested'
    check (status in ('requested', 'accepted', 'delivered', 'completed', 'declined', 'cancelled', 'disputed')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz, delivered_at timestamptz, completed_at timestamptz,
  check (requester_id <> provider_id),
  check (initiated_by in (requester_id, provider_id)),
  check ((service_id is null) <> (request_id is null))
);
create index exchanges_requester_idx on exchanges (requester_id, status);
create index exchanges_provider_idx on exchanges (provider_id, status);

-- Immutable credit ledger. Balances are always calculated from here, never stored.
create table credit_transactions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references profiles (id),
  exchange_id uuid references exchanges (id),
  type text not null check (type in ('granted', 'earned', 'spent', 'reserved', 'released')),
  amount int not null check (amount > 0),
  description text not null,
  idempotency_key text not null unique,   -- retries can never post the same movement twice
  created_at timestamptz not null default now()
);
create index credit_transactions_member_idx on credit_transactions (member_id, created_at desc);

create function forbid_ledger_change() returns trigger language plpgsql set search_path = public as $$
begin raise exception 'credit_transactions is an immutable ledger'; end $$;
create trigger credit_transactions_immutable before update or delete on credit_transactions
  for each row execute function forbid_ledger_change();

create table messages (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references exchanges (id),
  sender_id uuid not null references profiles (id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_exchange_idx on messages (exchange_id, created_at);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id),
  type text not null,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, read, created_at desc);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references exchanges (id),
  reviewer_id uuid not null references profiles (id),
  reviewee_id uuid not null references profiles (id),
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  unique (exchange_id, reviewer_id)
);

create table disputes (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references exchanges (id),
  raised_by uuid not null references profiles (id),
  reason text not null check (char_length(reason) between 10 and 1000),
  status text not null default 'open' check (status in ('open', 'resolved')),
  outcome text check (outcome in ('pay_provider', 'refund_requester')),
  resolution_note text,
  resolved_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create unique index disputes_one_open_per_exchange on disputes (exchange_id) where status = 'open';

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- helpers
create function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_roles where user_id = auth.uid())
$$;

create function is_participant(p_exchange uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from exchanges where id = p_exchange and auth.uid() in (requester_id, provider_id))
$$;

create function require_admin() returns void language plpgsql stable security definer set search_path = public as $$
begin if not is_admin() then raise exception 'not_admin'; end if; end $$;

create function wallet_of(uid uuid)
returns table (earned int, spent int, reserved int, available int)
language sql stable security definer set search_path = public as $$
  select e, s, r, e - s - r from (
    select
      coalesce(sum(amount) filter (where type in ('earned', 'granted')), 0)::int as e,
      coalesce(sum(amount) filter (where type = 'spent'), 0)::int as s,
      (coalesce(sum(amount) filter (where type = 'reserved'), 0)
        - coalesce(sum(amount) filter (where type = 'released'), 0))::int as r
    from credit_transactions where member_id = uid
  ) t
$$;

create function my_wallet() returns table (earned int, spent int, reserved int, available int)
language sql stable security definer set search_path = public as $$
  select * from wallet_of(auth.uid())
$$;

create function _notify(p_user uuid, p_type text, p_title text, p_body text, p_link text) returns void
language sql security definer set search_path = public as $$
  insert into notifications (user_id, type, title, body, link) values (p_user, p_type, p_title, p_body, p_link)
$$;

create function _audit(p_action text, p_entity text, p_entity_id uuid, p_details jsonb) returns void
language sql security definer set search_path = public as $$
  insert into audit_log (actor_id, action, entity, entity_id, details) values (auth.uid(), p_action, p_entity, p_entity_id, p_details)
$$;

-- New auth user -> profile (+ optional welcome grant, default 0)
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text; v_welcome int;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1));
  if char_length(v_name) < 2 then v_name := 'Member ' || substr(new.id::text, 1, 6); end if;
  insert into profiles (id, display_name, country, timezone)
  values (new.id, left(v_name, 60), new.raw_user_meta_data ->> 'country', new.raw_user_meta_data ->> 'timezone');
  select value into v_welcome from app_settings where key = 'welcome_credits';
  if v_welcome > 0 then
    insert into credit_transactions (member_id, type, amount, description, idempotency_key)
    values (new.id, 'granted', v_welcome, 'Welcome credits', 'welcome:' || new.id);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ---------------------------------------------------------------- credit engine (all server-side)
create function _settle_paid(x exchanges) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into credit_transactions (member_id, exchange_id, type, amount, description, idempotency_key) values
    (x.requester_id, x.id, 'released', x.credits, 'Reservation released: ' || x.title, 'release:' || x.id),
    (x.requester_id, x.id, 'spent', x.credits, 'Credits used: ' || x.title, 'spent:' || x.id),
    (x.provider_id, x.id, 'earned', x.credits, 'Credits earned: ' || x.title, 'earned:' || x.id);
  update exchanges set status = 'completed', completed_at = now() where id = x.id;
end $$;

create function _settle_refund(x exchanges, p_status text) returns void language plpgsql security definer set search_path = public as $$
begin
  if x.status in ('accepted', 'delivered', 'disputed') then
    insert into credit_transactions (member_id, exchange_id, type, amount, description, idempotency_key)
    values (x.requester_id, x.id, 'released', x.credits, 'Reservation released: ' || x.title, 'release:' || x.id);
  end if;
  update exchanges set status = p_status where id = x.id;
end $$;

create function create_exchange(p_service_id uuid, p_request_id uuid, p_scope text, p_minutes int default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  s services%rowtype; r service_requests%rowtype;
  v_req uuid; v_prov uuid; v_min int; v_title text; v_id uuid; v_max int; v_other uuid;
begin
  if me is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from profiles where id = me and status = 'active') then raise exception 'account_inactive'; end if;
  if (p_service_id is null) = (p_request_id is null) then raise exception 'provide_service_or_request'; end if;
  select value into v_max from app_settings where key = 'max_exchange_minutes';

  if p_service_id is not null then
    select * into s from services where id = p_service_id and status = 'active';
    if not found then raise exception 'service_unavailable'; end if;
    v_req := me; v_prov := s.provider_id; v_min := coalesce(p_minutes, s.estimated_minutes); v_title := s.title;
  else
    select * into r from service_requests where id = p_request_id and status = 'open';
    if not found then raise exception 'request_unavailable'; end if;
    v_prov := me; v_req := r.requester_id; v_min := coalesce(p_minutes, r.estimated_minutes); v_title := r.title;
  end if;

  if v_req = v_prov then raise exception 'cannot_exchange_with_self'; end if;
  if v_min % 30 <> 0 or v_min < 30 or v_min > v_max then raise exception 'invalid_duration'; end if;
  v_other := case when v_req = me then v_prov else v_req end;
  if not exists (select 1 from profiles where id = v_other and status = 'active') then raise exception 'member_unavailable'; end if;
  if v_req = me and (select available from wallet_of(me)) < v_min / 30 then raise exception 'insufficient_credits'; end if;

  insert into exchanges (service_id, request_id, requester_id, provider_id, initiated_by, title, scope, credits)
  values (p_service_id, p_request_id, v_req, v_prov, me, v_title, left(p_scope, 1000), v_min / 30)
  returning id into v_id;

  perform _notify(v_other, 'exchange_requested', 'New exchange request', v_title, '/exchanges/' || v_id);
  return v_id;
end $$;

create function accept_exchange(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype; me uuid := auth.uid();
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if x.status <> 'requested' then raise exception 'invalid_state'; end if;
  if me = x.initiated_by or me not in (x.requester_id, x.provider_id) then raise exception 'not_allowed'; end if;
  -- Serialise every spend by this requester so two accepts cannot use the same balance.
  perform 1 from profiles where id = x.requester_id for update;
  if (select available from wallet_of(x.requester_id)) < x.credits then raise exception 'insufficient_credits'; end if;
  insert into credit_transactions (member_id, exchange_id, type, amount, description, idempotency_key)
  values (x.requester_id, x.id, 'reserved', x.credits, 'Credits reserved: ' || x.title, 'reserve:' || x.id);
  update exchanges set status = 'accepted', accepted_at = now() where id = x.id;
  perform _notify(x.initiated_by, 'exchange_accepted', 'Exchange accepted', x.title, '/exchanges/' || x.id);
end $$;

create function decline_exchange(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype; me uuid := auth.uid();
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if x.status <> 'requested' then raise exception 'invalid_state'; end if;
  if me = x.initiated_by or me not in (x.requester_id, x.provider_id) then raise exception 'not_allowed'; end if;
  update exchanges set status = 'declined' where id = x.id;
  perform _notify(x.initiated_by, 'exchange_declined', 'Exchange declined', x.title, '/exchanges/' || x.id);
end $$;

create function cancel_exchange(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype; me uuid := auth.uid();
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if me not in (x.requester_id, x.provider_id) then raise exception 'not_allowed'; end if;
  if x.status not in ('requested', 'accepted') then raise exception 'invalid_state'; end if;
  perform _settle_refund(x, 'cancelled');
  perform _notify(case when me = x.requester_id then x.provider_id else x.requester_id end,
    'exchange_cancelled', 'Exchange cancelled', x.title, '/exchanges/' || x.id);
end $$;

create function mark_delivered(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype;
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if auth.uid() <> x.provider_id then raise exception 'not_allowed'; end if;
  if x.status <> 'accepted' then raise exception 'invalid_state'; end if;
  update exchanges set status = 'delivered', delivered_at = now() where id = x.id;
  perform _notify(x.requester_id, 'exchange_delivered', 'Marked as delivered. Please confirm.', x.title, '/exchanges/' || x.id);
end $$;

create function confirm_completion(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype;
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if auth.uid() <> x.requester_id then raise exception 'not_allowed'; end if;
  if x.status <> 'delivered' then raise exception 'invalid_state'; end if;
  perform _settle_paid(x);
  perform _notify(x.provider_id, 'credits_earned', 'You earned ' || x.credits || ' credit' || case when x.credits = 1 then '' else 's' end, x.title, '/wallet');
end $$;

create function raise_dispute(p_id uuid, p_reason text) returns uuid language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype; me uuid := auth.uid(); v_id uuid;
begin
  select * into x from exchanges where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if me not in (x.requester_id, x.provider_id) then raise exception 'not_allowed'; end if;
  if x.status not in ('accepted', 'delivered') then raise exception 'invalid_state'; end if;
  insert into disputes (exchange_id, raised_by, reason) values (x.id, me, p_reason) returning id into v_id;
  update exchanges set status = 'disputed' where id = x.id;   -- credits stay reserved
  perform _notify(case when me = x.requester_id then x.provider_id else x.requester_id end,
    'dispute_raised', 'A dispute was raised', x.title, '/exchanges/' || x.id);
  return v_id;
end $$;

create function admin_resolve_dispute(p_dispute uuid, p_outcome text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare d disputes%rowtype; x exchanges%rowtype;
begin
  perform require_admin();
  if p_outcome not in ('pay_provider', 'refund_requester') then raise exception 'invalid_outcome'; end if;
  select * into d from disputes where id = p_dispute for update;
  if not found or d.status <> 'open' then raise exception 'invalid_state'; end if;
  select * into x from exchanges where id = d.exchange_id for update;
  if x.status <> 'disputed' then raise exception 'invalid_state'; end if;
  if p_outcome = 'pay_provider' then perform _settle_paid(x); else perform _settle_refund(x, 'cancelled'); end if;
  update disputes set status = 'resolved', outcome = p_outcome, resolution_note = p_note,
    resolved_by = auth.uid(), resolved_at = now() where id = d.id;
  perform _audit('resolve_dispute', 'dispute', d.id, jsonb_build_object('outcome', p_outcome));
  perform _notify(x.requester_id, 'dispute_resolved', 'Dispute resolved', x.title, '/exchanges/' || x.id);
  perform _notify(x.provider_id, 'dispute_resolved', 'Dispute resolved', x.title, '/exchanges/' || x.id);
end $$;

-- Founding-member credits. Everyone starts at 0, so without a way to seed credits nobody could ever
-- spend first. Admin grants are recorded in the ledger and the audit log.
create function admin_grant_credits(p_member uuid, p_amount int, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_admin();
  if p_amount < 1 or p_amount > 100 then raise exception 'invalid_amount'; end if;
  insert into credit_transactions (member_id, type, amount, description, idempotency_key)
  values (p_member, 'granted', p_amount, 'Granted: ' || coalesce(nullif(p_reason, ''), 'founding member'), 'grant:' || gen_random_uuid());
  perform _audit('grant_credits', 'profile', p_member, jsonb_build_object('amount', p_amount, 'reason', p_reason));
  perform _notify(p_member, 'credits_granted', 'You received ' || p_amount || ' credits', p_reason, '/wallet');
end $$;

create function admin_set_member_status(p_member uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_admin();
  if p_status not in ('active', 'suspended') then raise exception 'invalid_status'; end if;
  update profiles set status = p_status where id = p_member and status <> 'deleted';
  perform _audit('set_member_status', 'profile', p_member, jsonb_build_object('status', p_status));
end $$;

create function admin_set_service_status(p_service uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_admin();
  if p_status not in ('active', 'paused', 'removed') then raise exception 'invalid_status'; end if;
  update services set status = p_status where id = p_service;
  perform _audit('set_service_status', 'service', p_service, jsonb_build_object('status', p_status));
end $$;

-- Account deletion: anonymise the profile and archive listings. Ledger rows stay (audit). The auth
-- user itself is removed by a service-role Edge Function (not included in the browser app).
create function delete_my_account() returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from exchanges where me in (requester_id, provider_id) and status in ('requested', 'accepted', 'delivered', 'disputed')) then
    raise exception 'open_exchanges';
  end if;
  update services set status = 'archived' where provider_id = me;
  update service_requests set status = 'closed' where requester_id = me and status = 'open';
  update profiles set display_name = 'Former member', country = null, timezone = null, bio = null,
    professional_background = null, skills = '{}', interests = '{}', needs = '{}', status = 'deleted' where id = me;
end $$;

-- Message notification
create function notify_new_message() returns trigger language plpgsql security definer set search_path = public as $$
declare x exchanges%rowtype;
begin
  select * into x from exchanges where id = new.exchange_id;
  perform _notify(case when new.sender_id = x.requester_id then x.provider_id else x.requester_id end,
    'message', 'New message', left(new.body, 80), '/exchanges/' || x.id);
  return new;
end $$;
create trigger messages_notify after insert on messages for each row execute function notify_new_message();

-- ---------------------------------------------------------------- public views
create view service_listings with (security_invoker = false) as
select s.id, s.title, s.category, s.description, s.deliverables, s.estimated_minutes, s.remote, s.languages, s.created_at,
       s.provider_id, p.display_name as provider_name, p.country as provider_country,
       (select round(avg(rating), 1) from reviews r where r.reviewee_id = s.provider_id) as provider_rating,
       (select count(*) from exchanges e where e.provider_id = s.provider_id and e.status = 'completed')::int as provider_completed
from services s join profiles p on p.id = s.provider_id
where s.status = 'active' and p.status = 'active';

create view request_listings with (security_invoker = false) as
select q.id, q.title, q.description, q.category, q.estimated_minutes, q.needed_by, q.created_at,
       q.requester_id, p.display_name as requester_name, p.country as requester_country
from service_requests q join profiles p on p.id = q.requester_id
where q.status = 'open' and p.status = 'active';

create view member_stats with (security_invoker = false) as
select p.id as member_id,
       (select count(*) from exchanges e where p.id in (e.requester_id, e.provider_id) and e.status = 'completed')::int as completed_exchanges,
       (select coalesce(sum(e.credits), 0) from exchanges e where e.provider_id = p.id and e.status = 'completed')::int as credits_given,
       (select round(avg(rating), 1) from reviews r where r.reviewee_id = p.id) as avg_rating,
       (select count(*) from reviews r where r.reviewee_id = p.id)::int as review_count
from profiles p where p.status = 'active';

-- ---------------------------------------------------------------- privileges + row level security
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

grant select on skills, service_listings to anon, authenticated;
grant select on app_settings, request_listings, member_stats to authenticated;
grant select on profiles, services, service_requests, exchanges, credit_transactions, messages,
  notifications, reviews, disputes, admin_roles, audit_log to authenticated;
grant update (display_name, country, timezone, bio, professional_background, skills, interests, needs, onboarded)
  on profiles to authenticated;
grant insert (provider_id, title, category, description, deliverables, estimated_minutes, remote, languages, status)
  on services to authenticated;
grant update (title, category, description, deliverables, estimated_minutes, remote, languages, status)
  on services to authenticated;
grant insert (requester_id, title, description, category, estimated_minutes, needed_by) on service_requests to authenticated;
grant update (title, description, category, estimated_minutes, needed_by, status) on service_requests to authenticated;
grant insert (exchange_id, sender_id, body) on messages to authenticated;
grant update (read) on notifications to authenticated;
grant insert (exchange_id, reviewer_id, reviewee_id, rating, comment) on reviews to authenticated;

-- RPC entry points members and admins may call
grant execute on function is_admin(), is_participant(uuid), my_wallet(),
  create_exchange(uuid, uuid, text, int), accept_exchange(uuid), decline_exchange(uuid), cancel_exchange(uuid),
  mark_delivered(uuid), confirm_completion(uuid), raise_dispute(uuid, text), delete_my_account(),
  admin_resolve_dispute(uuid, text, text), admin_grant_credits(uuid, int, text),
  admin_set_member_status(uuid, text), admin_set_service_status(uuid, text) to authenticated;

alter table app_settings enable row level security;
alter table profiles enable row level security;
alter table admin_roles enable row level security;
alter table skills enable row level security;
alter table services enable row level security;
alter table service_requests enable row level security;
alter table exchanges enable row level security;
alter table credit_transactions enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;
alter table reviews enable row level security;
alter table disputes enable row level security;
alter table audit_log enable row level security;

create policy skills_read on skills for select using (true);
create policy settings_read on app_settings for select to authenticated using (true);

create policy profiles_read on profiles for select to authenticated
  using (status = 'active' or id = (select auth.uid()) or is_admin());
create policy profiles_update_own on profiles for update to authenticated
  using (id = (select auth.uid()) and status = 'active') with check (id = (select auth.uid()));

create policy admin_roles_read_own on admin_roles for select to authenticated using (user_id = (select auth.uid()));
create policy audit_admin_read on audit_log for select to authenticated using (is_admin());

create policy services_read on services for select to authenticated
  using (status = 'active' or provider_id = (select auth.uid()) or is_admin());
create policy services_insert on services for insert to authenticated
  with check (provider_id = (select auth.uid()) and status in ('active', 'paused', 'archived')
              and exists (select 1 from profiles where id = (select auth.uid()) and status = 'active'));
create policy services_update_own on services for update to authenticated
  using (provider_id = (select auth.uid()) and status <> 'removed')
  with check (provider_id = (select auth.uid()) and status in ('active', 'paused', 'archived'));

create policy requests_read on service_requests for select to authenticated
  using (status = 'open' or requester_id = (select auth.uid()) or is_admin());
create policy requests_insert on service_requests for insert to authenticated
  with check (requester_id = (select auth.uid()) and exists (select 1 from profiles where id = (select auth.uid()) and status = 'active'));
create policy requests_update_own on service_requests for update to authenticated
  using (requester_id = (select auth.uid()) and status <> 'removed')
  with check (requester_id = (select auth.uid()) and status in ('open', 'closed'));

create policy exchanges_read on exchanges for select to authenticated
  using ((select auth.uid()) in (requester_id, provider_id) or is_admin());
create policy ledger_read_own on credit_transactions for select to authenticated
  using (member_id = (select auth.uid()) or is_admin());

create policy messages_read on messages for select to authenticated using (is_participant(exchange_id) or is_admin());
create policy messages_insert on messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and is_participant(exchange_id)
              and exists (select 1 from exchanges e where e.id = exchange_id and e.status not in ('declined', 'cancelled')));

create policy notifications_own on notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_mark_read on notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy reviews_read on reviews for select to authenticated using (true);
create policy reviews_insert on reviews for insert to authenticated
  with check (reviewer_id = (select auth.uid()) and exists (
    select 1 from exchanges e where e.id = exchange_id and e.status = 'completed'
      and ((e.requester_id = (select auth.uid()) and e.provider_id = reviewee_id)
        or (e.provider_id = (select auth.uid()) and e.requester_id = reviewee_id))));

create policy disputes_read on disputes for select to authenticated
  using (is_participant(exchange_id) or is_admin());
