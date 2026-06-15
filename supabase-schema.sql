-- =========================================================================
-- Smart HR Interview & Hiring Portal - Supabase PostgreSQL Schema Script
-- Run this in the SQL Editor in your Supabase Dashboard
-- =========================================================================

-- 1. Create Profiles Table (Stores user roles and full names linked to Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text,
  role text not null check (role in ('candidate', 'hr', 'interviewer')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security) on Profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can update their own profile." on public.profiles
  for update using (auth.uid() = id);

-- 2. Create Jobs Table (Stores job listings posted by HR)
create table public.jobs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  department text not null,
  location text not null,
  description text not null,
  status text not null check (status in ('active', 'closed')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Jobs
alter table public.jobs enable row level security;

-- Jobs Policies
create policy "Jobs are viewable by everyone." on public.jobs
  for select using (true);

create policy "Only HR can insert/update jobs." on public.jobs
  for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'hr'
    )
  );

-- 3. Create Applications Table (Candidate job submissions)
create table public.applications (
  id uuid default gen_random_uuid() primary key,
  candidate_id uuid references public.profiles(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete cascade not null,
  resume_url text not null,
  status text not null check (status in ('applied', 'screening', 'interview', 'offered', 'rejected')) default 'applied',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Applications
alter table public.applications enable row level security;

-- Applications Policies
create policy "Candidates can view own applications." on public.applications
  for select using (auth.uid() = candidate_id);

create policy "HR and Interviewers can view all applications." on public.applications
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('hr', 'interviewer')
    )
  );

create policy "Candidates can submit applications." on public.applications
  for insert with check (auth.uid() = candidate_id);

create policy "Only HR can update application status." on public.applications
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'hr'
    )
  );

-- 4. Create Interviews Table (Scheduled interview rounds and reviews)
create table public.interviews (
  id uuid default gen_random_uuid() primary key,
  application_id uuid references public.applications(id) on delete cascade not null,
  interviewer_id uuid references public.profiles(id) on delete cascade not null,
  scheduled_at timestamp with time zone not null,
  video_link text,
  status text not null check (status in ('scheduled', 'completed', 'cancelled')) default 'scheduled',
  feedback text,
  score integer check (score >= 1 and score <= 5),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Interviews
alter table public.interviews enable row level security;

-- Interviews Policies
create policy "Users can view interviews relevant to them." on public.interviews
  for select using (
    exists (
      select 1 from public.applications
      where id = application_id and candidate_id = auth.uid()
    ) or
    interviewer_id = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'hr'
    )
  );

create policy "Only HR can schedule interviews." on public.interviews
  for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'hr'
    )
  );

create policy "HR and assigned interviewer can update interviews." on public.interviews
  for update using (
    interviewer_id = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'hr'
    )
  );

-- =========================================================================
-- TRIGGER: Auto-create user profiles on Sign Up
-- =========================================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'New Member'),
    coalesce(new.raw_user_meta_data->>'role', 'candidate')
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =========================================================================
-- SEED DATA: Insert default jobs to start with
-- =========================================================================
insert into public.jobs (title, department, location, description, status)
values 
  ('Senior React Developer', 'Engineering', 'Remote, US/India', 'We are looking for a senior front-end engineer to lead our dashboard experience. Experience with React, Vite, Tailwind CSS, and state management is required.', 'active'),
  ('HR Manager & Recruiter', 'People Operations', 'New York, NY (Hybrid)', 'Join our growing team and manage our hiring pipeline. You will be responsible for screening candidates, scheduling interviews, and issuing offer letters.', 'active'),
  ('Product Designer', 'Design', 'Remote', 'Looking for a UI/UX designer who can craft premium user interfaces and create high-fidelity interactive prototypes in Figma.', 'active');
