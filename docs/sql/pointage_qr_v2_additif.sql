-- Mise à jour additive V2, pour une base où les inscriptions sont déjà installées.
-- Tester sur une base isolée avant la production. Ne modifie aucune inscription à l'installation.
-- L'accueil délégué existant sur V2 Test n'est pas remplacé par cette version organisateur.
begin;
set local lock_timeout = '3s';
do $$
begin
 if to_regclass('public.tourneo_inscriptions') is null or to_regclass('public.tournois') is null
 then raise exception 'Modules inscriptions et tournois requis'; end if;
 if to_regprocedure('public.tourneo_accueil_pointage(uuid,uuid)') is not null
 then raise exception 'Fonction de pointage déjà présente : ne pas écraser'; end if;
end $$;
create schema if not exists tourneo_pointage_prive;
revoke all on schema tourneo_pointage_prive from public,anon,authenticated;
grant usage on schema tourneo_pointage_prive to authenticated;
create function tourneo_pointage_prive.confirmer(p_tournoi uuid,p_inscription uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_owner uuid; v_changed integer;
begin
 if auth.uid() is null or p_tournoi is null or p_inscription is null then raise exception 'Accès organisateur requis'; end if;
 select t.user_id into v_owner from public.tournois t where t.id=p_tournoi for update;
 if not found or v_owner is distinct from auth.uid() then raise exception 'Accès organisateur requis'; end if;
 update public.tourneo_inscriptions set present=true
 where tournoi_id=p_tournoi and id=p_inscription and statut='accepte' and present is distinct from true;
 get diagnostics v_changed=row_count;
 if v_changed=1 then return true; end if;
 if not exists(select 1 from public.tourneo_inscriptions where tournoi_id=p_tournoi and id=p_inscription and statut='accepte' and present is true)
 then raise exception 'Inscription acceptée introuvable'; end if;
 return false;
end $$;
revoke all on function tourneo_pointage_prive.confirmer(uuid,uuid) from public,anon,authenticated;
grant execute on function tourneo_pointage_prive.confirmer(uuid,uuid) to authenticated;
create function public.tourneo_accueil_pointage(p_tournoi uuid,p_inscription uuid)
returns boolean language sql security invoker set search_path='' as $$select tourneo_pointage_prive.confirmer(p_tournoi,p_inscription)$$;
revoke all on function public.tourneo_accueil_pointage(uuid,uuid) from public,anon,authenticated;
grant execute on function public.tourneo_accueil_pointage(uuid,uuid) to authenticated;
commit;
