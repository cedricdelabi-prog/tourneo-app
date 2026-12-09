create table public.tourneo_app_ratings (
 user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 note smallint not null check (note between 1 and 5),
 commentaire text not null default '' check (char_length(commentaire)<=1000),
 plateforme text not null check (plateforme in ('ios_web','android_web','android_app','web')),
 created_at timestamptz not null default now()
);
alter table public.tourneo_app_ratings enable row level security;
revoke all on public.tourneo_app_ratings from public, anon, authenticated;
grant select, delete on public.tourneo_app_ratings to authenticated;
grant insert (user_id,note,commentaire,plateforme), update (user_id,note,commentaire,plateforme) on public.tourneo_app_ratings to authenticated;
create policy app_ratings_read on public.tourneo_app_ratings for select to authenticated using ((select auth.uid())=user_id or (select public.tourneo_mon_role_admin())='superadmin');
create policy app_ratings_insert on public.tourneo_app_ratings for insert to authenticated with check ((select auth.uid())=user_id);
create policy app_ratings_update on public.tourneo_app_ratings for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy app_ratings_delete on public.tourneo_app_ratings for delete to authenticated using ((select auth.uid())=user_id);
create index app_ratings_note_idx on public.tourneo_app_ratings(note);
