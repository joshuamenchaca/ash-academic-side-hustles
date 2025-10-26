-- Run these in Supabase SQL editor to create required tables and storage bucket
-- 1) Profiles table
create table if not exists profiles (
  id uuid primary key,
  email text,
  full_name text,
  resume_url text,
  premium boolean default false,
  created_at timestamptz default now()
);

-- 2) Listings table
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  title text,
  description text,
  pay text,
  created_by uuid,
  created_at timestamptz default now()
);

-- Note: Supabase storage 'resumes' bucket can be created in Storage UI (call it 'resumes').
