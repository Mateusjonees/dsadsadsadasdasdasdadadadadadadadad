-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create users table
create table users (
    id uuid references auth.users primary key,
    username text unique,
    full_name text,
    role text,
    tab_access jsonb,
    created_at timestamptz default now()
);

-- Create clients table
create table clients (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    email text,
    phone text,
    address text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Create employees table
create table employees (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    role text,
    email text,
    phone text,
    address text,
    hire_date date,
    status text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Create schedules table
create table schedules (
    id uuid default uuid_generate_v4() primary key,
    client_id uuid references clients(id),
    employee_id uuid references employees(id),
    service_type text,
    date_time timestamptz,
    status text,
    notes text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Create stock table
create table stock (
    id uuid default uuid_generate_v4() primary key,
    item_name text not null,
    quantity integer not null default 0,
    min_quantity integer default 0,
    unit text,
    category text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Create financial_records table
create table financial_records (
    id uuid default uuid_generate_v4() primary key,
    type text not null,
    amount decimal not null,
    description text,
    date date not null,
    category text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
