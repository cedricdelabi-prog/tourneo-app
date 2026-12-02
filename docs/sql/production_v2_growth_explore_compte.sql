begin;
-- Explore: compte privé, sauvegarde explicite des favoris, pas de synchronisation implicite.
create table public.tourneo_explore_sauvegardes(
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 donnees jsonb not null check(jsonb_typeof(donnees)='object' and octet_length(donnees::text)<=20000),
 updated_at timestamptz not null default now()
);
alter table public.tourneo_explore_sauvegardes enable row level security;
revoke all on public.tourneo_explore_sauvegardes from public,anon,authenticated;
grant select,insert,update,delete on public.tourneo_explore_sauvegardes to authenticated;
create policy growth_sauvegarde_owner on public.tourneo_explore_sauvegardes for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
-- Un tournoi ne peut être rattaché qu'au club de son propre organisateur.
create table tourneo_private.growth_club_tournois(
 tournoi_id uuid primary key references public.tournois(id) on delete cascade,
 club_id uuid not null references public.tourneo_clubs_growth(id) on delete cascade
);
alter table tourneo_private.growth_club_tournois enable row level security;
revoke all on tourneo_private.growth_club_tournois from public,anon,authenticated;
create index growth_club_tournois_club_idx on tourneo_private.growth_club_tournois(club_id);
create function tourneo_private.lier_club_growth(p_id uuid,p_actif boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.tournois where id=p_id and user_id=auth.uid()) then raise exception 'Accès organisateur requis' using errcode='42501';end if;
 if p_actif is false then delete from tourneo_private.growth_club_tournois where tournoi_id=p_id;return false;end if;
 select id into c from public.tourneo_clubs_growth where owner_id=auth.uid() and publie and not suspendu;
 if c is null or p_actif is distinct from true then raise exception 'Publiez votre fiche club';end if;
 if not exists(select 1 from tourneo_annuaire_prive.publications where tournoi_id=p_id) then raise exception 'Publiez d’abord le tournoi dans Explore';end if;
 insert into tourneo_private.growth_club_tournois(tournoi_id,club_id) values(p_id,c) on conflict(tournoi_id) do update set club_id=excluded.club_id;return true;
end $$;
create function tourneo_private.tournois_club_growth(p_id uuid) returns table(id uuid,nom text,sport text,ville text,date_tournoi date) language sql stable security definer set search_path='' as $$
 select t.id,t.nom,t.sport,p.ville,p.date_tournoi from tourneo_private.growth_club_tournois l join public.tourneo_clubs_growth c on c.id=l.club_id join public.tournois t on t.id=l.tournoi_id and t.user_id=c.owner_id join tourneo_annuaire_prive.publications p on p.tournoi_id=t.id join public.tourneo_inscriptions_config i on i.tournoi_id=t.id where c.id=p_id and c.publie and not c.suspendu and p.date_tournoi>=current_date and i.ouvert and (i.echeance is null or i.echeance>now()) and coalesce(t.donnees->>'cree','false')<>'true' order by p.date_tournoi,t.id limit 100
$$;
create function tourneo_private.mes_liens_club_growth() returns table(id uuid) language sql stable security definer set search_path='' as $$
 select l.tournoi_id from tourneo_private.growth_club_tournois l join public.tournois t on t.id=l.tournoi_id join public.tourneo_clubs_growth c on c.id=l.club_id where auth.uid() is not null and c.owner_id=auth.uid() and t.user_id=auth.uid()
