# Pilote automatique plus malin et consignes permanentes (18/12)

Pour les amis qui manquent de temps.

## « Mes consignes permanentes » (ligue, écran Match › Plan de jeu, repli « Mes consignes permanentes »)
- Plan par défaut (ou « Automatique : l'intendant lit l'adversaire ») ;
- jusqu'à 3 réponses « Si l'adversaire joue souvent X (plan de base), je joue Y » (« souvent » = au moins la moitié de ses 4 derniers plans, par couleur) ;
- consigne par défaut (ou automatique : prudente si au moins 2 titulaires ont moins de 60 de forme) ;
- les fatigués : les faire souffler (rotation, par défaut) ou garder l'équipe type.
Envoyées avec les ordres (`perm`, `contenuDepuisSolo` → `appliquerOrdres` → `g.permanentes`, nettoyées par `permPropres`), privées (`vuePour` retire la gestion des autres). Relues dans `construireSolo` (`S.permanentes`).

## Quand l'intendant s'en sert
- Ami absent 1 ou 2 matchs (règle existante : derniers réglages repris) : `appliquerPermanentes` fait tourner les fatigués (si demandé), applique la règle ou le plan par défaut et la consigne ; ligne dans le carnet de Barnabus.
- Au-delà (ou sans derniers réglages) : le pilote automatique, qui suit les consignes permanentes en priorité.

## Le pilote (`piloteAuto`, `planPilote`, `meilleurPlan`, `PILOTE_K` dans ligue.js)
- Rapport d'éclaireur : les 4 derniers plans de l'adversaire (`plansVusDe`), le plus récent compte le plus (poids 1 ; 1,3 ; 1,6 ; 1,9).
- Choisit parmi les plans de base et les signatures que ses titulaires permettent celui qui bat le mieux ces plans (`forceBat`), à égalité la maîtrise puis une signature ; une fois sur 4 (`PILOTE_K.hasard`), le 2e meilleur s'il ne craint rien (« un peu moins bon qu'un coach attentif »). Sans historique : Équilibré.
- Consigne : prudente si plusieurs titulaires fatigués, sinon normale.
- Composition : `choisirTitulaires` (rotation des fatigués et blessés, réserve jamais titulaire, banc rangé) ; entraînement conseillé, repos sous 55 de forme. Ni marquage, ni pot-de-vin, ni vente ; seules dépenses : le kiné (existant) et Barnabus au mercato (existant).
- Le carnet de Barnabus dit quel plan et pourquoi (« leurs derniers plans (Au sol, Au sol, Mur) le craignent »).
- `PILOTE_K.malin=false` rend l'ancien pilote (Équilibré, normale).

## Mesure (`labo10/mesure_pilote.js`, 40 ligues de 8, une saison ; le club n° 0 au pilote, les 5 autres amis jouent leur plan favori une fois sur deux)
| Club n° 0 tenu par | Points par match | Victoires |
|---|---|---|
| Ancien pilote | 1,74 | 53 % |
| Nouveau pilote | 1,98 | 61 % |
| « Parfait » (connaît le plan adverse du soir, même composition) | 1,99 | 62 % |
Le pilote ne choisit que le plan et la consigne : un coach attentif garde l'avantage du marquage, des ordres aux joueurs, du pot-de-vin, du plan de mi-temps, du mercato et de l'entraînement ciblé. Contre des amis qui changent beaucoup de plan, lire les 4 derniers suffit presque à égaler celui qui connaît le plan du soir (les plans pèsent peu face à la consigne et à la composition).

## Tests
`node multijoueur/test_pilote.js` (lecture de l'adversaire, ancien pilote, consignes nettoyées, règles, plan par défaut, privées, absent avec consignes, rotation coupée, prudente si fatigués, rotation, réserve, carnet, saison complète). `test_ecrans` : les consignes réglées dans le plan de jeu arrivent au serveur (capture `ecran7c_permanentes.png`).
