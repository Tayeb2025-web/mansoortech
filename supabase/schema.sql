-- Supabase is the only production backend. No browser role has direct access
-- to operational records. JWT and per-module permissions are checked by Edge.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table public.mt_state (id boolean primary key default true check(id), revision bigint not null default 0, version integer not null default 1, settings jsonb not null default '{}');
insert into public.mt_state(id) values(true);
create table public.mt_products (id text primary key, payload jsonb not null, sku text generated always as (payload->>'sku') stored, status text generated always as (payload->>'status') stored);
create unique index mt_products_sku_unique on public.mt_products(lower(sku));
create table public.mt_devices (id text primary key, payload jsonb not null, product_id text generated always as (payload->>'productId') stored references public.mt_products(id), serial text generated always as (payload->>'serial') stored, status text generated always as (payload->>'status') stored);
create unique index mt_devices_serial_unique on public.mt_devices(lower(serial));
create index mt_devices_product_status on public.mt_devices(product_id,status);
create table public.mt_orders (id text primary key, payload jsonb not null, request_key text generated always as (payload->>'key') stored unique, user_id uuid generated always as (nullif(payload->>'userId','')::uuid) stored, status text generated always as (payload->>'status') stored);
create index mt_orders_user on public.mt_orders(user_id);
create index mt_orders_status on public.mt_orders(status);
create table public.mt_payments (id text primary key, payload jsonb not null, order_id text generated always as (payload->>'orderId') stored references public.mt_orders(id));
create index mt_payments_order on public.mt_payments(order_id);
create table public.mt_refunds (id text primary key, payload jsonb not null, order_id text generated always as (payload->>'orderId') stored references public.mt_orders(id), payment_id text generated always as (payload->>'paymentId') stored references public.mt_payments(id), amount bigint generated always as ((payload->>'amount')::bigint) stored check(amount>0));
create index mt_refunds_payment on public.mt_refunds(payment_id);
create index mt_refunds_order on public.mt_refunds(order_id);
create table public.mt_invoices (id text primary key, payload jsonb not null, order_id text generated always as (payload->>'orderId') stored references public.mt_orders(id));
create index mt_invoices_order on public.mt_invoices(order_id);
create table public.mt_entities (module text not null, id text not null, payload jsonb not null, primary key(module,id));
create table public.mt_movements (id text primary key, payload jsonb not null, product_id text generated always as (payload->>'productId') stored references public.mt_products(id));
create index mt_movements_product on public.mt_movements(product_id);
create table public.mt_audit (id text primary key, payload jsonb not null);
create table public.mt_admin_profiles (id uuid primary key references auth.users(id) on delete cascade, email text not null, name text not null, role text not null check(role in ('admin','manager','inventory','accountant','support','content','analyst')), status text not null default 'active' check(status in ('active','inactive')), updated_at timestamptz not null default now());
create table public.mt_customer_profiles (id uuid primary key references auth.users(id) on delete cascade, name text not null default '', email text not null);
create table private.mt_staff_access (email text primary key, name text not null, role text not null check(role in ('admin','manager','inventory','accountant','support','content','analyst')), status text not null default 'active');
create table private.mt_activation (token_hash text primary key, email text not null, expires_at timestamptz not null, claimed_at timestamptz);
create table private.mt_rate_limits (key text primary key, window_start timestamptz not null, count integer not null);

