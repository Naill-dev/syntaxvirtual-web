-- Run once in the Supabase SQL editor. FIRST replace YOUR_ADMIN_EMAIL (both places).
begin;
update public.user_roles set role='super_admin' where user_id in (select id from auth.users where email='YOUR_ADMIN_EMAIL');
insert into public.user_roles(user_id, role) select u.id,'super_admin' from auth.users u
  where u.email='YOUR_ADMIN_EMAIL' and not exists (select 1 from public.user_roles r where r.user_id=u.id);
do $$ begin
  if not exists (select 1 from public.user_roles r join auth.users u on u.id=r.user_id where u.email='YOUR_ADMIN_EMAIL')
  then raise exception 'Admin email not found. Nothing was changed.'; end if;
end $$;

create or replace function public.is_staff() returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from user_roles where user_id=auth.uid()) $$;
create or replace function public.is_super_admin() returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from user_roles where user_id=auth.uid() and role='super_admin') $$;

-- Restrictive policies are combined with AND, so they narrow the old "any signed-in user" rules.
do $$ declare t record; begin
  for t in select schemaname, tablename from pg_tables
    where (schemaname='public' and rowsecurity) or (schemaname='storage' and tablename='objects') loop
    execute format('drop policy if exists staff_only on %I.%I', t.schemaname, t.tablename);
    execute format('create policy staff_only on %I.%I as restrictive for all to authenticated using (public.is_staff()) with check (public.is_staff())', t.schemaname, t.tablename);
  end loop;
end $$;

-- Only a super admin may change roles.
drop policy if exists roles_ins on public.user_roles;
drop policy if exists roles_upd on public.user_roles;
drop policy if exists roles_del on public.user_roles;
create policy roles_ins on public.user_roles as restrictive for insert to authenticated with check (public.is_super_admin());
create policy roles_upd on public.user_roles as restrictive for update to authenticated using (public.is_super_admin());
create policy roles_del on public.user_roles as restrictive for delete to authenticated using (public.is_super_admin());

-- Visitors cannot submit already-approved comments.
drop policy if exists comments_unapproved on public.article_comments;
create policy comments_unapproved on public.article_comments as restrictive for insert to anon, authenticated
  with check (coalesce(is_approved,false)=false or public.is_staff());
commit;

-- Check 1: any table listed here has NO row level security. Review it.
select tablename from pg_tables where schemaname='public' and not rowsecurity;
-- Check 2: review who has a role.
select u.email, r.role from public.user_roles r join auth.users u on u.id=r.user_id;
