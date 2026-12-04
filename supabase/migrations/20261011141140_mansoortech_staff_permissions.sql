create or replace function public.mt_commit_state(p_revision bigint,p_state jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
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
    update private.mt_staff_access set name=a->>'name',role=a->>'role',status=a->>'status' where email=(select email from public.mt_admin_profiles where id=(a->>'id')::uuid);
  end loop;
  update public.mt_state set revision=current_revision+1,version=(p_state->>'version')::integer,settings=p_state->'settings' where id=true;
  return true;
end $$;


drop function public.mt_grant_staff(text,text,text);
create function public.mt_grant_staff(p_email text,p_name text,p_role text,p_actor uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
  perform 1 from public.mt_state where id=true for update;
  if not exists(select 1 from public.mt_admin_profiles where id=p_actor and role='admin' and status='active') then raise exception 'admin_required'; end if;
  if p_role<>'admin' and exists(select 1 from public.mt_admin_profiles where lower(email)=lower(p_email) and role='admin' and status='active')
    and (select count(*) from public.mt_admin_profiles where role='admin' and status='active')<=1 then raise exception 'must_keep_admin'; end if;
  insert into private.mt_staff_access(email,name,role) values(lower(p_email),p_name,p_role) on conflict(email) do update set name=excluded.name,role=excluded.role,status='active';
  insert into public.mt_admin_profiles(id,email,name,role) select id,email,p_name,p_role from auth.users where lower(email)=lower(p_email)
    on conflict(id) do update set name=excluded.name,role=excluded.role,status='active',updated_at=now();
  insert into public.mt_audit(id,payload) select 'staff-'||pg_catalog.gen_random_uuid(),jsonb_build_object('id','staff-log-'||pg_catalog.gen_random_uuid(),'actor',name,'role','admin','action','ثبت دسترسی مدیر','module','administrators','record',p_email,'before','','after',p_role,'at',now()) from public.mt_admin_profiles where id=p_actor;
  update public.mt_state set revision=revision+1 where id=true;
end $$;
revoke all on function public.mt_grant_staff(text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.mt_grant_staff(text,text,text,uuid) to service_role;
