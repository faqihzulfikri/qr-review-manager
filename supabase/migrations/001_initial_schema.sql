-- QR Review Manager: multi-tenant foundation
create extension if not exists pgcrypto;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);

create or replace function public.add_org_owner_membership()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.organization_members (organization_id,user_id,role)
  values (new.id,new.owner_id,'owner');
  return new;
end;
$$;

create trigger organization_owner_membership
after insert on public.organizations
for each row execute function public.add_org_owner_membership();

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  address text,
  google_review_url text,
  created_at timestamptz not null default now()
);

create table public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  code text not null unique,
  destination_url text,
  status text not null default 'pending' check (status in ('pending','active','disabled')),
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint destination_required_when_active check (status <> 'active' or destination_url is not null)
);

create table public.scan_logs (
  id bigint generated always as identity primary key,
  qr_id uuid not null references public.qr_codes(id) on delete cascade,
  scanned_at timestamptz not null default now(),
  device_type text
);

create index organizations_owner_idx on public.organizations(owner_id);
create index members_user_idx on public.organization_members(user_id);
create index businesses_org_idx on public.businesses(organization_id);
create index qr_codes_org_idx on public.qr_codes(organization_id);
create index qr_codes_code_idx on public.qr_codes(code);
create index scan_logs_qr_time_idx on public.scan_logs(qr_id,scanned_at desc);

-- Helper: caller must be a member of the organization.
create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
  );
$$;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.businesses enable row level security;
alter table public.qr_codes enable row level security;
alter table public.scan_logs enable row level security;

create policy "members read own organizations" on public.organizations
for select to authenticated using (public.is_org_member(id));
create policy "authenticated users create organization" on public.organizations
for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "owners update organization" on public.organizations
for update to authenticated using (
  exists(select 1 from public.organization_members m where m.organization_id=id and m.user_id=(select auth.uid()) and m.role='owner')
) with check (
  exists(select 1 from public.organization_members m where m.organization_id=id and m.user_id=(select auth.uid()) and m.role='owner')
);

create policy "members read memberships" on public.organization_members
for select to authenticated using (public.is_org_member(organization_id));
-- No direct client insert/update/delete for memberships. Membership is created by trigger.

create policy "members manage businesses" on public.businesses
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members manage qr codes" on public.qr_codes
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

-- Scan logs are private to members; public redirect endpoint will be added
-- later using a narrowly scoped server-side function, not broad anonymous table access.
create policy "members read scan logs" on public.scan_logs
for select to authenticated using (
  exists(select 1 from public.qr_codes q where q.id=qr_id and public.is_org_member(q.organization_id))
);

grant usage on schema public to authenticated;
grant select, insert, update on public.organizations to authenticated;
grant select on public.organization_members to authenticated;
grant select, insert, update, delete on public.businesses to authenticated;
grant select, insert, update, delete on public.qr_codes to authenticated;
grant select on public.scan_logs to authenticated;
