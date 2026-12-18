# Étape 1 — Le pouvoir de La Jambe masqué au marché (18/12)

**Règle** : un pouvoir marqué `secret` dans `POUVOIRS` (aujourd'hui « maitre », La Jambe ; tout futur pouvoir secret d'ami suit la même règle) s'affiche « ??? »
(« Un pouvoir secret. Il a toujours un plan. ») pour tout le monde, sauf pour le club qui possède le joueur.

**Où** (`jeu.js`) : une seule fonction `pvCache(pv,p)` + `pvVu(pv,p)` (déjà utilisée par la fiche) ; branchées en plus sur :
- `legLigne` : la ligne « ✦ Légende · pouvoir » du marché solo, des enchères de ligue, du vivier de draft, des offres et des échanges (ligue-ui.js l'utilise) ;
- l'album des légendes (vignette et fiche de la légende) ;
- la fiche et la liste des joueurs d'un autre club passaient déjà par `pvVu`.
Le propriétaire est reconnu par l'identifiant du joueur ou par sa légende (`leg`) dans `moiT()` ; sans club connu (écrans de ligue avant « Mon club »), c'est caché.
La gazette, la ligue et le moteur ne nomment jamais le pouvoir (vérifié par le test).

**Test** : `node multijoueur/test_pouvoir_secret.js` (extrait les fonctions de jeu.js : autre club, son club, sans club, album, aucun fichier ne nomme le pouvoir).
