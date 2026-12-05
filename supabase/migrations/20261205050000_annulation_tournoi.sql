create table tourneo_private.annulations (
 tournoi_id uuid primary key references public.tournois on delete cascade,
 motif text not null check(length(motif)<=240),
 cree_at timestamptz not null default now()
);
revoke all on tourneo_private.annulations from public, anon, authenticated;

create function public.tourneo_etat_annulation(p_id uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('nom',t.nom,'motif',a.motif,'date',t.donnees#>>'{optionsV2,depart}','lieu',t.donnees#>>'{optionsV2,lieu}')
 from tourneo_private.annulations a join public.tournois t on t.id=a.tournoi_id where a.tournoi_id=p_id;
$$;
revoke all on function public.tourneo_etat_annulation(uuid) from public;
grant execute on function public.tourneo_etat_annulation(uuid) to anon,authenticated;

create function public.tourneo_annuler(p_id uuid,p_motif text) returns void
language plpgsql security definer set search_path='' as $$
declare titre text;
begin
 select nom into titre from public.tournois where id=p_id and user_id=auth.uid() for update;
 if not found then raise exception 'Accès organisateur requis'; end if;
 insert into tourneo_private.annulations(tournoi_id,motif) values(p_id,trim(coalesce(p_motif,''))) on conflict do nothing;
 if not found then return; end if;
 update public.tourneo_inscriptions_config set ouvert=false where tournoi_id=p_id;
 update public.tourneo_envois e set statut='annule',bail=null,bail_fin=null where statut in ('attente','traitement') and
 ((source='notification' and exists(select from public.tourneo_notifications n where n.id=e.source_id and n.tournoi_id=p_id and n.type='rappel'))
 or (source='appel' and exists(select from public.tourneo_appels a where a.id=e.source_id and a.tournoi_id=p_id)));
 insert into public.tourneo_notifications(user_id,tournoi_id,type,message)
 select distinct i.user_id,p_id,'statut_inscription',concat('Tournoi annulé : ',titre,'. ',trim(p_motif))
 from public.tourneo_inscriptions i where i.tournoi_id=p_id and i.statut not in ('refuse','annule') and i.user_id is not null;
end $$;
revoke all on function public.tourneo_annuler(uuid,text) from public,anon;
grant execute on function public.tourneo_annuler(uuid,text) to authenticated;

create function tourneo_private.garder_annulation() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from tourneo_private.annulations where tournoi_id=new.tournoi_id) then
  if tg_table_name='tourneo_notifications' then return null; end if;
  raise exception 'Tournoi annulé';
 end if;
 return new;
end $$;
create trigger annulation_config before insert or update on public.tourneo_inscriptions_config for each row when(new.ouvert) execute function tourneo_private.garder_annulation();
create trigger annulation_inscription before insert on public.tourneo_inscriptions for each row execute function tourneo_private.garder_annulation();
create trigger annulation_rappel before insert on public.tourneo_notifications for each row when(new.type='rappel') execute function tourneo_private.garder_annulation();
