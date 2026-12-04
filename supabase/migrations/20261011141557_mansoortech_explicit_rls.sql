do $$ declare schema_name text;table_name text; begin
foreach schema_name in array array['public','private'] loop
 for table_name in select tablename from pg_tables where schemaname=schema_name and tablename like 'mt_%' and tablename not in ('mt_admin_profiles','mt_customer_profiles') loop
  execute format('create policy mt_no_browser_access on %I.%I for all to anon, authenticated using (false) with check (false)',schema_name,table_name);
 end loop;
end loop;
end $$;
