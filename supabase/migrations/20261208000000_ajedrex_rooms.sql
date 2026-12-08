create table public.ajedrex_rooms (
  id uuid primary key,
  white_key text not null,
  black_key text,
  invite_key text not null,
  moves jsonb not null default '[]'::jsonb,
  revision integer not null default 0
);
alter table public.ajedrex_rooms enable row level security;
revoke all on table public.ajedrex_rooms from public, anon, authenticated;
grant select, insert, update on table public.ajedrex_rooms to service_role;
