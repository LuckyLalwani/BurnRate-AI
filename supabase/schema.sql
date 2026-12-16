begin;

-- Store only the versioned display payload intended for share links.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  schema_version integer not null default 1 check (schema_version > 0),
  public_payload jsonb not null check (jsonb_typeof(public_payload) = 'object')
);

-- Keep contact information and consent off the report record.
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  report_id uuid references public.reports (id) on delete set null,
  email text not null check (char_length(btrim(email)) between 3 and 254),
  company_name text check (char_length(btrim(company_name)) between 1 and 120),
  role text check (char_length(btrim(role)) between 1 and 120),
  monthly_llm_spend_band text check (char_length(btrim(monthly_llm_spend_band)) between 1 and 80),
  purpose text not null check (purpose in ('report_email', 'meterline', 'price_alert')),
  marketing_opt_in boolean not null default false
);

create index leads_report_id_idx on public.leads (report_id);

alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- Public report routes resolve a share UUID server-side and return public_payload.
revoke all on table public.reports, public.leads from public, anon, authenticated, service_role;
grant select, insert on table public.reports to service_role;
grant insert on table public.leads to service_role;

commit;
