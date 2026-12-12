-- ============================================================
-- Habita+ — Migration 003: Neon/Better Auth
-- Run this on a fresh Neon database instead of migrations 001+002.
-- ============================================================

-- ============================================================
-- Better Auth tables
-- ============================================================

create table if not exists "user" (
  id                text primary key,
  name              text not null,
  email             text not null unique,
  email_verified    boolean not null default false,
  image             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists "session" (
  id          text primary key,
  expires_at  timestamptz not null,
  token       text not null unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  ip_address  text,
  user_agent  text,
  user_id     text not null references "user"(id) on delete cascade
);

create table if not exists "account" (
  id                          text primary key,
  account_id                  text not null,
  provider_id                 text not null,
  user_id                     text not null references "user"(id) on delete cascade,
  access_token                text,
  refresh_token               text,
  id_token                    text,
  access_token_expires_at     timestamptz,
  refresh_token_expires_at    timestamptz,
  scope                       text,
  password                    text,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create table if not exists "verification" (
  id          text primary key,
  identifier  text not null,
  value       text not null,
  expires_at  timestamptz not null,
  created_at  timestamptz,
  updated_at  timestamptz
);

-- ============================================================
-- App tables (no auth.users dependency)
-- ============================================================

create table if not exists public.profiles (
  id          text primary key references "user"(id) on delete cascade,
  role        text not null default 'citizen'
              check (role in ('citizen', 'municipality', 'ngo')),
  name        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.reports (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  reference_id    text,
  category        text not null,
  severity_level  smallint not null default 1
                  check (severity_level between 1 and 3),
  status          text not null default 'pendente'
                  check (status in ('pendente', 'em_analise', 'resolvido', 'encerrado')),
  description     text,
  photos          text[] not null default '{}',
  lat             double precision,
  lng             double precision,
  address_hint    text,
  is_anonymous    boolean not null default true,
  user_id         text references public.profiles(id) on delete set null,
  contact_email   text,
  internal_notes  text
);

create index if not exists reports_status_idx     on public.reports(status);
create index if not exists reports_category_idx   on public.reports(category);
create index if not exists reports_severity_idx   on public.reports(severity_level desc);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists reports_location_idx   on public.reports(lat, lng);

create table if not exists public.support_locations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null,
  type        text not null
              check (type in ('refeitorio', 'abrigo', 'associacao', 'gabinete', 'saude', 'outro')),
  active      boolean not null default true,
  lat         double precision not null,
  lng         double precision not null,
  address     text,
  parish      text,
  phone       text,
  email       text,
  website     text,
  services_pt text[] not null default '{}',
  services_en text[] not null default '{}',
  services_fr text[] not null default '{}',
  schedule    text,
  added_by    text references public.profiles(id) on delete set null
);

create index if not exists support_locations_type_idx   on public.support_locations(type);
create index if not exists support_locations_active_idx on public.support_locations(active);
create index if not exists support_locations_loc_idx    on public.support_locations(lat, lng);

create table if not exists public.guide_entries (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  category    text not null
              check (category in ('direitos_inquilino', 'o_que_e_ilegal', 'como_pedir_ajuda', 'contactos_uteis')),
  order_index smallint not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  title_pt    text not null,
  title_en    text,
  title_fr    text,
  title_ar    text,
  content_pt  text not null,
  content_en  text,
  content_fr  text
);