$$;
create function public.tourneo_lier_club_growth(p_id uuid,p_actif boolean) returns boolean language sql security invoker set search_path='' return tourneo_private.lier_club_growth(p_id,p_actif);
create function public.tourneo_tournois_club_growth(p_id uuid) returns table(id uuid,nom text,sport text,ville text,date_tournoi date) language sql stable security invoker set search_path='' as $$select * from tourneo_private.tournois_club_growth(p_id)$$;
create function public.tourneo_mes_liens_club_growth() returns table(id uuid) language sql stable security invoker set search_path='' as $$select * from tourneo_private.mes_liens_club_growth()$$;
revoke all on function tourneo_private.lier_club_growth(uuid,boolean),tourneo_private.mes_liens_club_growth(),public.tourneo_lier_club_growth(uuid,boolean),public.tourneo_mes_liens_club_growth() from public,anon,authenticated,service_role;
grant execute on function tourneo_private.lier_club_growth(uuid,boolean),tourneo_private.mes_liens_club_growth(),public.tourneo_lier_club_growth(uuid,boolean),public.tourneo_mes_liens_club_growth() to authenticated;
revoke all on function tourneo_private.tournois_club_growth(uuid),public.tourneo_tournois_club_growth(uuid) from public,anon,authenticated,service_role;
grant execute on function tourneo_private.tournois_club_growth(uuid),public.tourneo_tournois_club_growth(uuid) to anon,authenticated;
-- Alertes distinctes, consentement par recherche; cinq créneaux par compte.
create table public.tourneo_explore_alertes(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 slot integer not null check(slot between 1 and 5),
 lieu text not null default '' check(char_length(lieu)<=100),
 sport text not null default '' check(char_length(sport)<=80),
 primary key(user_id,slot),check(btrim(lieu)<>'' or btrim(sport)<>'')
);
alter table public.tourneo_explore_alertes enable row level security;
revoke all on public.tourneo_explore_alertes from public,anon,authenticated;
grant select,insert,update,delete on public.tourneo_explore_alertes to authenticated;
create policy growth_alertes_owner on public.tourneo_explore_alertes for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create table tourneo_private.growth_alertes_envoyees(user_id uuid references auth.users(id) on delete cascade,tournoi_id uuid references public.tournois(id) on delete cascade,primary key(user_id,tournoi_id));
alter table tourneo_private.growth_alertes_envoyees enable row level security;
revoke all on tourneo_private.growth_alertes_envoyees from public,anon,authenticated;
alter table public.tourneo_notifications drop constraint tourneo_notifications_type_check;
alter table public.tourneo_notifications add constraint tourneo_notifications_type_check check(type in ('inscription','statut_inscription','arbitrage','score','bilan','rappel','explore'));
create function tourneo_private.growth_notifier_publication() returns trigger language plpgsql security definer set search_path='' as $$
begin
 -- Only new opt-in directory publications, not historic records or changes to dates.
 if new.date_tournoi<current_date then return new;end if;
 with t as (
 select t.id,t.user_id,t.nom,t.sport from public.tournois t join public.tourneo_inscriptions_config c on c.tournoi_id=t.id where t.id=new.tournoi_id and c.ouvert and (c.echeance is null or c.echeance>now()) and coalesce(t.donnees->>'cree','false')<>'true'
 ), candidats as (
 select distinct a.user_id,t.id from public.tourneo_explore_alertes a cross join t join public.tourneo_preferences p on p.user_id=a.user_id where a.user_id<>t.user_id and p.notifications_sportives and (btrim(a.lieu)='' or strpos(lower(new.ville),lower(btrim(a.lieu)))>0 or strpos(lower(new.code_postal),lower(btrim(a.lieu)))=1) and (btrim(a.sport)='' or t.sport=btrim(a.sport))
 ), nouveaux as (
 insert into tourneo_private.growth_alertes_envoyees(user_id,tournoi_id) select user_id,id from candidats on conflict do nothing returning user_id,tournoi_id
 ) insert into public.tourneo_notifications(user_id,tournoi_id,type,message)
 select n.user_id,n.tournoi_id,'explore','Nouveau tournoi dans Explore : '||left(t.nom,180)||' · '||new.ville from nouveaux n join t on t.id=n.tournoi_id;
 return new;
end $$;
revoke all on function tourneo_private.growth_notifier_publication() from public,anon,authenticated,service_role;
create trigger growth_explore_publication after insert on tourneo_annuaire_prive.publications for each row execute function tourneo_private.growth_notifier_publication();
commit;
