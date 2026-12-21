# Pièces de Krom : dons et malédictions (19/12, décision de Juju)

Les six pièces (Casque, Buste, Bras gauche, Bras droit, Jambe gauche, Jambe droite) ne donnent **plus aucun bonus de match**.
Chacune a un DON et une MALÉDICTION, nécrotiques, **hors du terrain**. Le reste ne change pas : une pièce par titre en fin de saison,
vol en battant le détenteur, six pièces réunies → réveil de Krom (ses pouvoirs au réveil inchangés).

Chiffres regroupés dans `PIECES_K` (moteur.js, juste avant `RELIQUES`). Ce qui dépend d'un match se juge sur le club qui détenait la pièce
**au coup d'envoi** (`S._detPieces`, posé par `piecesAuCoupDeSifflet` juste après les matchs, effacé en fin de journée ; `detient(S,T,k)`).

| Pièce | Don (code) | Malédiction (code) |
|---|---|---|
| Casque | `murmureCasque` (appelé après `preparerJournee`, sans hasard) : `G(S,T).murmure` = plan favori de l'adversaire (saison + précédente, `S.hist`) et une note cachée d'un titulaire (de préférence pas encore dévoilée). Affiché dans l'éclaireur du match (`murmureHTML`) et le courrier (« Le crâne murmure »). Privé : `T.gest` (vuePour), copié par `construireSolo` (`E.murmure`). | `piecesApresMatch` : chaque journée, un joueur du club (tiré par `hPiece`, pas le hasard du jeu) perd 4 de forme ; ligne « cauchemars » dans la gazette. Remplace l'ancienne malédiction cachée (forme des joueurs alignés). |
| Buste | `piecesAuCoupDeSifflet` : un joueur du club tué en match survit (blessure grave 4 matchs, cicatrice), **une fois par saison et par pièce** (`r.sauve`). Choix : sans cette limite, une saison chargée éviterait presque toutes les morts du club. L'évènement `mort` devient `grave` (gazette, sponsor, ferveur cohérents). | 1 po d'offrande par match officiel (ligne des comptes). Caisse < 1 po : rien n'est payé et pas de miracle ce jour-là. |
| Bras gauche | `piecesApresMatch` : après chaque victoire du détenteur, +1 de ferveur pour lui, −1 pour le vaincu (lignes dans les deux gazettes). Pas d'enchères ni de marché. | `bilanClub` : billetterie −8 % (ligne à part dans les comptes). |
| Bras droit | `guerisonPiece` : chaque nouvelle blessure dure un match de moins (une blessure d'un match ne fait rien manquer). | `staffPiece` : le préparateur physique (il soigne aussi) coûte +25 % (1 po au moins), ligne à part ; rien sans préparateur. |
| Jambe gauche | `enterrer` : épitaphe de légende (`EPITAPHES_LEG`, `c.legende`) ; `releverCimetiere` relève ces morts en premier. Rien n'est dit sur Krom ni sur un relevé tant que Krom dort. | `funeraillesPiece` : 5 po par mort du club (ordinateur compris). |
| Jambe droite | `espoirPiece` (dans `depouillerEspoirs`) : +3 de plafond sur chaque qualité aux espoirs de la draft qui rejoignent le club (borné à `CAP_K.max`). | `gainPiece` (une ligne dans `entrainer`) : les **2 meilleurs joueurs du club** (note au poste, recalculés à chaque séance : pas d'état à migrer) progressent 30 % moins vite. |

Argent : `pieceCompte` passe par `T._rev` (lu par `bilanClub`) pour un club humain, directement en caisse pour l'ordinateur. Tout se joue dans
`jouerJournee` : le serveur l'applique tel quel. Le serveur appelle aussi `migrerPieces` (comme `releverPlafonds`).

Retirés : facteur `reliques` de `notes()`/simMatch, facteurs `reliques`/`casque` d'`expliquerMatch` et de la gazette (`gazette2.js`),
« +6 % en défense » (info du club, vitrine, fiche, brèves). `migrerPieces` nettoie les « (+x % en défense…) » du journal des pièces des vieilles sauvegardes.

Textes : vitrine (« Les reliques de Krom ») et « Vos reliques de Krom » (Club) montrent Don / Prix en une ligne chacun (`piecesDonsHTML`) ;
brèves de remise : « Don : … Prix : … Qui battra son détenteur la lui prendra. » ; vols : 5 tournures (`PIECE_VOL`, sans hasard, accord du genre de la pièce).

Tests : `multijoueur/test_pieces.js` (dans `MAJ`) : 60 comparaisons avec/sans pièces à graine égale (simMatch + première journée complète : mêmes
scores, même hasard consommé), chaque don et malédiction, vuePour (murmure au seul détenteur), brèves, saison complète avec les six pièces.
