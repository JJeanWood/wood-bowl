# Retouches du 18/12 (retours de Juju sur le Labo)

Captures 390×844 dans `labo10/retouches_1812/` (`avant_*` puis `apres_*`, thèmes stade, fer, et orage/forge pour la taverne).

## 1. La taverne : les boutons sont revenus
- **Ce qui clochait** : les vieux styles « papier » de la boîte aux lettres (`.cr-corps .seg button`, `html .courrier .cr-corps .discret`…) peignaient les boutons en #1d1b18, la même couleur que le panneau : plus de bord, plus de choix visible (aria-pressed écrasé). En plus, le courrier **ne défilait pas** : `.courrier-voile` était fixe sans `overflow`, tout ce qui dépassait le premier écran (taverne, conseils) était inatteignable sur téléphone (`avant_courrier_bloque_stade.png`).
- **Ce qui a changé** : ces règles sont retirées ; les boutons du courrier reprennent l'aspect des boutons du jeu (thème compris). Le choix de la taverne est doré avec une coche ✓, les cotes restent lisibles. Le courrier défile (`overflow-y:auto`) et garde sa position quand on touche un bouton.
- Captures : `avant_taverne_*.png` → `apres_taverne_{stade,fer,orage,forge}.png`.

## 2. Les conseils de Barnabus dans le courrier
- **Ce qui clochait** : « Équipe » changeait bien d'écran… derrière le courrier, resté ouvert par-dessus (rien de visible). « Appliquer » appliquait le meilleur réglage, puis la liste se recalculait (« le stratège cherche… ») et la ligne disparaissait sans un mot. Les autres fenêtres ouvertes depuis le courrier (offre du président, pronostic) passaient sous lui.
- **Ce qui a changé** :
  - un bouton qui mène ailleurs (Voir l'équipe, Candidats, Choisir un sponsor, Marché, Voir, avis de la ligue…) **ferme le courrier** et ouvre l'écran ;
  - un bouton qui règle quelque chose (Appliquer, Les reposer, Non merci…) laisse une ligne verte **« ✅ Fait : plan « Pressing » choisi pour ce match (+3 pts de chances)… »** en tête des conseils (pour la journée) ;
  - une phrase en tête : à quoi servent les conseils et ce que font les boutons ; chaque conseil dit ce que fait son bouton (« Le stratège a rejoué ce match : avec le plan Pressing, +3 points de chances de victoire. « Appliquer » le règle pour vous. ») ;
  - moins de bruit : les nouvelles qui ne demandent rien (vestiaire, comptes à régler, revanche…) sont réunies dans un seul article « Autour du match » ; plus de titre en double ni de cadre dans le cadre ; la ligne « le stratège cherche… » n'apparaît plus ; ce qui demande une réponse reste à part, en haut ;
  - une petite icône de couleur devant chaque rubrique (🎯 📰 🍺 📋 ✉️ 📣 🏅).
- Ligue : `test_ecrans.py` vérifie « Appliquer » (trace + ordres au serveur) et la fermeture du courrier par un bouton de navigation.
- Captures : `avant_barnabus_*.png` → `apres_barnabus_avant_clic.png`, `apres_barnabus_applique.png`, `apres_barnabus_bouton_equipe.png`, `apres_courrier_haut_stade.png`.

## 3. Composition de dernière minute (étape ② du match)
- Les pastilles des titulaires sont remplacées par trois rangées de vignettes (tête, poste, note au poste, barre de forme) : **Terrain** (la vraie feuille de match, `onzeDe` ; les remplaçants qui entreraient tout seuls sont en pointillé « auto »), **Banc** (4 au plus), **Réserve** (4 au plus). Absents (soins, suspendus) listés à part, intouchables.
- Glisser une vignette sur une autre = échange ; sur une place libre (+) = déplacement ; toucher l'une puis l'autre = pareil (la première s'allume en or). Vignette sous le doigt (×1,15, ombre, inclinaison), cible qui s'allume, « clac » + vibration + étincelles, retour à sa place si on lâche ailleurs.
- Aucune règle nouvelle : `deposer`, `placerAvant`, `echangerJ`, `mettreJeu`, `mettreReserve`, `sortirReserve`, `rangerReserve`, Annuler (`annulCompo`). Le % du bouton Jouer et « Vos chances » se recalculent aussitôt ; en ligue, `sauver()` envoie les ordres (vérifié dans `test_ecrans.py`).
- Vignettes 50×62 px ; l'étape ouverte tient dans un écran 390×844.
- Captures : `avant_compo_stade.png` → `apres_compo_*.png` (`_glisse` pendant le geste, `_echange` après, `_toucher` sélection au toucher).

Aucune donnée nouvelle dans la sauvegarde (tout est en mémoire de l'écran) : les anciennes sauvegardes se chargent comme avant (test_bascule OK).
