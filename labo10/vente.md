# Étape 3 — Vendre un joueur au mercato, à son prix (18/12)

Retour d'un ami : « aujourd'hui on ne récupère presque rien » (renvoi = la moitié de la valeur, vente forcée). Désormais, depuis la fiche d'un de ses joueurs, bloc **« Vendre au mercato »** (ligue) / **« Vendre à un autre club »** (solo), présenté comme la voie conseillée ; le renvoi existe toujours.

## Règles (`moteur.js`, `VENTE`, `valeurVente`, `mettreEnVente`, `retirerVente`, `conclureVente`, `ventesSolo`, `accepterOffreVente`)
- Prix de départ choisi au curseur entre **50 % et 150 %** de la valeur au marché (`valeurVente` = valeur × prix du marché × cadre, comme un joueur du marché), proposé par défaut à sa valeur.
- **2 joueurs en vente au plus**, il reste toujours au moins `MIN_EFFECTIF` (6) joueurs qui ne sont pas en vente ; pas de légende de copain, ni prêté, ni joueur de passage, ni l'Avatar, ni un joueur arrivé il y a moins d'un match ; pas pendant que les huissiers sont là.
- **Ligue** : le joueur entre au marché commun (une annonce = une copie : le vrai joueur reste dans l'effectif et JOUE jusqu'au dépouillement), marqué « mis en vente par <club> » (ligne et carte du marché, bandeau), mise minimale = prix de départ, notes vues à travers le chineur de chacun (exactes pour le vendeur). On ne peut pas miser sur son propre joueur (refusé par `miseValide` et ignoré au dépouillement). Retrait possible avant la clôture (fiche ou carte du marché).
  Au dépouillement : le gagnant paie la 2e offre + 1 (au moins le prix de départ ; la remise du chineur ne s'applique pas à une vente entre amis), le **vendeur touche le prix moins 10 % de commission de la ligue** ; brève dans les nouvelles de la ligue et ligne dans la gazette des deux clubs. Sans mise valable, il reste au club et reste en vente (il revient au marché suivant). Si l'effectif du vendeur est tombé trop bas entre-temps, la vente n'a pas lieu.
  Gestes de ligue : `mettreEnVente` {id, prix}, `retirerVente` {id} (`appliquerAction`, ligue.js ; `LigueSolo.action` : `venteGo`, `venteRetirer`).
- **Solo** : après chaque journée (`ventesSolo`, hasard à part, les matchs ne bougent pas), 55 % de chances qu'un club de l'ordinateur fasse une offre entre 80 % et 115 % de la valeur : au prix ou plus → vendu au prix ; entre 70 % du prix et le prix → l'offre attend sur la fiche (« Accepter X po ») jusqu'au match suivant. Commission de l'agent : 10 %.
- Brèves (`BREVES_VENTE`, 6 tournures).

## Test
`node multijoueur/test_vente.js` : bornes, geste, annonce au marché, vue de chaque ami, pas de mise sur soi, mise minimale, 2 au plus, légende de copain, retrait, dépouillement (2e offre + 1, comptes justes acheteur/vendeur/perdant, commission), brève, invendu qui reste et revient, effectif minimum ; solo : vente au prix, offre en dessous acceptée, sauvegarde.
