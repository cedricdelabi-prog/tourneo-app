begin;
create table public.tourneo_acquisition_growth(
 id uuid primary key default gen_random_uuid(),
 structure text not null check(char_length(btrim(structure)) between 2 and 150),
 categorie text not null check(categorie in ('club','federation','camping','ecole','complexe','entreprise','mairie','media','autre')),
 ville text not null default '' check(char_length(ville)<=100),
 contact_public text not null default '' check(char_length(contact_public)<=250),
 source_url text not null default '' check(char_length(source_url)<=500 and (source_url='' or source_url ~ '^https://')),
 statut text not null default 'a_contacter' check(statut in ('a_contacter','brouillon','contacte','reponse','demo','pilote','tournoi_realise','partenaire','refus','opposition')),
 relance_le date,
 notes text not null default '' check(char_length(notes)<=2000),
 tournois_confirmes integer not null default 0 check(tournois_confirmes between 0 and 10000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(statut not in ('opposition','refus') or relance_le is null)
);
alter table public.tourneo_acquisition_growth enable row level security;
revoke all on public.tourneo_acquisition_growth from public,anon,authenticated;
grant select,insert,update,delete on public.tourneo_acquisition_growth to authenticated;
-- Only superadmins can access sales records; admin role never comes from user metadata.
create function tourneo_private.acquisition_autorisee() returns boolean language sql stable security definer set search_path='' as $$select auth.uid() is not null and coalesce(tourneo_private.role_admin()='superadmin',false)$$;
revoke all on function tourneo_private.acquisition_autorisee() from public,anon,authenticated,service_role;
grant execute on function tourneo_private.acquisition_autorisee() to authenticated;
create policy acquisition_superadmin on public.tourneo_acquisition_growth for all to authenticated using((select tourneo_private.acquisition_autorisee())) with check((select tourneo_private.acquisition_autorisee()));
create index acquisition_relance_idx on public.tourneo_acquisition_growth(relance_le) where relance_le is not null;
create unique index acquisition_structure_unique on public.tourneo_acquisition_growth(lower(btrim(structure)),lower(btrim(ville)));
commit;
