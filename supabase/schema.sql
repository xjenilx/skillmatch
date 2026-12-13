-- ============================================================
-- SkillMatch — Supabase Schema
-- Run this in the Supabase SQL Editor to set up the database.
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ───────────────────────────────────────────────
-- Extends auth.users. Created automatically via trigger.
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text,
  email         text,
  role          text check (role in ('seeker', 'recruiter')) default 'seeker',
  title         text,
  bio           text,
  location      text,
  company       text,
  avatar_color  text default 'bg-blue-500',
  skills        text[] default '{}',
  created_at    timestamptz default now()
);

-- Auto-create a profile row on new signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── JOBS ───────────────────────────────────────────────────
create table if not exists public.jobs (
  id               uuid primary key default uuid_generate_v4(),
  recruiter_id     uuid references public.profiles(id) on delete cascade,
  recruiter_name   text,
  title            text not null,
  company          text not null,
  company_logo     text,
  company_color    text default 'bg-blue-600',
  location         text,
  type             text default 'Full-time',
  salary           text,
  description      text,
  responsibilities text[],
  required_skills  text[] default '{}',
  nice_to_have     text[] default '{}',
  applicant_count  int default 0,
  posted_at        date default current_date,
  created_at       timestamptz default now()
);

-- ─── APPLICATIONS ───────────────────────────────────────────
create table if not exists public.applications (
  id          uuid primary key default uuid_generate_v4(),
  job_id      uuid references public.jobs(id) on delete cascade,
  seeker_id   uuid references public.profiles(id) on delete cascade,
  status      text default 'applied'
              check (status in ('applied','reviewing','interviewed','offer','rejected')),
  cover_note  text,
  applied_at  date default current_date,
  created_at  timestamptz default now(),
  unique(job_id, seeker_id)
);

-- Increment job applicant_count on new application
create or replace function public.increment_applicant_count()
returns trigger language plpgsql as $$
begin
  update public.jobs set applicant_count = applicant_count + 1
  where id = new.job_id;
  return new;
end;
$$;

drop trigger if exists on_application_inserted on public.applications;
create trigger on_application_inserted
  after insert on public.applications
  for each row execute procedure public.increment_applicant_count();

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────
alter table public.profiles    enable row level security;
alter table public.jobs        enable row level security;
alter table public.applications enable row level security;

-- Profiles: viewable by all authenticated users, editable by owner
create policy "profiles_select" on public.profiles for select using (auth.role() = 'authenticated');
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Jobs: readable by all authenticated, writable by recruiter who posted
create policy "jobs_select"  on public.jobs for select using (auth.role() = 'authenticated');
create policy "jobs_insert"  on public.jobs for insert with check (auth.uid() = recruiter_id);
create policy "jobs_update"  on public.jobs for update using (auth.uid() = recruiter_id);
create policy "jobs_delete"  on public.jobs for delete using (auth.uid() = recruiter_id);

-- Applications: seekers see their own; recruiters see apps for their jobs
create policy "applications_seeker_select" on public.applications
  for select using (
    auth.uid() = seeker_id or
    exists (select 1 from public.jobs where jobs.id = applications.job_id and jobs.recruiter_id = auth.uid())
  );
create policy "applications_insert" on public.applications
  for insert with check (auth.uid() = seeker_id);
create policy "applications_status_update" on public.applications
  for update using (
    exists (select 1 from public.jobs where jobs.id = applications.job_id and jobs.recruiter_id = auth.uid())
  );

-- ─── SEED DATA (sample jobs) ────────────────────────────────
-- Uncomment and run to pre-populate with sample data
-- (requires a recruiter profile row first)
/*
insert into public.jobs (title, company, company_logo, company_color, location, type, salary, description, required_skills)
values
  ('Senior Frontend Engineer', 'Vercel',    'V', 'bg-black',      'Remote (US)', 'Full-time', '$140k – $180k', 'Work on our dashboard and CLI.', array['React','TypeScript','Next.js','CSS','REST API']),
  ('Full-Stack Engineer',      'Linear',    'L', 'bg-indigo-600', 'Remote (Global)', 'Full-time', '$120k – $160k', 'Build features end-to-end.', array['React','TypeScript','Node.js','GraphQL','PostgreSQL']),
  ('Backend Engineer',         'Stripe',    'S', 'bg-violet-600', 'San Francisco, CA', 'Full-time', '$160k – $220k', 'Payments infrastructure.', array['Python','REST API','PostgreSQL','Redis','Docker','AWS']),
  ('ML Engineer',              'Anthropic', 'A', 'bg-orange-600', 'San Francisco, CA', 'Full-time', '$200k – $280k', 'Train large language models.', array['Python','Machine Learning','PyTorch','Deep Learning','AWS']);
*/
