alter table public.profile
  add column if not exists owner_id uuid references auth.users (id) on delete set null,
  add column if not exists settings jsonb not null default '{
    "show_hero": true,
    "show_about": true,
    "show_skills": true,
    "show_projects": true,
    "show_contact": true,
    "show_learning_log": true,
    "accent_color": "#7695ff"
  }'::jsonb;

alter table public.profile
  alter column settings set default '{
    "show_hero": true,
    "show_about": true,
    "show_skills": true,
    "show_projects": true,
    "show_contact": true,
    "show_learning_log": true,
    "accent_color": "#7695ff"
  }'::jsonb;

update public.profile
set settings = settings || '{"show_hero": true}'::jsonb
where not (settings ? 'show_hero');

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.profile
      where id = 1 and owner_id = auth.uid()
    );
$$;

revoke all on function public.is_portfolio_admin() from public, anon, authenticated;
grant execute on function public.is_portfolio_admin() to authenticated;

revoke select, insert, update, delete on public.profile from anon, authenticated;
grant select (id, name, title, tagline, about, photo_url, cv_url, email, github, linkedin, settings, updated_at)
  on public.profile to anon, authenticated;
grant update (name, title, tagline, about, photo_url, cv_url, email, github, linkedin, settings, updated_at)
  on public.profile to authenticated;

drop policy if exists "Authenticated users can insert profile" on public.profile;
drop policy if exists "Authenticated users can update profile" on public.profile;
drop policy if exists "Authenticated users can delete profile" on public.profile;
create policy "Portfolio admin can update profile"
  on public.profile for update to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Authenticated users can insert skills" on public.skills;
drop policy if exists "Authenticated users can update skills" on public.skills;
drop policy if exists "Authenticated users can delete skills" on public.skills;
create policy "Portfolio admin can insert skills"
  on public.skills for insert to authenticated
  with check (public.is_portfolio_admin());
create policy "Portfolio admin can update skills"
  on public.skills for update to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "Portfolio admin can delete skills"
  on public.skills for delete to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Authenticated users can insert projects" on public.projects;
drop policy if exists "Authenticated users can update projects" on public.projects;
drop policy if exists "Authenticated users can delete projects" on public.projects;
create policy "Portfolio admin can insert projects"
  on public.projects for insert to authenticated
  with check (public.is_portfolio_admin());
create policy "Portfolio admin can update projects"
  on public.projects for update to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "Portfolio admin can delete projects"
  on public.projects for delete to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Authenticated users can insert learning log" on public.learning_log;
drop policy if exists "Authenticated users can update learning log" on public.learning_log;
drop policy if exists "Authenticated users can delete learning log" on public.learning_log;
create policy "Portfolio admin can insert learning log"
  on public.learning_log for insert to authenticated
  with check (public.is_portfolio_admin());
create policy "Portfolio admin can update learning log"
  on public.learning_log for update to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "Portfolio admin can delete learning log"
  on public.learning_log for delete to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Authenticated users can upload portfolio assets" on storage.objects;
drop policy if exists "Authenticated users can update portfolio assets" on storage.objects;
drop policy if exists "Authenticated users can delete portfolio assets" on storage.objects;
create policy "Portfolio admin can upload portfolio assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_portfolio_admin());
create policy "Portfolio admin can update portfolio assets"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio' and public.is_portfolio_admin());
create policy "Portfolio admin can delete portfolio assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_portfolio_admin());