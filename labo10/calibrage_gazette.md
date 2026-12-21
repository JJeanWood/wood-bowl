# Calibrage du pourcentage de la gazette (page « Pourquoi ? ») : 18-19/12

Bug signalé par Juju : la gazette annonce des chances de victoire trop belles pour LE CLUB DU JOUEUR (les autres clubs étaient justes).

## Cause
`expliquerMatch` additionne les facteurs notés par `notes(c,rec)` au coup d'envoi (talent, forme, plan, domicile…). Ce sont seulement les
multiplicateurs d'attaque et de défense. Plusieurs choses pèsent sur le match par un autre chemin et n'étaient pas comptées :

| Oublié | Par où il agit | Pourquoi ça penche contre le joueur |
|---|---|---|
| Les coups (consigne brutale, cogneurs, boucher) | blessés et cartons pendant le match | l'ordinateur joue brutal ~45 % du temps contre le joueur ; le club du joueur a souvent un banc court, et un coup sans remplaçant coûte cher |
| La vraie valeur des consignes (Labo) | idem + riposte, fatigue | idem |
| Le pot-de-vin | penalty, fautes oubliées | l'ordinateur en verse plus contre le joueur (jusqu'à 1 fois sur 2 quand l'enjeu monte) |
| La possession (Fanfare, piliers, meneur, chapardage, septième homme) | ajoutée directement à la part de ballon | — |
| Les stagiaires (Labo) | pires que leurs notes | le club du joueur en aligne bien plus souvent |
| Le plan de mi-temps | change de plan à la pause | l'ordinateur en prévoit un 3 fois sur 10 |

Comment on l'a trouvé : simulations du moteur avec, à chaque match, les quantités ci-dessus relevées au coup d'envoi, puis ajustement de leur
poids (en « z », l'échelle des facteurs) sur les résultats réels (100 000 matchs sur main, 77 000 sur le Labo, solo + ligue simulée).
Une fois ces poids ajoutés, l'indicatrice « club du joueur » n'explique presque plus rien (−0,006 en z sur main, ~1 point).
Rejouer 60 fois chaque match (même état) a confirmé l'écart mais pas les poids (les répétitions partaient d'un état déjà modifié : mesure abandonnée).
Les autres pistes testées n'apportent rien de mesurable : ordres « cibler / garde du corps », préparateur, philosophie, composition automatique.

## Correction (aucun match ne change : mêmes scores sur mêmes graines)
- `noterHorsForce(c,P,cast,X)` (appelée par `notes` seulement quand on note, `rec`) ajoute les facteurs `rudesse`, `arbitre`, `possession`,
  `mitemps` (Labo ; sur main dans `plan`), et complète `consigne` et `effectif` (Labo). Poids : `HORS_FORCE_K`. Textes et leçon dans `expliquerMatch`.
- main : le tassement de la courbe au-delà de 75 % (17/12) venait de ce biais (le club du joueur, souvent favori, était surestimé) : retiré.
- Labo : la courbe du tour 2 était devenue trop prudente avec le moteur actuel : `CHANCES_ECHELLE` = 1,14 (ajusté en même temps que les poids).
- Barre « Vos chances » (`pronostic`) : elle rejoue le vrai moteur, elle n'a pas ce biais (solo main : 40 annoncé / 39-42 réel ; Labo 37-39 / 36-39).
  Labo : un peu trop sûre au-dessus de 60 % (66 → 62, 85 → 81) ; non modifiée.

## Avant / après : % de victoires annoncé / réel par tranche

main, solo (3 × 400 parties ; avant = mêmes graines)
| tranche | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75+ | global |
|---|---|---|---|---|---|---|---|
| club du joueur, avant | 11/7 | 23/18 | 37/32 | 52/48 | 66/63 | 78/77 | 43,9/39,9 |
| club du joueur, après | 10/7 | 23/20 | 37/34 | 52/52 | 66/68 | 82/81 | 41,1/40,0 |
| autres, après | 10/8 | 23/21 | 37/37 | 51/53 | 66/68 | 81/84 | 40,0/40,0 |

main, ligue simulée (60 ligues, 2 saisons)
| | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75+ | global |
|---|---|---|---|---|---|---|---|
| amis, avant | 12/11 | 23/23 | 37/39 | 52/54 | 66/68 | 78/84 | 41,0/42,5 |
| amis, après | 11/9 | 23/23 | 37/38 | 51/54 | 66/68 | 82/83 | 41,4/42,5 |
| ordinateur, après | 9/8 | 22/22 | 36/35 | 51/55 | 66/68 | 80/74 (n 31) | 31,1/31,1 |

Labo (labo-10), solo (2 × 300 parties)
| | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75+ | global |
|---|---|---|---|---|---|---|---|
| club du joueur, avant | 8/1 | 22/12 | 37/24 | 52/40 | 66/63 | 83/75 | 45,8/36,6 |
| club du joueur, après | 7/6 | 22/20 | 37/38 | 52/53 | 66/68 | 83/84 | 36,7/36,6 |
| autres, après | 8/8 | 22/20 | 37/35 | 52/52 | 67/65 | 85/83 | 42,8/41,4 |

Labo, ligue simulée (40 ligues)
| | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75+ | global |
|---|---|---|---|---|---|---|---|
| amis, avant | 9/5 | 22/21 | 37/36 | 52/56 | 67/72 | 83/89 | 41,0/42,0 |
| amis, après | 8/6 | 22/21 | 37/37 | 52/55 | 67/69 | 84/88 | 41,1/42,0 |
| ordinateur, après | 9/6 | 22/15 (n 240) | 38/34 | 52/52 | 67/67 | 86/87 | 50,8/49,0 |

Limites : dans la simulation solo, le club du joueur ne recrute jamais (banc court, stagiaires) ; c'est le cas le plus défavorable,
et c'est là que le biais était le plus fort. Les tranches à quelques centaines de matchs bougent de ±3 points d'une série de graines à l'autre.
Scripts de mesure (hors dépôt) : /tmp/cal (abl.js, real.js, ligue.js, fit*.py, prono.js).