do $$ declare t text; begin
  foreach t in array array['mt_state','mt_products','mt_devices','mt_orders','mt_payments','mt_refunds','mt_invoices','mt_entities','mt_movements','mt_audit','mt_admin_profiles','mt_customer_profiles'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
end $$;
alter table private.mt_staff_access enable row level security;
alter table private.mt_activation enable row level security;
alter table private.mt_rate_limits enable row level security;
grant all on all tables in schema private to service_role;
grant select on public.mt_admin_profiles,public.mt_customer_profiles to authenticated;
create policy mt_admin_own on public.mt_admin_profiles for select to authenticated using(id=(select auth.uid()));
create policy mt_customer_own on public.mt_customer_profiles for select to authenticated using(id=(select auth.uid()));

-- Trigger has privileged access only to the fixed allowlist. It never trusts
-- user_metadata for roles. A normal signup can only get a customer profile.
create function private.mt_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.mt_customer_profiles(id,name,email) values(new.id,coalesce(new.raw_user_meta_data->>'name',''),coalesce(new.email,''));
  insert into public.mt_admin_profiles(id,email,name,role,status)
    select new.id,new.email,a.name,a.role,a.status from private.mt_staff_access a where a.email=lower(new.email) and a.status='active';
  return new;
end $$;
revoke all on function private.mt_new_user() from public,anon,authenticated;
create trigger mt_on_auth_user_created after insert on auth.users for each row execute function private.mt_new_user();

-- A consistent snapshot is one SQL statement. Service-only RPCs run as invoker,
-- so the privilege boundary is the Edge service key, never a public client key.
create function public.mt_read_state() returns jsonb language sql security invoker set search_path='' as $$
select jsonb_build_object('version',s.version,'revision',s.revision,'settings',s.settings,
  'products',coalesce((select jsonb_agg(payload order by id) from public.mt_products),'[]'),
  'devices',coalesce((select jsonb_agg(payload order by id) from public.mt_devices),'[]'),
  'orders',coalesce((select jsonb_agg(payload order by payload->>'createdAt' desc,id) from public.mt_orders),'[]'),
  'payments',coalesce((select jsonb_agg(payload order by payload->>'createdAt' desc,id) from public.mt_payments),'[]'),
  'refunds',coalesce((select jsonb_agg(payload order by payload->>'createdAt' desc,id) from public.mt_refunds),'[]'),
  'invoices',coalesce((select jsonb_agg(payload order by payload->>'createdAt' desc,id) from public.mt_invoices),'[]'),
  'movements',coalesce((select jsonb_agg(payload order by payload->>'at' desc,id) from public.mt_movements),'[]'),
  'audit',coalesce((select jsonb_agg(payload order by payload->>'at' desc,id) from public.mt_audit),'[]'),
  'entities',coalesce((select jsonb_object_agg(module,records) from (select module,jsonb_agg(payload order by payload->>'updatedAt' desc,id) records from public.mt_entities group by module) e),'{}') ||
    jsonb_build_object('administrators',coalesce((select jsonb_agg(jsonb_build_object('id',id,'email',email,'name',name,'role',role,'status',status,'updatedAt',updated_at)) from public.mt_admin_profiles),'[]')))
from public.mt_state s where s.id=true;
$$;

create function private.mt_upsert_records(p_table regclass,p_records jsonb) returns void language plpgsql security invoker set search_path='' as $$
begin
  execute format('insert into %s(id,payload) select r->>''id'',r from jsonb_array_elements($1) r on conflict(id) do update set payload=excluded.payload where %s.payload is distinct from excluded.payload',p_table,p_table) using coalesce(p_records,'[]');
end $$;
create function public.mt_commit_state(p_revision bigint,p_state jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
declare current_revision bigint; a jsonb; begin
  select revision into current_revision from public.mt_state where id=true for update;
  if current_revision<>p_revision then return false; end if;
  perform private.mt_upsert_records('public.mt_products',p_state->'products');
  perform private.mt_upsert_records('public.mt_devices',p_state->'devices');
  perform private.mt_upsert_records('public.mt_orders',p_state->'orders');
  perform private.mt_upsert_records('public.mt_payments',p_state->'payments');
  perform private.mt_upsert_records('public.mt_refunds',p_state->'refunds');
  perform private.mt_upsert_records('public.mt_invoices',p_state->'invoices');
  perform private.mt_upsert_records('public.mt_movements',p_state->'movements');
  perform private.mt_upsert_records('public.mt_audit',p_state->'audit');
  insert into public.mt_entities(module,id,payload) select e.key,r->>'id',r from jsonb_each(p_state->'entities') e cross join lateral jsonb_array_elements(e.value) r where e.key<>'administrators'
    on conflict(module,id) do update set payload=excluded.payload where public.mt_entities.payload is distinct from excluded.payload;
  for a in select value from jsonb_array_elements(coalesce(p_state->'entities'->'administrators','[]')) loop
    update public.mt_admin_profiles set name=a->>'name',role=a->>'role',status=a->>'status',updated_at=now() where id=(a->>'id')::uuid and (name,role,status) is distinct from (a->>'name',a->>'role',a->>'status');
  end loop;
  update public.mt_state set revision=current_revision+1,version=(p_state->>'version')::integer,settings=p_state->'settings' where id=true;
  return true;
end $$;

create function public.mt_limit(p_key text,p_limit integer) returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; begin
  delete from private.mt_rate_limits where window_start<now()-interval '1 day';
  insert into private.mt_rate_limits(key,window_start,count) values(p_key,now(),1)
    on conflict(key) do update set count=case when private.mt_rate_limits.window_start<now()-interval '10 minutes' then 1 else private.mt_rate_limits.count+1 end,
      window_start=case when private.mt_rate_limits.window_start<now()-interval '10 minutes' then now() else private.mt_rate_limits.window_start end returning count into n;
  return n<=p_limit;
end $$;
create function public.mt_claim_activation(p_hash text) returns text language plpgsql security invoker set search_path='' as $$
declare target_email text; begin
  update private.mt_activation set claimed_at=now() where token_hash=p_hash and claimed_at is null and expires_at>now() returning email into target_email;
  return target_email;
end $$;
create function public.mt_grant_staff(p_email text,p_name text,p_role text) returns void language plpgsql security invoker set search_path='' as $$
begin
  insert into private.mt_staff_access(email,name,role) values(lower(p_email),p_name,p_role) on conflict(email) do update set name=excluded.name,role=excluded.role,status='active';
  insert into public.mt_admin_profiles(id,email,name,role) select id,email,p_name,p_role from auth.users where lower(email)=lower(p_email)
    on conflict(id) do update set name=excluded.name,role=excluded.role,status='active',updated_at=now();
  update public.mt_state set revision=revision+1 where id=true;
end $$;
revoke all on all functions in schema private from public,anon,authenticated;
grant execute on all functions in schema private to service_role;
revoke all on function public.mt_read_state(),public.mt_commit_state(bigint,jsonb),public.mt_limit(text,integer),public.mt_claim_activation(text),public.mt_grant_staff(text,text,text) from public,anon,authenticated;
grant execute on function public.mt_read_state(),public.mt_commit_state(bigint,jsonb),public.mt_limit(text,integer),public.mt_claim_activation(text),public.mt_grant_staff(text,text,text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-media','product-media',true,5242880,array['image/webp','image/jpeg','image/png']);
-- Direct writes to Storage have no policies: only the authenticated Edge upload
-- operation, with staff authorization and format checks, can upload.
