-- =====================================================================
-- Wood Bowl : notifications sur téléphone (à coller APRÈS supabase.sql et supabase2.sql).
-- À coller tel quel dans Supabase › SQL Editor › New query, puis « Run ». Rejouable sans risque.
-- La table des abonnements (abonnements_push) existe déjà depuis supabase.sql.
-- =====================================================================

-- ---------- Réglages du serveur : les clés des notifications, fabriquées par le serveur lui-même. PRIVÉ ----------
create table if not exists public.config_serveur (
  cle      text primary key,
  valeur   jsonb not null,
  cree_le  timestamptz not null default now()
);
alter table public.config_serveur enable row level security;   -- aucune règle : seul le serveur y accède
revoke all on public.config_serveur from anon, authenticated;
grant all on public.config_serveur to service_role;

-- ---------- Rappels déjà envoyés (« coup d'envoi dans 1 h »…), pour ne jamais les envoyer deux fois. PRIVÉ ----------
create table if not exists public.notifs_envoyees (
  cle      text primary key,
  cree_le  timestamptz not null default now()
);
alter table public.notifs_envoyees enable row level security;
revoke all on public.notifs_envoyees from anon, authenticated;
grant all on public.notifs_envoyees to service_role;

-- ---------- Les abonnements : le serveur les lit pour envoyer les messages ----------
grant all on public.abonnements_push to service_role;
