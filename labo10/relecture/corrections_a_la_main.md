# Corrections faites à la main (hors des listes `lot*.txt`)

Les listes `lot1_*.txt` … `lot5_*.txt` de ce dossier sont rejouables avec `retoucher.js` (« - » retire une phrase, « ~ » la corrige). Les corrections ci-dessous ont été faites directement dans le code, parce qu'elles touchaient à la logique ou à plusieurs phrases à la fois.

- `gazette.js`, `analyse()` : attaque et défense jugées sur les occasions et les buts du match ; « frais » seulement si la forme vaut celle d'en face ; plan nommé = plan du coup d'envoi.
- `gazette.js`, `choixComptes()` : ligne de forme comparée à la forme adverse et à la forme du jour.
- `gazette.js`, `planMasc()` : nom d'un plan toujours au masculin singulier dans une phrase.
- `gazette.js`, `resume()` : le but « qui fait la différence » est celui du vainqueur.
- `gazette.js`, `corrigerClubs()` : verbes au pluriel après « , et », « s'en », « n'y », « Menés, … », « d'Enclumes de Fer sort », une trentaine de verbes irréguliers.
- `gazette.js`, mi-temps : « ce sera le pressing » (article), plus de « place à ».
- `gazette2.js` : `TN_IMG`, `TN_DUEL`, `TN_ECL`, `TN_ECL_MAIT`, `TN_MAIT`, `GZ_SANS_CONTRE` réécrits ; `tableauNoir()` (mots forts réservés aux contres, suite « cela n'a pas suffi » quand le résultat contredit le tableau noir, éclaireur qui nomme le plan en clair) ; `TN_BILAN` (« 3 victoires en 5 matchs ») ; `motCapitaine()` (phrases filtrées selon le score) ; Gaspard (« De mon temps », deux-points) ; blessés des rubriques (la victime) ; recettes `GZC` supprimées ; contexte du score (« prend la main », « prend un temps d'avance ») ; coups qui sonnent (« De plein fouet, {j} percute {v} ») ; signatures au carnet ; infirmerie de la une en bref.
- `moteur.js` : `bilanPlan()` (verdict du plan selon le résultat, `vPourS` / `vContreS`), `faitDuMatch()` (plus de « 3 buts sur 3 occasions »), capitaine « sorti(e) », `VP_TOTAL`.
- `jeu-gazette.js` : la ligne de forme de la buvette n'est plus répétée quand la une en parle déjà (« Côté forme », « Bulletin de forme »…).
