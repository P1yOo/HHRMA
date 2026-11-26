-- HHRMA Hotel Bali · jalankan di Supabase SQL Editor
create type experience_level as enum ('fresh_graduate','junior','mid','senior','manager');
create type job_type as enum ('full_time','part_time','kontrak','magang');

create table jobs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null, hotel text not null,
  area text not null, department text not null,
  job_type job_type not null default 'full_time',
  experience_level experience_level not null,
  min_years int not null default 0,
  salary_min int, salary_max int,
  summary text,
  responsibilities text[] default '{}', requirements text[] default '{}', benefits text[] default '{}',
  contact_email text,
  is_featured boolean default false,
  status text not null default 'open' check (status in ('open','closed','draft')),
  posted_at timestamptz default now()
);
create index on jobs (status, posted_at desc);
create index on jobs (experience_level, area, department);

create table applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete cascade,
  full_name text not null, email text not null, phone text not null,
  cover_note text, cv_path text,
  status text default 'baru', created_at timestamptz default now()
);

-- Iklan. placement: feed | sticky | sidebar
create table ads (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('feed','sticky','sidebar')),
  sponsor text not null, headline text not null, body text, cta text default 'Lihat',
  url text, weight int default 1, active boolean default true
);

-- Sinyal perilaku untuk fuzzy engine (impression, click, dismiss, dwell, scroll)
create table ad_events (
  id bigserial primary key,
  ad_id uuid, placement text, event text not null,
  page text, density text, signals jsonb default '{}',
  session_id text, created_at timestamptz default now()
);

-- Parameter/aturan fuzzy engine (membership function, bobot) bisa disimpan di sini
create table ad_policy (key text primary key, value jsonb not null, updated_at timestamptz default now());

alter table jobs enable row level security;
alter table applications enable row level security;
alter table ads enable row level security;
alter table ad_events enable row level security;
alter table ad_policy enable row level security;

create policy "jobs_read" on jobs for select using (status = 'open');
create policy "ads_read" on ads for select using (active);
create policy "policy_read" on ad_policy for select using (true);
create policy "apply_insert" on applications for insert with check (true);
create policy "events_insert" on ad_events for insert with check (true);

insert into storage.buckets (id, name, public) values ('cv','cv',false) on conflict do nothing;
create policy "cv_upload" on storage.objects for insert with check (bucket_id = 'cv');

-- Submit job: publik hanya boleh membuat draft (ditinjau admin sebelum status 'open')
create policy "jobs_submit" on jobs for insert with check (status = 'draft');
