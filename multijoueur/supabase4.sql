-- =====================================================================
-- Wood Bowl : le vestiaire (à coller APRÈS supabase.sql, supabase2.sql et supabase3.sql).
-- À coller tel quel dans Supabase › SQL Editor › New query, puis « Run ». Rejouable sans risque.
-- Chacun peut ranger une copie de son club pour venir avec dans une autre ligue.
-- =====================================================================

-- ---------- Les copies de clubs. PRIVÉ : seul le serveur les lit et les écrit ----------
create table if not exists public.vestiaire (
  user_id  uuid not null,
  id       text not null,            -- « ligue d'origine : numéro du club » (ranger à nouveau le même club remplace la copie)
  nom      text not null default '',
  resume   jsonb,                    -- ce que l'appli affiche sans ouvrir la copie
  club     jsonb not null,           -- la copie complète
  maj      timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.vestiaire enable row level security;   -- aucune règle : seul le serveur y accède
revoke all on public.vestiaire from anon, authenticated;
grant all on public.vestiaire to service_role;

-- ---------- Le club du vestiaire choisi par chaque inscrit, avant le départ d'une ligue ----------
alter table public.clubs_ligue add column if not exists vestiaire text;

-- ---------- Retrouver ses clubs avec son code secret : le vestiaire suit aussi ----------
create or replace function public.transferer_compte(ancien uuid, nouveau uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from clubs_ligue a join clubs_ligue b on a.ligue_id = b.ligue_id where a.user_id = ancien and b.user_id = nouveau) then
    return false;
  end if;
  update clubs_ligue set user_id = nouveau where user_id = ancien;
  update ligues set commissaire = nouveau where commissaire = ancien;
  delete from abonnements_push where user_id = ancien;
  delete from vestiaire where user_id = nouveau and id in (select id from vestiaire where user_id = ancien);
  update vestiaire set user_id = nouveau where user_id = ancien;
  delete from comptes where user_id = nouveau;
  update comptes set user_id = nouveau where user_id = ancien;
  return true;
end $$;
revoke execute on function public.transferer_compte(uuid, uuid) from public, anon, authenticated;
grant  execute on function public.transferer_compte(uuid, uuid) to service_role;
