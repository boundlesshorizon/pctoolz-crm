-- ============================================================
-- PC TOOLZ Repair Shop CRM — Supabase schema
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

create extension if not exists "pgcrypto";

-- CUSTOMERS ---------------------------------------------------
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

-- DEVICES ------------------------------------------------------
create table if not exists devices (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  device_type text not null,        -- laptop | desktop | gpu | printer | other
  brand text,
  model text,
  serial_number text,
  created_at timestamptz not null default now()
);

-- REPAIR TICKETS -------------------------------------------------
create table if not exists repair_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number serial unique,
  customer_id uuid not null references customers(id) on delete cascade,
  device_id uuid not null references devices(id) on delete cascade,
  issue_description text not null,
  diagnosis text,
  status text not null default 'received',   -- see allowed values below
  priority text not null default 'normal',   -- low | normal | high | urgent
  estimated_cost numeric(10,2),
  final_cost numeric(10,2),
  date_received timestamptz not null default now(),
  date_completed timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- allowed status values (enforced at app layer + checked here)
alter table repair_tickets
  add constraint repair_tickets_status_check
  check (status in ('received','diagnosing','awaiting_parts','in_repair','ready_for_pickup','completed','cancelled'));

alter table repair_tickets
  add constraint repair_tickets_priority_check
  check (priority in ('low','normal','high','urgent'));

-- STATUS HISTORY (audit trail for the "status updates" feature) ---
create table if not exists ticket_status_history (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references repair_tickets(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);

-- keep updated_at fresh on every edit ------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tickets_updated_at on repair_tickets;
create trigger trg_tickets_updated_at
before update on repair_tickets
for each row execute function set_updated_at();

-- auto-log the first status entry when a ticket is created ---------
create or replace function log_initial_status()
returns trigger as $$
begin
  insert into ticket_status_history (ticket_id, status, note)
  values (new.id, new.status, 'Ticket created');
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_ticket_initial_status on repair_tickets;
create trigger trg_ticket_initial_status
after insert on repair_tickets
for each row execute function log_initial_status();

-- INDEXES -----------------------------------------------------------
create index if not exists idx_devices_customer on devices(customer_id);
create index if not exists idx_tickets_customer on repair_tickets(customer_id);
create index if not exists idx_tickets_device on repair_tickets(device_id);
create index if not exists idx_tickets_status on repair_tickets(status);
create index if not exists idx_status_history_ticket on ticket_status_history(ticket_id);

-- ROW LEVEL SECURITY --------------------------------------------------
-- This is a single-operator shop tool: any logged-in (authenticated)
-- user has full access. No public/anonymous access at all.
alter table customers enable row level security;
alter table devices enable row level security;
alter table repair_tickets enable row level security;
alter table ticket_status_history enable row level security;

create policy "authenticated full access" on customers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "authenticated full access" on devices
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "authenticated full access" on repair_tickets
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "authenticated full access" on ticket_status_history
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
