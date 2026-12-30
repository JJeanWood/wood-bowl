-- À coller une seule fois dans Supabase (SQL Editor), puis « Run ». Rien n'est effacé : seule la règle de lecture change.
drop policy if exists "gazettes lisibles par les membres" on public.gazettes;
create policy "gazettes lisibles par les membres" on public.gazettes
  for select using (
    public.est_membre(ligue_id)
    and (club_index = -1 or club_index = public.mon_club(ligue_id))
  );
