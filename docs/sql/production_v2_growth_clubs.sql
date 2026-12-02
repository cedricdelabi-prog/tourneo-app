begin;
create table if not exists public.tourneo_clubs_growth (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
 nom text not null check (char_length(btrim(nom)) between 2 and 100),
 ville text not null default '' check (char_length(ville)<=100),
 sport text not null default '' check (char_length(sport)<=80),
 description text not null default '' check (char_length(description)<=500),
 publie boolean not null default false
);
alter table public.tourneo_clubs_growth enable row level security;
revoke all on public.tourneo_clubs_growth from public,anon,authenticated;
grant select(id,nom,ville,sport,description,publie) on public.tourneo_clubs_growth to anon,authenticated;
grant insert(nom,ville,sport,description,publie),update(nom,ville,sport,description,publie) on public.tourneo_clubs_growth to authenticated;
grant delete on public.tourneo_clubs_growth to authenticated;
drop policy if exists growth_clubs_lecture on public.tourneo_clubs_growth;
create policy growth_clubs_lecture on public.tourneo_clubs_growth for select to anon,authenticated using (publie or owner_id=(select auth.uid()));
drop policy if exists growth_clubs_creation on public.tourneo_clubs_growth;
create policy growth_clubs_creation on public.tourneo_clubs_growth for insert to authenticated with check (owner_id=(select auth.uid()));
drop policy if exists growth_clubs_modification on public.tourneo_clubs_growth;
create policy growth_clubs_modification on public.tourneo_clubs_growth for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
drop policy if exists growth_clubs_suppression on public.tourneo_clubs_growth;
create policy growth_clubs_suppression on public.tourneo_clubs_growth for delete to authenticated using (owner_id=(select auth.uid()));
create index if not exists growth_clubs_public_nom_idx on public.tourneo_clubs_growth(nom,id) where publie;
create or replace function tourneo_private.mon_club_growth()
returns jsonb language sql stable security definer set search_path='' as $$
 select case when auth.uid() is not null then
 (select jsonb_build_object('id',id,'nom',nom,'ville',ville,'sport',sport,'description',description,'publie',publie)
  from public.tourneo_clubs_growth where owner_id=auth.uid()) else null end
$$;
revoke all on function tourneo_private.mon_club_growth() from public,anon,authenticated,service_role;
grant execute on function tourneo_private.mon_club_growth() to authenticated;
create or replace function public.tourneo_mon_club_growth()
returns jsonb language sql stable security invoker set search_path=''
return tourneo_private.mon_club_growth();
revoke all on function public.tourneo_mon_club_growth() from public,anon,authenticated,service_role;
grant execute on function public.tourneo_mon_club_growth() to authenticated;
commit;
