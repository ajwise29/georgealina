-- RSVP storage for georgealina.com
-- Run once in Supabase: SQL Editor > New query > paste > Run.
--
-- Security model:
--   * The website uses the public "anon" key.
--   * anon may INSERT a reply and nothing else: no reading, editing or deleting.
--   * Only you (signed in to the Supabase dashboard) can see the replies.

create table if not exists public.rsvps (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  full_name      text not null check (char_length(full_name) between 1 and 120),
  email          text not null check (char_length(email) <= 200 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  attending      boolean not null,
  plus_one_name  text check (char_length(plus_one_name) <= 120),
  events         text[] not null default '{}'
                 check (events <@ array['friday','saturday','sunday']::text[]),
  dietary        text check (char_length(dietary) <= 300),
  song           text check (char_length(song) <= 200),
  message        text check (char_length(message) <= 1000)
);

alter table public.rsvps enable row level security;
alter table public.rsvps force row level security;

-- Remove default privileges, then allow anon to insert only these columns.
revoke all on table public.rsvps from anon, authenticated;
grant insert (full_name, email, attending, plus_one_name, events, dietary, song, message)
  on table public.rsvps to anon;

drop policy if exists "anon can submit rsvp" on public.rsvps;
create policy "anon can submit rsvp"
  on public.rsvps
  for insert
  to anon
  with check (true);

-- No select, update or delete policies exist, so anon cannot read or change replies.

-- Basic flood protection: at most 20 replies per minute across the whole site.
create or replace function public.rsvps_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.rsvps where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Too many replies, please try again shortly';
  end if;
  return new;
end;
$$;

drop trigger if exists rsvps_rate_limit on public.rsvps;
create trigger rsvps_rate_limit
  before insert on public.rsvps
  for each row execute function public.rsvps_rate_limit();

-- Handy view for you in the dashboard (Table Editor or SQL Editor).
create or replace view public.rsvp_summary
with (security_invoker = true) as
select
  count(*) filter (where attending)                                   as accepted,
  count(*) filter (where not attending)                               as declined,
  count(*) filter (where attending and plus_one_name is not null)     as plus_ones,
  count(*) filter (where 'friday'   = any(events))                    as friday,
  count(*) filter (where 'saturday' = any(events))                    as saturday,
  count(*) filter (where 'sunday'   = any(events))                    as sunday
from public.rsvps;

revoke all on public.rsvp_summary from anon, authenticated;
