create table if not exists public.profile (
  id integer primary key default 1 check (id = 1),
  name text not null,
  title text not null,
  tagline text not null default '',
  about text not null default '',
  photo_url text,
  cv_url text,
  email text,
  github text,
  linkedin text,
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  icon_url text,
  sort_order integer not null default 0,
  unique (category, name)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text not null,
  role text not null,
  tech_stack text[] not null default '{}',
  github_url text,
  live_url text,
  image_url text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_log (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  title text not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (date, title)
);

alter table public.profile enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.learning_log enable row level security;

drop policy if exists "Public can read profile" on public.profile;
create policy "Public can read profile"
  on public.profile for select to anon, authenticated
  using (true);
drop policy if exists "Authenticated users can insert profile" on public.profile;
create policy "Authenticated users can insert profile"
  on public.profile for insert to authenticated
  with check (true);
drop policy if exists "Authenticated users can update profile" on public.profile;
create policy "Authenticated users can update profile"
  on public.profile for update to authenticated
  using (true) with check (true);
drop policy if exists "Authenticated users can delete profile" on public.profile;
create policy "Authenticated users can delete profile"
  on public.profile for delete to authenticated
  using (true);

drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills"
  on public.skills for select to anon, authenticated
  using (true);
drop policy if exists "Authenticated users can insert skills" on public.skills;
create policy "Authenticated users can insert skills"
  on public.skills for insert to authenticated
  with check (true);
drop policy if exists "Authenticated users can update skills" on public.skills;
create policy "Authenticated users can update skills"
  on public.skills for update to authenticated
  using (true) with check (true);
drop policy if exists "Authenticated users can delete skills" on public.skills;
create policy "Authenticated users can delete skills"
  on public.skills for delete to authenticated
  using (true);

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select to anon, authenticated
  using (true);
drop policy if exists "Authenticated users can insert projects" on public.projects;
create policy "Authenticated users can insert projects"
  on public.projects for insert to authenticated
  with check (true);
drop policy if exists "Authenticated users can update projects" on public.projects;
create policy "Authenticated users can update projects"
  on public.projects for update to authenticated
  using (true) with check (true);
drop policy if exists "Authenticated users can delete projects" on public.projects;
create policy "Authenticated users can delete projects"
  on public.projects for delete to authenticated
  using (true);

drop policy if exists "Public can read learning log" on public.learning_log;
create policy "Public can read learning log"
  on public.learning_log for select to anon, authenticated
  using (true);
drop policy if exists "Authenticated users can insert learning log" on public.learning_log;
create policy "Authenticated users can insert learning log"
  on public.learning_log for insert to authenticated
  with check (true);
drop policy if exists "Authenticated users can update learning log" on public.learning_log;
create policy "Authenticated users can update learning log"
  on public.learning_log for update to authenticated
  using (true) with check (true);
drop policy if exists "Authenticated users can delete learning log" on public.learning_log;
create policy "Authenticated users can delete learning log"
  on public.learning_log for delete to authenticated
  using (true);

revoke insert, update, delete on public.profile, public.skills, public.projects, public.learning_log from anon;
grant select on public.profile, public.skills, public.projects, public.learning_log to anon, authenticated;
grant insert, update, delete on public.profile, public.skills, public.projects, public.learning_log to authenticated;

insert into public.profile (id, name, title, tagline, about, email, github, linkedin)
values (
  1,
  'Alex Morgan',
  'IT Undergraduate | Internship Candidate',
  'Building useful software through curiosity and steady iteration.',
  'I am an information technology undergraduate interested in full-stack development, accessible interfaces, and practical software that solves everyday problems.',
  'hello@example.com',
  'https://github.com',
  'https://www.linkedin.com'
)
on conflict (id) do nothing;

insert into public.skills (name, category, sort_order)
values
  ('TypeScript', 'Languages', 10),
  ('JavaScript', 'Languages', 20),
  ('Python', 'Languages', 30),
  ('React', 'Frontend', 10),
  ('Next.js', 'Frontend', 20),
  ('Node.js', 'Backend', 10),
  ('PostgreSQL', 'Backend', 20),
  ('Git', 'Tools', 10)
on conflict (category, name) do nothing;

insert into public.projects (title, description, role, tech_stack, featured, sort_order)
values
  (
    'Campus Flow',
    'A student-focused planner for organizing classes, tasks, and campus events in one place.',
    'Full-stack developer',
    array['Next.js', 'TypeScript', 'PostgreSQL'],
    true,
    10
  ),
  (
    'Study Circle',
    'A lightweight study-group finder that helps classmates coordinate around shared courses.',
    'Frontend developer',
    array['React', 'JavaScript', 'CSS'],
    false,
    20
  )
on conflict (title) do nothing;

insert into public.learning_log (date, title, notes)
values (
  date '2026-01-15',
  'Understanding session refresh',
  'Reviewed how server-rendered routes refresh and persist authentication cookies between requests.'
)
on conflict (date, title) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  10485760,
  array['image/webp', 'image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio assets are publicly readable" on storage.objects;
create policy "Portfolio assets are publicly readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'portfolio');
drop policy if exists "Authenticated users can upload portfolio assets" on storage.objects;
create policy "Authenticated users can upload portfolio assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio');
drop policy if exists "Authenticated users can update portfolio assets" on storage.objects;
create policy "Authenticated users can update portfolio assets"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio') with check (bucket_id = 'portfolio');
drop policy if exists "Authenticated users can delete portfolio assets" on storage.objects;
create policy "Authenticated users can delete portfolio assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio');