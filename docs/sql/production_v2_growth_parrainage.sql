begin;
create table tourneo_private.growth_parrains(user_id uuid primary key references auth.users(id) on delete cascade,code uuid not null unique default gen_random_uuid());
create table tourneo_private.growth_parrainages(filleul_id uuid primary key references auth.users(id) on delete cascade,parrain_id uuid not null references auth.users(id) on delete cascade,created_at timestamptz not null default now(),check(filleul_id<>parrain_id));
alter table tourneo_private.growth_parrains enable row level security;
alter table tourneo_private.growth_parrainages enable row level security;
revoke all on tourneo_private.growth_parrains,tourneo_private.growth_parrainages from public,anon,authenticated;
create index growth_parrainages_parrain_idx on tourneo_private.growth_parrainages(parrain_id);
create function tourneo_private.mon_parrainage_growth() returns jsonb language sql stable security definer set search_path='' as $$
 select case when auth.uid() is not null then jsonb_build_object('code',(select code from tourneo_private.growth_parrains where user_id=auth.uid()),'inscrits',(select count(*) from tourneo_private.growth_parrainages where parrain_id=auth.uid()),'organisateurs',(select count(*) from tourneo_private.growth_parrainages p where p.parrain_id=auth.uid() and exists(select 1 from public.tournois t where t.user_id=p.filleul_id)),'attribue',exists(select 1 from tourneo_private.growth_parrainages where filleul_id=auth.uid())) else null end
$$;
create function tourneo_private.creer_parrain_growth() returns uuid language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then raise exception 'Compte confirmé requis' using errcode='42501';end if;
 insert into tourneo_private.growth_parrains(user_id) values(auth.uid()) on conflict(user_id) do nothing;
 select code into c from tourneo_private.growth_parrains where user_id=auth.uid();return c;
end $$;
create function tourneo_private.attribuer_parrain_growth(p_code uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare p uuid;
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and created_at>=now()-interval '7 days') then return false;end if;
 select user_id into p from tourneo_private.growth_parrains where code=p_code;
 if p is null or p=auth.uid() then return false;end if;
 insert into tourneo_private.growth_parrainages(filleul_id,parrain_id) values(auth.uid(),p) on conflict(filleul_id) do nothing;
 return exists(select 1 from tourneo_private.growth_parrainages where filleul_id=auth.uid() and parrain_id=p);
end $$;
create function tourneo_private.retirer_parrain_growth() returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Connexion requise' using errcode='42501';end if;
 delete from tourneo_private.growth_parrainages where filleul_id=auth.uid();return true;
end $$;
create function public.tourneo_mon_parrainage_growth() returns jsonb language sql stable security invoker set search_path='' return tourneo_private.mon_parrainage_growth();
create function public.tourneo_creer_parrain_growth() returns uuid language sql security invoker set search_path='' return tourneo_private.creer_parrain_growth();
create function public.tourneo_attribuer_parrain_growth(p_code uuid) returns boolean language sql security invoker set search_path='' return tourneo_private.attribuer_parrain_growth(p_code);
create function public.tourneo_retirer_parrain_growth() returns boolean language sql security invoker set search_path='' return tourneo_private.retirer_parrain_growth();
revoke all on function tourneo_private.mon_parrainage_growth(),tourneo_private.creer_parrain_growth(),tourneo_private.attribuer_parrain_growth(uuid),tourneo_private.retirer_parrain_growth(),public.tourneo_mon_parrainage_growth(),public.tourneo_creer_parrain_growth(),public.tourneo_attribuer_parrain_growth(uuid),public.tourneo_retirer_parrain_growth() from public,anon,authenticated,service_role;
grant execute on function tourneo_private.mon_parrainage_growth(),tourneo_private.creer_parrain_growth(),tourneo_private.attribuer_parrain_growth(uuid),tourneo_private.retirer_parrain_growth(),public.tourneo_mon_parrainage_growth(),public.tourneo_creer_parrain_growth(),public.tourneo_attribuer_parrain_growth(uuid),public.tourneo_retirer_parrain_growth() to authenticated;
commit;
