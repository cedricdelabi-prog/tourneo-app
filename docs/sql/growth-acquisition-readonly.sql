-- Lecture seule. À exécuter dans le SQL Editor par un administrateur habilité.
-- Ne jamais exposer cette requête via une API publique. Sources déclaratives, pas une attribution de clics.
with comptes as (
 select id, created_at, email_confirmed_at,
 case when raw_user_meta_data->>'tourneo_source_decouverte' in ('google','facebook','instagram','tiktok','youtube','club','tournoi','whatsapp','camping','autre')
 then raw_user_meta_data->>'tourneo_source_decouverte' else 'non_attribue' end as source
 from auth.users where created_at >= now()-interval '30 days'
), activite as (
 select user_id, count(*) as nb_tournois from public.tournois group by user_id
)
select source, count(*) as comptes_crees,
 count(*) filter (where email_confirmed_at is not null) as comptes_confirmes,
 count(*) filter (where coalesce(nb_tournois,0)>0) as organisateurs,
 coalesce(sum(nb_tournois),0) as tournois,
 round(100.0*count(*) filter (where coalesce(nb_tournois,0)>0)/nullif(count(*),0),1) as activation_pct
from comptes left join activite on activite.user_id=comptes.id
group by source order by comptes_crees desc, source;
