-- Additive proposal, ONLY on dedicated V2 test after verifying backup and target.
-- No existing tournament is opted in automatically. No production execution.
begin;
create schema if not exists tourneo_annuaire_prive;
revoke all on schema tourneo_annuaire_prive from public,anon,authenticated;
grant usage on schema tourneo_annuaire_prive to anon,authenticated;
create table if not exists tourneo_annuaire_prive.publications(
 tournoi_id uuid primary key references public.tournois(id) on delete cascade,
 ville text not null check(char_length(trim(ville)) between 1 and 100),
 code_postal text not null check(char_length(trim(code_postal)) between 1 and 16),
 date_tournoi date not null
);
alter table tourneo_annuaire_prive.publications enable row level security;
revoke all on tourneo_annuaire_prive.publications from public,anon,authenticated;
create or replace function tourneo_annuaire_prive.mon_annuaire(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select to_jsonb(p) from tourneo_annuaire_prive.publications p join public.tournois t on t.id=p.tournoi_id where t.id=p_id and t.user_id=auth.uid()
$$;
create or replace function tourneo_annuaire_prive.publier(p_id uuid,p_ville text,p_code_postal text,p_date date,p_actif boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare t public.tournois;
begin
 select * into t from public.tournois where id=p_id for update;
 if not found or auth.uid() is null or t.user_id is distinct from auth.uid() then raise exception 'Accès organisateur requis'; end if;
 if p_actif is false then delete from tourneo_annuaire_prive.publications where tournoi_id=p_id;return false;end if;
 if p_actif is distinct from true or p_date is null or p_date<current_date or p_date>current_date+730 or char_length(trim(coalesce(p_ville,''))) not between 1 and 100 or char_length(trim(coalesce(p_code_postal,''))) not between 1 and 16 then raise exception 'Informations de publication invalides';end if;
 if t.donnees->>'cree'='true' or not exists(select 1 from public.tourneo_inscriptions_config c where c.tournoi_id=p_id and c.ouvert and (c.echeance is null or c.echeance>now())) then raise exception 'Inscriptions fermées';end if;
 insert into tourneo_annuaire_prive.publications(tournoi_id,ville,code_postal,date_tournoi) values(p_id,trim(p_ville),trim(p_code_postal),p_date) on conflict(tournoi_id) do update set ville=excluded.ville,code_postal=excluded.code_postal,date_tournoi=excluded.date_tournoi;
 return true;
end $$;
create or replace function tourneo_annuaire_prive.rechercher(p_lieu text,p_sport text,p_offset integer)
returns table(id uuid,nom text,sport text,ville text,code_postal text,date_tournoi date)
language sql stable security definer set search_path='' as $$
 select t.id,t.nom,t.sport,p.ville,p.code_postal,p.date_tournoi
 from tourneo_annuaire_prive.publications p
 join public.tournois t on t.id=p.tournoi_id
 join public.tourneo_inscriptions_config c on c.tournoi_id=t.id
 where p.date_tournoi>=current_date and c.ouvert and (c.echeance is null or c.echeance>now())
 and coalesce(t.donnees->>'cree','false')<>'true'
 and (trim(coalesce(p_lieu,''))='' or strpos(lower(p.ville),lower(left(trim(p_lieu),100)))>0 or strpos(lower(p.code_postal),lower(left(trim(p_lieu),16)))=1)
 and (trim(coalesce(p_sport,''))='' or t.sport=left(trim(p_sport),80))
 order by p.date_tournoi,t.id limit 25 offset least(10000,greatest(0,coalesce(p_offset,0)))
$$;
revoke all on function tourneo_annuaire_prive.mon_annuaire(uuid),tourneo_annuaire_prive.publier(uuid,text,text,date,boolean),tourneo_annuaire_prive.rechercher(text,text,integer) from public,anon,authenticated;
grant execute on function tourneo_annuaire_prive.mon_annuaire(uuid),tourneo_annuaire_prive.publier(uuid,text,text,date,boolean) to authenticated;
grant execute on function tourneo_annuaire_prive.rechercher(text,text,integer) to anon,authenticated;
create or replace function public.tourneo_mon_annuaire(p_id uuid) returns jsonb language sql stable security invoker set search_path='' as $$select tourneo_annuaire_prive.mon_annuaire(p_id)$$;
create or replace function public.tourneo_publier_annuaire(p_id uuid,p_ville text,p_code_postal text,p_date date,p_actif boolean) returns boolean language sql security invoker set search_path='' as $$select tourneo_annuaire_prive.publier(p_id,p_ville,p_code_postal,p_date,p_actif)$$;
create or replace function public.tourneo_rechercher_annuaire(p_lieu text,p_sport text,p_offset integer)
returns table(id uuid,nom text,sport text,ville text,code_postal text,date_tournoi date)
language sql stable security invoker set search_path='' as $$select * from tourneo_annuaire_prive.rechercher(p_lieu,p_sport,p_offset)$$;
revoke all on function public.tourneo_mon_annuaire(uuid),public.tourneo_publier_annuaire(uuid,text,text,date,boolean),public.tourneo_rechercher_annuaire(text,text,integer) from public,anon,authenticated;
grant execute on function public.tourneo_mon_annuaire(uuid),public.tourneo_publier_annuaire(uuid,text,text,date,boolean) to authenticated;
grant execute on function public.tourneo_rechercher_annuaire(text,text,integer) to anon,authenticated;
commit;
