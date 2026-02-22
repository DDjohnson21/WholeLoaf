-- Run this in your Supabase project (SQL Editor) to create the signup_emails table
create table if not exists public.signup_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);
