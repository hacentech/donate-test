-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create donations table
create table public.donations (
    id uuid default uuid_generate_v4() primary key,
    first_name text not null,
    last_name text not null,
    phone text not null,
    address text not null,
    amount numeric not null check (amount > 0),
    status text not null default 'pending' check (status in ('pending', 'confirmed')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    confirmed_at timestamp with time zone
);

-- Enable Row Level Security (RLS)
alter table public.donations enable row level security;

-- Create policy to allow anyone to insert a donation
create policy "Allow public inserts" on public.donations
    for insert
    with check (true);

-- Create policy to allow only authenticated users (admins) to select/update/delete donations
create policy "Allow authenticated users full access" on public.donations
    for all
    using (auth.role() = 'authenticated');

-- Additional performance indexes if needed
create index idx_donations_status on public.donations (status);
create index idx_donations_created_at on public.donations (created_at desc);
