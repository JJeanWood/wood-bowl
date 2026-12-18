# Mercato contre le power creep (18/12, décision de Juju)

Juju : « On doit garder ses joueurs et s'y attacher ; il ne faut pas que ce soit tout le temps des joueurs meilleurs que ce qu'on a. »

## Règles (ligue)
- **Plus de marché commun à chaque journée.** Entre deux mercatos, `marcheCommun` rend un marché vide ; les joueurs mis en vente, les morts-vivants et le « grand talent » de la rumeur attendent le prochain mercato ouvert (la rumeur n'est tirée que la veille d'un mercato ouvert : `marcheOuvertA`).
- **Toute la saison** : les **offres privées** et le **chineur** (inchangés : une fournée par journée, `nbPrives`), et les **échanges entre amis**.
- **Grand mercato de mi-saison** (`estGrandMercato`, `jourGrandMercato`) : après la journée du milieu (`reglages.jourGM`, 0 = automatique), pendant `reglages.joursGM` jours (3 par défaut ; `planifier` repousse le match d'autant, sauf en soirée éclair). 2 joueurs par club + 4 (12 à 20), enchères à l'aveugle, ventes au prix choisi, morts-vivants ; une pépite (cadre or) 6 fois sur 10, une 2e 1 fois sur 5 ; une légende 15 % ; brève « LE GRAND MERCATO DE MI-SAISON EST OUVERT ! » et notification « mercato ». Pas de rappel « le mercato ferme » quand le marché commun est vide.
- **Intersaison** : mercato habituel + draft des espoirs (inchangés).
- **Niveau ancré** (`ancreMarche`, `refMarchePoste`, `S.refMarche`) : la moyenne au poste des amis la première fois que le marché est fixé après la draft (le début de la saison 1 pour une ligue neuve ; pour la ligue « HEIN?! », le moment du passage), **+1,5 par saison** (`MERCATO_K.parSaison`). Le marché reste 5 points en dessous (règle existante), le chineur s'y règle aussi. Une ligue qui progresse ne fait plus monter le marché (test : +12 points pour les amis → marché 62,3 → 60,1).
- **Commissaire** (Réglages détaillés) : « Marché commun » (grand mercato seulement, conseillé / à chaque journée comme avant : `marcheQuotidien`), « Grand mercato de mi-saison » (automatique ou après la journée N), « Durée du grand mercato » (1 à 7 jours). Le guide de la ligue suit le réglage.
- **Échanges entre amis dans l'appli** (onglet Marché › « Échanges ») : gestes `echPropose` {vers, donne ≤ 3, recoit ≤ 3, po ±500} et `echRepond` {id, oui | annule} ; vérification complète à la proposition (`appliquerEchange(S,e,true)`), 3 propositions en attente au plus, valables 3 journées, chacun ne voit que les siennes (`vuePour`), légendes des copains exclues, brève « ÉCHANGE ENTRE AMIS » ; mis en avant pendant le grand mercato (bandeau + lien).

## Solo (version simple, `fenetreSolo`)
Marché complet au début de la saison et à l'intersaison ; **grand mercato** après la journée du milieu (4 joueurs de plus) ; sinon seulement les trouvailles du chineur (2 + son niveau), sa pépite, le jeune prometteur et le centre de formation. Bandeau explicatif sur l'écran Marché. (`S.marcheQuotidien` rend l'ancien marché.)

## Mesure (`labo10/mesure_mercato.js`, 10 ligues de 8, 6 amis « acheteurs » + 2 ordinateurs, 3 saisons)
Les amis achètent dès qu'un joueur dépasse de 3 points leur 2e meilleur au poste (en gardant 40 po), et renvoient le plus faible remplaçant si l'effectif est plein.

| | Niveau moyen des 10 meilleurs (fin S1 / S2 / S3) | Joueurs arrivés par club et par saison | Joueurs au marché commun par étape |
|---|---|---|---|
| Avant | 73,2 / 81,0 / 83,9 | 8,7 / 2,5 / 1,0 | 9,5 |
| Après | 70,3 / 77,7 / 81,5 | 7,4 / 0,9 / 0,6 | 1,6 |

L'essentiel de la montée vient de la progression des joueurs (entraînement) ; le marché en ajoute ~3 points en 3 saisons de moins. Après la saison 1 (où chacun complète son effectif), on change 3 fois moins de joueurs. Fichiers : `mesure_mercato_avant.txt`, `mesure_mercato_apres.txt`.

## Tests
`node multijoueur/test_mercato.js` (rythme, rallonge du serveur, réglages, niveau ancré, échanges, solo). Adaptés : `test_ligue` (marché fermé hors grand mercato, au moins un grand mercato), `test_vente` et `test_necro` (marché quotidien réglé pour tester leur mécanisme), `test_serveur` (soirée éclair mesurée à partir de la 2e étape), `test_chineur` (la remise du « petit qui a faim » n'est pas une bonne affaire), `test_troisquarts` (le reconverti est protégé pendant l'apprentissage : test dépendant du hasard), `test_ecrans` (marché fermé annoncé, onglet Échanges, capture `ecran8b_echanges.png`).
