# Labo 10/10, tour 6 : interface (branchements du moteur t5)
1. Onglet Match : `blocPrimeMatch(moi,c)` sous la consigne (même section `.m-cons`, mise en page inchangée) : « Prime de match (25 po) : +10 de forme et +3 % », boutons Pas de prime / Verser (★ si conseillée), conseil `reglagesConseilles(S,moi).prime.t` ; geste `primeMatch` → `G(S,moi).choix.prime` (refusé si caisse trop maigre ou huissiers). Nommé ainsi car `blocPrime(p)` (prime sur la tête d'un joueur) existait déjà.
2. Dévoilement : notion `NOTIONS.prime` (4e journée en saison 1 découverte ; Barnabus la présente une fois ; « Bientôt » l'annonce). Invisible avant.
3. Ligue : `prime` ajouté à `contenuDepuisSolo()` (lu par `appliquerOrdres`) et relu dans `construireSolo()` (E.choix.prime).
4. `case'coach'` : `S.compoCoach=idsTit(moi)` après la compo, le coach automatique continue à composer.
5. Fin de saison : `ligneDefi(d)` dans la gazette (palmarès, objectif du président) et la cérémonie : « Défi « Le Ballet » réussi : 26 buts sur 23 (+30 po, +3 popularité). » ; échoué : compte + une phrase consolante (3 variantes, choix déterministe). Moteur : `res.defi` porte aussi `u`/`us` (unité, affichage seul).
6. Pourquoi : `faitSeul(x,phrase)` affiche `pq.fait.phrase` (bordure verte/rouge selon `fait.sens`) seulement quand la phrase affichée ne contient pas déjà le fait (vieilles gazettes, phrase de repli).
7. Styles : `.m-prime`, `.pq-fait`, `.cer-defi` (fin de style.css).
8. Captures 390×844 : /home/claude/captures_t6/ (match_prime, match_tot, pourquoi_seul, fin), sonde de largeur : 0 élément > 390 px.
9. Tests OK : test_solo --strict (stade, fer), test_ecrans, test_ligue, test_plans_secrets, test_pourquoi (1 000), test_bascule (sans argument et ligue.json).
10. Reste : la prime n'a pas de bouton dans l'écran « mode simple » (désactivé de toute façon : `modeSimple()` renvoie false).
