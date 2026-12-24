-- RoverLviv: initial database schema

-- ---------- Tables ----------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.bike_types (
  id bigint generated always as identity primary key,
  code text not null unique check (code in ('classic', 'electric')),
  name_en text not null,
  name_uk text not null,
  unlock_fee numeric(10, 2) not null check (unlock_fee >= 0),
  price_per_minute numeric(10, 2) not null check (price_per_minute >= 0),
  daily_cap numeric(10, 2) not null check (daily_cap >= 0),
  created_at timestamptz not null default now()
);

create table public.stations (
  id bigint generated always as identity primary key,
  name_en text not null unique,
  name_uk text not null unique,
  address text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  capacity integer not null check (capacity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.bikes (
  id bigint generated always as identity primary key,
  code text not null unique,
  type_id bigint not null references public.bike_types (id) on delete restrict,
  station_id bigint references public.stations (id) on delete restrict,
  status text not null default 'available'
    check (status in ('available', 'reserved', 'in_use', 'maintenance')),
  battery_level integer check (battery_level between 0 and 100),
  created_at timestamptz not null default now(),
  -- A bike has no station only while it is ridden; in maintenance both cases are allowed.
  constraint bikes_station_matches_status check (
    (status = 'in_use' and station_id is null)
    or (status in ('available', 'reserved') and station_id is not null)
    or status = 'maintenance'
  )
);

create table public.reservations (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  bike_id bigint not null references public.bikes (id) on delete restrict,
  station_id bigint not null references public.stations (id) on delete restrict,
  expires_at timestamptz not null,
  status text not null default 'active'
    check (status in ('active', 'converted', 'cancelled', 'expired')),
  created_at timestamptz not null default now()
);

create table public.trips (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  bike_id bigint not null references public.bikes (id) on delete restrict,
  start_station_id bigint not null references public.stations (id) on delete restrict,
  end_station_id bigint references public.stations (id) on delete restrict,
  started_at timestamptz not null default now(),
  ended_at timestamptz check (ended_at >= started_at),
  duration_minutes integer check (duration_minutes >= 1),
  cost numeric(10, 2) check (cost >= 0),
  status text not null default 'active' check (status in ('active', 'completed')),
  created_at timestamptz not null default now(),
  -- The result fields are empty during a trip and all filled in when it ends.
  constraint trips_result_matches_status check (
    (status = 'active' and num_nonnulls(end_station_id, ended_at, duration_minutes, cost) = 0)
    or (status = 'completed' and num_nonnulls(end_station_id, ended_at, duration_minutes, cost) = 4)
  )
);

create table public.malfunction_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  bike_id bigint not null references public.bikes (id) on delete restrict,
  category text not null
    check (category in ('brakes', 'chain', 'tire', 'battery', 'lights', 'other')),
  description text not null,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'resolved', 'rejected')),
  admin_comment text,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- Indexes ----------

-- At most one active reservation and one active trip per user and per bike.
create unique index reservations_one_active_per_user on public.reservations (user_id) where status = 'active';
create unique index reservations_one_active_per_bike on public.reservations (bike_id) where status = 'active';
create unique index trips_one_active_per_user on public.trips (user_id) where status = 'active';
create unique index trips_one_active_per_bike on public.trips (bike_id) where status = 'active';

create index reservations_active_expires_at on public.reservations (expires_at) where status = 'active';
create index trips_user_started_at on public.trips (user_id, started_at desc);
create index trips_ended_at on public.trips (ended_at);

create index bikes_type_id on public.bikes (type_id);
create index bikes_station_id on public.bikes (station_id);
create index reservations_user_id on public.reservations (user_id);
create index reservations_bike_id on public.reservations (bike_id);
create index reservations_station_id on public.reservations (station_id);
create index trips_bike_id on public.trips (bike_id);
create index trips_start_station_id on public.trips (start_station_id);
create index trips_end_station_id on public.trips (end_station_id);
create index malfunction_reports_user_id on public.malfunction_reports (user_id);
create index malfunction_reports_bike_id on public.malfunction_reports (bike_id);

-- ---------- Profile creation on sign-up ----------

-- The role is never read from sign-up metadata: the client controls it and could ask for 'admin'.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------

-- No policies on purpose: clients cannot read tables directly, only the server (secret key) can.
alter table public.profiles enable row level security;
alter table public.bike_types enable row level security;
alter table public.stations enable row level security;
alter table public.bikes enable row level security;
alter table public.reservations enable row level security;
alter table public.trips enable row level security;
alter table public.malfunction_reports enable row level security;
