begin;
-- Recheck consent and publication at the last possible moment in the existing worker.
-- Patch two known anchors instead of replacing production with the slightly different test definition.
do $migration$
declare d text; a text:='  if contenu is null or'; b text:=' end loop;return sortie;end'; c text; 
begin
 d:=pg_get_functiondef('tourneo_private.worker_prendre(boolean,boolean)'::regprocedure);
 if strpos(d,'growth_explore_delivery_guard')>0 then return;end if;
 if (length(d)-length(replace(d,a,'')))/length(a)<>1 or (length(d)-length(replace(d,b,'')))/length(b)<>1 then raise exception 'Worker différent : revue manuelle nécessaire';end if;
 c:=$guard$
  -- growth_explore_delivery_guard
  if genre='explore' then
   if not exists(
    select 1 from tourneo_annuaire_prive.publications pub join public.tournois t on t.id=pub.tournoi_id join public.tourneo_inscriptions_config i on i.tournoi_id=t.id join public.tourneo_explore_alertes a on a.user_id=j.user_id
    where t.id=tid and pub.date_tournoi>=current_date and i.ouvert and (i.echeance is null or i.echeance>now()) and coalesce(t.donnees->>'cree','false')<>'true'
    and (btrim(a.lieu)='' or strpos(lower(pub.ville),lower(btrim(a.lieu)))>0 or strpos(lower(pub.code_postal),lower(btrim(a.lieu)))=1)
    and (btrim(a.sport)='' or t.sport=btrim(a.sport))
   ) then contenu:=null;end if;
   -- Keep /activite: supported by both the Android and web notification clients.
  end if;
$guard$;
 d:=replace(d,a,c||a);
 d:=replace(d,b,$payload$
  if genre='explore' then
   sortie:=jsonb_set(sortie,array[(jsonb_array_length(sortie)-1)::text],(sortie->-1)||jsonb_build_object('type',genre,'message',left(contenu,900),'nom_tournoi',(select left(t.nom,80) from public.tournois t where t.id=tid)));
  end if;
$payload$||b);
 execute d;
end $migration$;
commit;
