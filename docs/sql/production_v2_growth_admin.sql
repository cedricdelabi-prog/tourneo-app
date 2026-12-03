-- Migration Growth à valider sur la base de test avant production.
begin;
create or replace function tourneo_private.admin_growth(p_jours integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare debut timestamptz;
begin
 if auth.uid() is null or tourneo_private.role_admin() is null then
   raise exception 'Accès administrateur requis' using errcode='42501';
 end if;
 if p_jours is null or p_jours not in (7,30,90) then raise exception 'Période invalide'; end if;
 debut := now()-pg_catalog.make_interval(days=>p_jours);
 return (
 with comptes as (
  select id,email_confirmed_at,
   case when raw_user_meta_data->>'tourneo_source_decouverte' in ('google','facebook','instagram','tiktok','youtube','club','tournoi','whatsapp','camping','autre')
   then raw_user_meta_data->>'tourneo_source_decouverte' else 'non_attribue' end as source
  from auth.users where created_at>=debut
 ), activite as (
  select t.user_id,count(*) as tournois from public.tournois t join comptes c on c.id=t.user_id group by t.user_id
 ), lignes as (
  select source,count(*) as comptes,count(*) filter(where email_confirmed_at is not null) as confirmes,
   count(*) filter(where coalesce(a.tournois,0)>0) as organisateurs,coalesce(sum(a.tournois),0) as tournois
  from comptes c left join activite a on a.user_id=c.id group by source
 )
 select jsonb_build_object('total',(select count(*) from auth.users),
 'comptes',coalesce(sum(comptes),0),'confirmes',coalesce(sum(confirmes),0),
 'organisateurs',coalesce(sum(organisateurs),0),'tournois',coalesce(sum(tournois),0),
 'sources',coalesce(jsonb_agg(to_jsonb(lignes) order by comptes desc,source),'[]'::jsonb)) from lignes
 );
end $$;
revoke all on function tourneo_private.admin_growth(integer) from public,anon,authenticated,service_role;
grant execute on function tourneo_private.admin_growth(integer) to authenticated;
-- Corps SQL pré-analysé : même architecture que tourneo_admin_tableau existant.
create or replace function public.tourneo_admin_growth(p_jours integer default 30)
returns jsonb language sql stable security invoker set search_path = ''
return tourneo_private.admin_growth(p_jours);
revoke all on function public.tourneo_admin_growth(integer) from public,anon,authenticated,service_role;
grant execute on function public.tourneo_admin_growth(integer) to authenticated;
commit;
