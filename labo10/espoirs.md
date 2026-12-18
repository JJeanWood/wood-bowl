# Étape 4 — La draft des espoirs entre les saisons (18/12)

Envie d'un ami : une draft entre les saisons. Réglages : `ESPOIRS` (moteur.js) ; fonctions `creerDraftEspoirs`, `voeuxEspoirs`, `choixAutoEspoir`, `depouillerEspoirs`, `soireeDraft`.

## Règles
- **Quand** : le vivier est créé à la fin de `passerIntersaison` (solo et ligue) ; le dépouillement se fait à la reprise, au début de `nouvelleSaison` (la même échéance que la reprise en ligue : « Quand vous êtes prêt pour la reprise »).
- **Le vivier** : (nombre de clubs × tours) + 3 à 5 espoirs ; 17 à 20 ans ; notes modestes (bonus −13 à −7 : ~46 de note au poste contre ~59 pour un joueur moyen), gros potentiel (marge tirée « jeune » + 4 : ~38 contre ~22), au moins un cogneur, un coureur, un passeur et un trois-quarts, les autres postes au hasard (trois-quarts possibles), tous les peuples actifs (`RACE_IDS`, sans ceux en pause).
- **Salaire d'espoir** : la moitié d'un salaire normal (`ESPOIRS.sal`), pour la première saison (les contrats sont revus aux intersaisons suivantes comme pour tout le monde).
- **L'ordre** : l'inverse du classement final (le dernier choisit en premier). En ligue, seuls les amis participent ; en solo, tous les clubs de la division.
- **1 tour**, 2 si la ligue le règle (`reglages.espoirs2`).
- **Les vœux** : chaque club fait une liste (jusqu'à 5 espoirs, dans l'ordre) ou passe son tour. Au dépouillement, chacun reçoit son premier vœu encore libre. Sans liste (ami absent, ordinateur) ou si tous ses vœux sont pris au 1er tour : l'intendant choisit le meilleur potentiel au poste qui manque.
- **La place** : l'espoir rejoint l'effectif (en réserve s'il n'y a plus de place au banc, `rangerReserve`) ; effectif complet (`MAX_EFFECTIF`) : le tour passe (l'écran prévient : libérez une place avant la reprise).
- **La gazette** : « la soirée de la draft » (qui a choisi qui, tournures variées) dans la gazette de chaque club (`lignesGaz`) et les nouvelles de la ligue.

## Écrans
- Écran d'intersaison (solo et « Mon club » en ligue) : bloc « La draft des espoirs » : l'ordre de choix (votre place en or), vos vœux numérotés, les espoirs (portrait, poste, peuple, âge, note au poste, potentiel en étoiles) ; toucher = ajouter/retirer de la liste ; « Passer mon tour », « Vider ma liste ».
- Ligue : geste `espoirs` {liste, passe} (`appliquerAction` ; `LigueSolo.action` : `espVoeu`, `espPasse`, `espVider`) ; la vue de chaque ami ne contient que ses vœux (`monVoeu`) ; avis dans l'appli « Draft des espoirs : vous choisissez en 3e position… » tant qu'on n'a rien envoyé ; la notification de fin d'intersaison rappelle les vœux.

## Test
`node multijoueur/test_espoirs.js` : vivier (âges, potentiel, notes, trois-quarts, salaire), ordre inverse, vœux, espoir disputé (le mieux placé l'emporte, l'autre reçoit son vœu suivant ou le choix auto), passer, effectif complet, choix de l'ordinateur, soirée de la draft, vue de chaque ami, sauvegarde. Capture de l'écran vérifiée en largeur mobile.
