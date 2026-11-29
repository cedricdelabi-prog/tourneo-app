-- Tourneo V2 : ajouter le texte et le nom du tournoi aux alertes destinées à leur propre utilisateur.
-- Aucun changement de rôle ni de RLS.
CREATE OR REPLACE FUNCTION tourneo_private.worker_prendre(p_email boolean DEFAULT false, p_android boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare j public.tourneo_envois;p public.tourneo_preferences;contenu text;lu boolean;lien text;adresse text;sortie jsonb:='[]';abonnements jsonb;ident uuid;genre text;tid uuid;nom_tournoi text;bilan jsonb;begin
 delete from public.tourneo_envois where created_at<now()-interval '30 days';
 for j in select * from public.tourneo_envois where statut in('attente','traitement')and reessayer_at<=now()and(bail_fin is null or bail_fin<now())and(canal='push'or(canal='email'and p_email)or(canal='android'and p_android))order by created_at limit 5 for update skip locked loop
  select * into p from public.tourneo_preferences where user_id=j.user_id;contenu:=null;lu:=null;lien:='/activite';adresse:=null;genre:=null;tid:=null;nom_tournoi:=null;bilan:=null;
  if j.source='appel'then select a.message,a.lu,'/partage/'||a.tournoi_id::text||'#match-'||a.match_id::text into contenu,lu,lien from public.tourneo_appels a where a.id=j.source_id;else select n.message,n.lu,n.type,n.tournoi_id into contenu,lu,genre,tid from public.tourneo_notifications n where n.id=j.source_id;end if;
  if tid is not null then select left(t.nom,80) into nom_tournoi from public.tournois t where t.id=tid;end if;
  if genre='bilan'then select jsonb_build_object('tournoi_id',b.tournoi_id,'nom',t.nom,'poster_path',b.poster_path,'photos',exists(select 1 from public.tourneo_album_config c where c.tournoi_id=b.tournoi_id and c.partage and(t.photos_expirent_at is null or t.photos_expirent_at>now())))into bilan from public.tourneo_bilans b join public.tournois t on t.id=b.tournoi_id where b.tournoi_id=tid;lien:='/partage/'||tid::text;end if;
  if contenu is null or(lu and(genre is distinct from 'bilan'or j.canal<>'email'))or(genre='bilan'and bilan is null)or not coalesce(p.notifications_sportives,true)or(j.canal='push'and not coalesce(p.notifications_push,false))or(j.canal='email'and not coalesce(p.notifications_email,false))or(j.canal='android'and not coalesce(p.notifications_android,false))or j.created_at<now()-(case when j.source='appel'then interval '15 minutes'else interval '1 day'end)then update public.tourneo_envois set statut='annule',bail=null,bail_fin=null where id=j.id;continue;end if;
  if j.canal='email'then select email into adresse from auth.users where id=j.user_id and email_confirmed_at is not null;if adresse is null then update public.tourneo_envois set statut='annule'where id=j.id;continue;end if;end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'endpoint',endpoint,'keys',jsonb_build_object('p256dh',p256dh,'auth',auth))),'[]')into abonnements from public.tourneo_push_abonnements where user_id=j.user_id;
  if j.canal='android'then select coalesce(jsonb_agg(jsonb_build_object('id',id,'jeton',jeton)),'[]')into abonnements from public.tourneo_android_appareils where user_id=j.user_id;end if;
  if j.canal in('push','android')and jsonb_array_length(abonnements)=0 then update public.tourneo_envois set statut='annule'where id=j.id;continue;end if;
  ident:=gen_random_uuid();update public.tourneo_envois set statut='traitement',tentatives=tentatives+1,bail=ident,bail_fin=now()+interval '2 minutes'where id=j.id;
  sortie:=sortie||jsonb_build_array(jsonb_build_object('id',j.id,'bail',ident,'canal',j.canal,'lien',lien,'email',adresse,'langue',coalesce(p.langue,'fr'),'abonnements',abonnements,'bilan',bilan,'message',left(contenu,900),'nom_tournoi',nom_tournoi,'type',genre));
 end loop;return sortie;end $function$
;
