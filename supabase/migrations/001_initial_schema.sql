-- ============================================================
-- Habita+ — Initial Schema Migration
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

create type public.user_role as enum ('citizen', 'municipality', 'ngo');

create type public.report_category as enum (
  'alojamento_ilegal',
  'condicoes_precarias',
  'risco_estrutural',
  'outro'
);

create type public.report_status as enum (
  'pendente',
  'em_analise',
  'resolvido'
);

create type public.location_type as enum (
  'refeitorio',
  'abrigo',
  'associacao',
  'gabinete',
  'saude',
  'outro'
);

create type public.guide_category as enum (
  'direitos_inquilino',
  'o_que_e_ilegal',
  'como_pedir_ajuda',
  'contactos_uteis'
);

-- ============================================================
-- TABLE: profiles
-- Extends auth.users with role and display name
-- ============================================================

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        public.user_role not null default 'citizen',
  name        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-create profile on user sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- TABLE: reports
-- ============================================================

create table public.reports (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- Classification
  category        public.report_category not null,
  severity        smallint not null default 1
                  check (severity between 1 and 3),
  status          public.report_status not null default 'pendente',

  -- Content
  description     text,
  photos          text[] not null default '{}',

  -- Location (WGS84)
  lat             double precision not null,
  lng             double precision not null,
  address_hint    text,           -- Optional free-text address context

  -- Identity
  anonymous       boolean not null default true,
  user_id         uuid references public.profiles(id) on delete set null,
  -- contact_email stored encrypted via pgcrypto; NULL if not provided
  contact_email   text,

  -- Internal notes (municipality/ngo only)
  internal_notes  text
);

create trigger reports_updated_at
  before update on public.reports
  for each row execute procedure public.set_updated_at();

-- Indexes
create index reports_status_idx     on public.reports(status);
create index reports_category_idx   on public.reports(category);
create index reports_severity_idx   on public.reports(severity desc);
create index reports_created_at_idx on public.reports(created_at desc);
create index reports_location_idx   on public.reports(lat, lng);

-- ============================================================
-- TABLE: support_locations
-- ============================================================

create table public.support_locations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  name        text not null,
  type        public.location_type not null,
  active      boolean not null default true,

  -- Location
  lat         double precision not null,
  lng         double precision not null,
  address     text,
  parish      text,           -- Freguesia

  -- Contact
  phone       text,
  email       text,
  website     text,

  -- Services description (multilingual via JSON)
  services_pt text[] not null default '{}',
  services_en text[] not null default '{}',
  services_fr text[] not null default '{}',

  -- Schedule
  schedule    text,

  -- Added by
  added_by    uuid references public.profiles(id) on delete set null
);

create trigger support_locations_updated_at
  before update on public.support_locations
  for each row execute procedure public.set_updated_at();

create index support_locations_type_idx   on public.support_locations(type);
create index support_locations_active_idx on public.support_locations(active);
create index support_locations_loc_idx    on public.support_locations(lat, lng);

-- ============================================================
-- TABLE: guide_entries
-- ============================================================

create table public.guide_entries (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  category    public.guide_category not null,
  order_index smallint not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- Multilingual content
  title_pt    text not null,
  title_en    text,
  title_fr    text,
  title_ar    text,

  content_pt  text not null,
  content_en  text,
  content_fr  text,
  content_ar  text
);

create trigger guide_entries_updated_at
  before update on public.guide_entries
  for each row execute procedure public.set_updated_at();

create index guide_entries_category_idx on public.guide_entries(category, order_index);
create index guide_entries_slug_idx     on public.guide_entries(slug);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles         enable row level security;
alter table public.reports          enable row level security;
alter table public.support_locations enable row level security;
alter table public.guide_entries    enable row level security;

-- Helper: get current user role
create or replace function public.get_my_role()
returns public.user_role
language sql
stable
security definer set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---- profiles ----

-- Users can read and update their own profile
create policy "profiles: own read"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles: own update"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Municipality and NGO can read all profiles
create policy "profiles: staff read all"
  on public.profiles for select
  using (public.get_my_role() in ('municipality', 'ngo'));

-- ---- reports ----

-- Anyone (including anonymous/unauthenticated) can insert a report
create policy "reports: public insert"
  on public.reports for insert
  with check (true);

-- Authenticated users can read their own non-anonymous reports
create policy "reports: own read"
  on public.reports for select
  using (
    not anonymous
    and user_id = auth.uid()
  );

-- Municipality and NGO can read all reports
create policy "reports: staff read all"
  on public.reports for select
  using (public.get_my_role() in ('municipality', 'ngo'));

-- Municipality and NGO can update status and internal_notes
create policy "reports: staff update"
  on public.reports for update
  using (public.get_my_role() in ('municipality', 'ngo'))
  with check (public.get_my_role() in ('municipality', 'ngo'));

-- ---- support_locations ----

-- Public read for active locations
create policy "locations: public read"
  on public.support_locations for select
  using (active = true);

-- Staff can read all (including inactive)
create policy "locations: staff read all"
  on public.support_locations for select
  using (public.get_my_role() in ('municipality', 'ngo'));

-- Municipality can insert/update/delete
create policy "locations: municipality insert"
  on public.support_locations for insert
  with check (public.get_my_role() = 'municipality');

create policy "locations: municipality update"
  on public.support_locations for update
  using (public.get_my_role() = 'municipality')
  with check (public.get_my_role() = 'municipality');

create policy "locations: municipality delete"
  on public.support_locations for delete
  using (public.get_my_role() = 'municipality');

-- ---- guide_entries ----

-- Public read for published entries
create policy "guide: public read"
  on public.guide_entries for select
  using (published = true);

-- Municipality can manage guide entries
create policy "guide: municipality manage"
  on public.guide_entries for all
  using (public.get_my_role() = 'municipality')
  with check (public.get_my_role() = 'municipality');

-- ============================================================
-- STORAGE BUCKETS  (run via Supabase dashboard or CLI)
-- ============================================================
-- The following is for reference; execute in Supabase dashboard:
--
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values (
--   'report-photos',
--   'report-photos',
--   true,
--   10485760,  -- 10 MB per file
--   array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
-- );
--
-- Storage RLS (report-photos):
-- INSERT: allow authenticated AND anon users (for anonymous reports)
-- SELECT: public (images are public)
