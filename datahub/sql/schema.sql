-- SparkL DataHub — shared online database (prototype)
-- Run this in a new Supabase project's SQL editor before connecting the app.
--
-- IMPORTANT: the policies below are permissive for a college prototype. Anyone
-- with the anon key can read and edit every record. Add Supabase Auth and
-- tighter Row Level Security before storing real child or educator data.

create table if not exists public.centres (
  id text primary key,
  name text not null,
  short_name text not null,
  partner text not null default 'Need Base India',
  area text not null default '',
  collaboration_since integer not null,
  address text not null default '',
  school text not null default '',
  focus text not null default '',
  source_url text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.centres
  (id, name, short_name, partner, area, collaboration_since, address, school, focus, source_url)
values
  ('snehghar', 'Snehghar Home', 'Snehghar', 'Need Base India', 'Shanthinagar', 2020,
   'Akkithimmanahalli Govt School, Nanjappa Circle, near Hockey Stadium, Bengaluru 560027',
   'Akkithimmanahalli Government Higher Primary School',
   'Foundational literacy and numeracy · boys'' shelter home',
   'https://www.projectsparkl.org/centres/snehghar'),
  ('shankara', 'Shankara Build Pro Boys Home', 'Shankara', 'Need Base India', 'Shanthinagar', 2022,
   'KSRTC Quarters, Vinayak Nagar, Shanthinagar, Bengaluru 560027',
   'Government Higher Primary School, Shanthinagar',
   'After-school foundation learning · boys'' shelter home',
   'https://www.projectsparkl.org/centres/shankara'),
  ('lakshya', 'Lakshya Udaan Home', 'Lakshya Udaan', 'Need Base India', 'Siddhapura', 2023,
   '9159, 1st Block, Jaya Nagar East, Mavalli B, Siddhapura Main Road, Bengaluru 560011',
   'Government Higher Primary School, Siddhapura',
   'Foundational learning at scale · boys'' shelter home',
   'https://www.projectsparkl.org/centres/lakshya'),
  ('champion', 'Champion Boys Home', 'Champion', 'Need Base India', 'Koramangala', 2024,
   'Govt. Primary School, KSRP Police Ground, Koramangala, Bengaluru',
   'Government Primary School, KSRP Police Ground',
   'Skill-based tutoring · boys'' shelter home',
   'https://www.projectsparkl.org/centres/champion'),
  ('rainbow', 'Rainbow Home for Girls', 'Rainbow', 'Need Base India', 'Jalahalli', 2024,
   'Govt. Higher Primary School, Jalahalli village, Bengaluru 560013',
   'Government Higher Primary School, Jalahalli village',
   'Bridging functional grade gaps · girls'' shelter home',
   'https://www.projectsparkl.org/centres/rainbow'),
  ('free-basics', 'Free Basics Girls Home', 'Free Basics', 'Need Base India', 'S.R. Puram', 2024,
   'Govt. Primary Girls School, 9th Main Rd, S.R. Puram, Dayananda Nagar, Srirampura, Bengaluru 560021',
   'Government Primary Girls School, S.R. Puram',
   'Community-led maths and language fluency · girls'' shelter home',
   'https://www.projectsparkl.org/centres/free-basics-girls')
on conflict (id) do update
set name = excluded.name,
    area = excluded.area,
    collaboration_since = excluded.collaboration_since,
    address = excluded.address,
    school = excluded.school,
    focus = excluded.focus,
    source_url = excluded.source_url,
    updated_at = now();

create table if not exists public.children (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null
);

create table if not exists public.educators (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null
);

create index if not exists children_updated_at_idx on public.children (updated_at desc);
create index if not exists educators_updated_at_idx on public.educators (updated_at desc);
create index if not exists children_centre_idx on public.children ((payload->>'centreId'));

alter table public.centres enable row level security;
alter table public.children enable row level security;
alter table public.educators enable row level security;

drop policy if exists "prototype centres read" on public.centres;
create policy "prototype centres read"
  on public.centres for select to anon, authenticated using (true);

drop policy if exists "prototype children read" on public.children;
create policy "prototype children read"
  on public.children for select to anon, authenticated using (true);

drop policy if exists "prototype children insert" on public.children;
create policy "prototype children insert"
  on public.children for insert to anon, authenticated with check (true);

drop policy if exists "prototype children update" on public.children;
create policy "prototype children update"
  on public.children for update to anon, authenticated using (true) with check (true);

drop policy if exists "prototype educators read" on public.educators;
create policy "prototype educators read"
  on public.educators for select to anon, authenticated using (true);

drop policy if exists "prototype educators insert" on public.educators;
create policy "prototype educators insert"
  on public.educators for insert to anon, authenticated with check (true);

drop policy if exists "prototype educators update" on public.educators;
create policy "prototype educators update"
  on public.educators for update to anon, authenticated using (true) with check (true);

-- Read-friendly views for NGO reporting and Supabase's table editor.
create or replace view public.children_directory with (security_invoker = true) as
select
  id,
  payload->>'code' as code,
  payload->>'name' as name,
  payload->>'gender' as gender,
  payload->>'dateOfBirth' as date_of_birth,
  (payload->>'standard')::int as standard,
  payload->>'centreId' as centre_id,
  payload->>'school' as school,
  payload->>'joinedOn' as joined_on,
  payload->>'homeLanguage' as home_language,
  payload->>'guardianName' as guardian_name,
  payload->>'guardianRelation' as guardian_relation,
  payload->>'guardianPhone' as guardian_phone,
  payload->>'status' as status,
  updated_at
from public.children;

create or replace view public.educators_directory with (security_invoker = true) as
select
  id,
  payload->>'code' as code,
  payload->>'name' as name,
  payload->>'role' as role,
  payload->>'joinedOn' as joined_on,
  payload->>'status' as status,
  payload->>'qualification' as qualification,
  payload->>'email' as email,
  payload->'centreIds' as centre_ids,
  payload->'teaching' as teaching,
  payload->'journey' as journey,
  updated_at
from public.educators;

-- Grants for the anon and authenticated roles (Supabase default roles).
grant select on public.centres to anon, authenticated;
grant select, insert, update on public.children to anon, authenticated;
grant select, insert, update on public.educators to anon, authenticated;
grant select on public.children_directory to anon, authenticated;
grant select on public.educators_directory to anon, authenticated;
