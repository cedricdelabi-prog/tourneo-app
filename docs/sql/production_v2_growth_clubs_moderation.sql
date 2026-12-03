begin;
alter table public.tourneo_clubs_growth add column if not exists suspendu boolean not null default false;
grant select(suspendu) on public.tourneo_clubs_growth to anon,authenticated;
drop policy if exists growth_clubs_lecture on public.tourneo_clubs_growth;
create policy growth_clubs_lecture on public.tourneo_clubs_growth for select to anon,authenticated using ((publie and not suspendu) or owner_id=(select auth.uid()));
create or replace function tourneo_private.mon_club_growth()
returns jsonb language sql stable security definer set search_path='' as $$
 select case when auth.uid() is not null then
 (select jsonb_build_object('id',id,'nom',nom,'ville',ville,'sport',sport,'description',description,'publie',publie,'suspendu',suspendu)
  from public.tourneo_clubs_growth where owner_id=auth.uid()) else null end
$$;
create or replace function tourneo_private.admin_club_growth(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or tourneo_private.role_admin() is distinct from 'superadmin' then raise exception 'Accès super administrateur requis' using errcode='42501';end if;
 return (select jsonb_build_object('id',id,'nom',nom,'ville',ville,'sport',sport,'description',description,'publie',publie,'suspendu',suspendu) from public.tourneo_clubs_growth where id=p_id and (publie or suspendu));
end $$;
create or replace function tourneo_private.admin_suspendre_club_growth(p_id uuid,p_suspendu boolean,p_motif text)
returns boolean language plpgsql volatile security definer set search_path='' as $$
declare c public.tourneo_clubs_growth%rowtype;
begin
 if auth.uid() is null or tourneo_private.role_admin() is distinct from 'superadmin' then raise exception 'Accès super administrateur requis' using errcode='42501';end if;
 if p_suspendu is null or p_motif is null or char_length(btrim(p_motif)) not between 3 and 300 then raise exception 'Motif de 3 à 300 caractères requis';end if;
 select * into c from public.tourneo_clubs_growth where id=p_id and (publie or suspendu) for update;
 if not found then return false;end if;
 if c.suspendu=p_suspendu then return true;end if;
 update public.tourneo_clubs_growth set suspendu=p_suspendu where id=p_id;
 insert into tourneo_private.journal_admin(acteur_id,cible_id,action,motif,avant,apres)
 values(auth.uid(),c.owner_id,'growth_club_moderation',btrim(p_motif),jsonb_build_object('club_id',p_id,'suspendu',c.suspendu),jsonb_build_object('club_id',p_id,'suspendu',p_suspendu));
 return true;
end $$;
revoke all on function tourneo_private.admin_club_growth(uuid),tourneo_private.admin_suspendre_club_growth(uuid,boolean,text) from public,anon,authenticated,service_role;
grant execute on function tourneo_private.admin_club_growth(uuid),tourneo_private.admin_suspendre_club_growth(uuid,boolean,text) to authenticated;
create or replace function public.tourneo_admin_club_growth(p_id uuid)
returns jsonb language sql stable security invoker set search_path=''
return tourneo_private.admin_club_growth(p_id);
create or replace function public.tourneo_admin_suspendre_club_growth(p_id uuid,p_suspendu boolean,p_motif text)
returns boolean language sql volatile security invoker set search_path=''
return tourneo_private.admin_suspendre_club_growth(p_id,p_suspendu,p_motif);
revoke all on function public.tourneo_admin_club_growth(uuid),public.tourneo_admin_suspendre_club_growth(uuid,boolean,text) from public,anon,authenticated,service_role;
grant execute on function public.tourneo_admin_club_growth(uuid),public.tourneo_admin_suspendre_club_growth(uuid,boolean,text) to authenticated;
commit;
