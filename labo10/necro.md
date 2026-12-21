# Étape 6 — Le Cimetière et les morts-vivants de Krom (18/12, corrigée le 18/12 avec Juju)

Juju : « tu mélanges des choses ». Les **reliques**, ce sont **uniquement les cinq pièces du corps de Krom** (`S.reliques`, mécanisme existant). Le nécromancien n'a plus de reliques à lui.

## Ce qui a été retiré
- La jauge « Reliques réunies X / 5 » du nécromancien (`NECRO.N`, `S.necro.reliques`), les reliques ramassées à chaque décès, après les matchs violents, les trouvailles (`RELIQUES_NECRO`, `RELIQUES_TROUVEES`, `necroApres`).
- La « Nuit du Nécromancien » (`nuitNecromancien`) déclenchée par cette jauge.
- La jauge à l'écran (`.necro-jauge`).

## Règles
- **Le Cimetière** (`S.cimetiere`, `enterrer`) : à chaque décès (pas les joueurs de passage, prêtés, mercenaires, ni Krom), la fiche du joueur, son club, la date, une **épitaphe**. Tant que Krom dort, **il ne s'y passe rien** : aucun texte ne parle de résurrection, de nécromancien ni de Krom (écran : « Ici reposent les joueurs et joueuses tombés… »).
- **Krom se présente à la porte** (`reveilKrom`, existant) quand un club réunit les cinq pièces. À partir de là, pour toujours (`S.mvDebloques`, `mvActifs(S)`) :
  - au réveil, **tout le Cimetière se relève** d'un coup (`releverCimetiere(S,true)`) : brève « LA NUIT DES MORTS » où **Vorgath l'Exhumeur, serviteur de Krom**, fait le tour des tombes ; s'il n'y a encore aucun mort, il se présente simplement ;
  - ensuite, **chaque nouveau mort se relève** la nuit qui suit (4 tournures, `MV_RELEVE`).
- Les relevés deviennent des **morts-vivants** (`releverMort`, inchangé : règle `ressusciter`, squelette propre pour les légendes `img/mv/leg` et les légendes des copains `img/mv/amis`, sinon `img/mv/<poste>_<m|f>.jpg` ; F +6, V −6, robustesse +12, fatigue ×1,25, salaire ×0,5) et passent **au mercato suivant** (`S.mvAttente`, 4 mercatos au plus) ; leur **ancien club paie 30 % de moins** (`NECRO.rabais`). Un mort-vivant qui remeurt reste sous terre.
- La résurrection en squelette d'un coéquipier tué sous les yeux de Krom (autre mécanisme) n'est pas touchée.
- **Anciennes sauvegardes** (`migrerNecro`, dans `migrerLabo`) : la jauge disparaît ; si Krom ne s'est jamais réveillé, les relevés d'avant sont annulés (plus de morts-vivants en attente ni au marché, les tombes redeviennent pleines, plus de lignes du nécromancien).

## Image de Krom
Vérifié : `img/leg/krom.jpg` n'apparaît que sur la carte « Krom se réveille ! » (`evt.k==='krom'`) et sur le joueur Krom lui-même. La vitrine des reliques n'a plus son portrait ; il n'est ni dans la galerie des légendes ni dans l'aide.

## Test
`node multijoueur/test_necro.js` : Cimetière et épitaphes ; Krom endormi = rien ne se relève, aucune ligne, gazette muette, écran neutre, plus de jauge ; réveil = tout le Cimetière se relève avec la brève du serviteur de Krom ; morts-vivants (race, portrait, notes, salaire, fatigue) ; un nouveau mort après le réveil se relève ; marché solo avec rabais ; ligue (rien avant, relevé au réveil chez un autre club, enchères, rabais, vendu = plus jamais au marché, nouvelles) ; migration des anciennes sauvegardes.
