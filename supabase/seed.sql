-- RoverLviv: demo data. Run once on an empty database, after the migrations.

begin;

-- ---------- Tariffs (UAH) ----------

insert into public.bike_types (code, name_en, name_uk, unlock_fee, price_per_minute, daily_cap) values
  ('classic', 'Classic bike', 'Класичний велосипед', 10, 1.00, 300),
  ('electric', 'Electric bike', 'Електровелосипед', 20, 2.50, 750);

-- ---------- Stations (coordinates checked against OpenStreetMap) ----------

insert into public.stations (name_en, name_uk, address, lat, lng, capacity) values
  ('Rynok Square', 'Площа Ринок', 'площа Ринок, 1', 49.8419, 24.0324, 12),
  ('Opera House', 'Оперний театр', 'проспект Свободи, 28', 49.8440, 24.0262, 12),
  ('Lviv Polytechnic', 'Львівська політехніка', 'вулиця Степана Бандери, 12', 49.8355, 24.0149, 14),
  ('Ivan Franko University', 'Університет Івана Франка', 'вулиця Університетська, 1', 49.8402, 24.0223, 10),
  ('Railway Station', 'Залізничний вокзал', 'площа Двірцева, 1', 49.8397, 23.9943, 15),
  ('Forum Lviv', 'Форум Львів', 'вулиця Під Дубом, 7Б', 49.8496, 24.0223, 10),
  ('Vysokyi Zamok', 'Високий Замок', 'вулиця Високий Замок', 49.8478, 24.0383, 8),
  ('Shevchenkivskyi Hai', 'Шевченківський гай', 'вулиця Чернеча Гора, 1', 49.8446, 24.0658, 8),
  ('Stryiskyi Park', 'Стрийський парк', 'Стрийський парк', 49.8228, 24.0262, 10),
  ('Lychakiv Cemetery', 'Личаківський цвинтар', 'вулиця Мечникова, 33', 49.8337, 24.0522, 6),
  ('Sykhiv', 'Сихів', 'проспект Червоної Калини, 60', 49.7945, 24.0537, 10),
  ('Bus Station Stryiska', 'Автовокзал «Стрийський»', 'вулиця Стрийська, 109', 49.7868, 24.0162, 8),
  ('Arena Lviv', 'Арена Львів', 'вулиця Стрийська, 199', 49.7748, 24.0287, 8),
  ('Victoria Gardens', 'Вікторія Ґарденс', 'вулиця Кульпарківська, 226А', 49.8075, 23.9782, 10);

-- ---------- Bikes: 50 classic + 20 electric ----------

with bikes_per_station (station_name, type_code, bike_count) as (
  values
    ('Rynok Square', 'classic', 5), ('Rynok Square', 'electric', 2),
    ('Opera House', 'classic', 5), ('Opera House', 'electric', 2),
    ('Lviv Polytechnic', 'classic', 6), ('Lviv Polytechnic', 'electric', 2),
    ('Ivan Franko University', 'classic', 5), ('Ivan Franko University', 'electric', 2),
    ('Railway Station', 'classic', 6), ('Railway Station', 'electric', 2),
    ('Forum Lviv', 'classic', 4), ('Forum Lviv', 'electric', 2),
    ('Vysokyi Zamok', 'classic', 2), ('Vysokyi Zamok', 'electric', 2),
    ('Shevchenkivskyi Hai', 'classic', 2), ('Shevchenkivskyi Hai', 'electric', 1),
    ('Stryiskyi Park', 'classic', 4), ('Stryiskyi Park', 'electric', 1),
    ('Lychakiv Cemetery', 'classic', 2),
    ('Sykhiv', 'classic', 3), ('Sykhiv', 'electric', 1),
    ('Bus Station Stryiska', 'classic', 2), ('Bus Station Stryiska', 'electric', 1),
    ('Arena Lviv', 'classic', 1), ('Arena Lviv', 'electric', 1),
    ('Victoria Gardens', 'classic', 3), ('Victoria Gardens', 'electric', 1)
),
-- One row per bike, numbered: classic bikes first, then electric.
numbered_bikes as (
  select
    row_number() over (order by t.id, s.id, i) as n,
    t.id as type_id,
    t.code as type_code,
    s.id as station_id
  from bikes_per_station b
  join public.stations s on s.name_en = b.station_name
  join public.bike_types t on t.code = b.type_code
  cross join generate_series(1, b.bike_count) as i
)
insert into public.bikes (code, type_id, station_id, battery_level)
select
  'RL-' || lpad(n::text, 4, '0'),
  type_id,
  station_id,
  case when type_code = 'electric' then 40 + (n * 7) % 61 end
from numbered_bikes
order by n;

-- Three single bikes plus every bike at Arena Lviv, so one station has nothing available.
update public.bikes
set status = 'maintenance'
where code in ('RL-0004', 'RL-0023', 'RL-0055')
   or station_id = (select id from public.stations where name_en = 'Arena Lviv');

-- ---------- Demo users ----------

-- They only own the demo trips: no password is set, so nobody can log in as them.
-- Their profiles are created by the on_auth_user_created trigger.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
  email, '', now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('full_name', full_name), now(), now(),
  '', '', '', ''
from (
  values
    ('demo1@example.com', 'Demo User 1'),
    ('demo2@example.com', 'Demo User 2'),
    ('demo3@example.com', 'Demo User 3')
) as demo (email, full_name);

-- ---------- Completed trips: 45 trips, one every 15 hours back from now ----------

with trip_numbers as (
  select
    n,
    case
      when n = 20 then 26 * 3600                    -- longer than one day
      when n in (10, 25, 38) then (310 + n) * 60    -- long enough to reach the daily cap
      else (8 + (n * 17) % 50) * 60 + (n * 13) % 60 -- ordinary trip of 8-58 minutes
    end as duration_seconds
  from generate_series(1, 45) as n
),
trip_data as (
  select
    u.id as user_id,
    b.id as bike_id,
    start_station.id as start_station_id,
    b.station_id as end_station_id,
    now() - n * interval '15 hours' as started_at,
    duration_seconds,
    greatest(1, ceil(duration_seconds / 60.0))::integer as minutes,
    t.unlock_fee,
    t.price_per_minute,
    t.daily_cap
  from trip_numbers
  join auth.users u on u.email = 'demo' || (n % 3 + 1) || '@example.com'
  join public.bikes b on b.code = 'RL-' || lpad(((n * 11) % 70 + 1)::text, 4, '0')
  join public.bike_types t on t.id = b.type_id
  join (select id, row_number() over (order by id) as position from public.stations) as start_station
    on start_station.position = (n * 5) % 14 + 1
)
insert into public.trips (
  user_id, bike_id, start_station_id, end_station_id,
  started_at, ended_at, duration_minutes, cost, status, created_at
)
select
  user_id, bike_id, start_station_id, end_station_id,
  started_at,
  started_at + duration_seconds * interval '1 second',
  minutes,
  -- Same formula as calculateTripCost on the server.
  round(unlock_fee + (minutes / 1440) * daily_cap + least((minutes % 1440) * price_per_minute, daily_cap), 2),
  'completed',
  started_at
from trip_data
order by started_at;

commit;
