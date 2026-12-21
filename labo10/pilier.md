# Refonte du pilier (17/12, étape 3, validée par Juju)

Constat : le même joueur valait 0 à +2 points de victoire en pilier plutôt qu'en cogneur (mesuré ici : −2,6 en moyenne), et seuls 2 clubs sur 6 en alignaient.

## Règles (moteur.js, `PILIER_K`)
1. **Possession** : +4,5 points par pilier titulaire debout, deux au plus (`possPilier`, dans le calcul de la possession de chaque temps fort). *Réglé* : +3 donnait +2,5 en moyenne, +5 donnait +5,1 ; +4,5 vise l'objectif.
2. **Il protège tout le monde** : un coup contre un coéquipier (n'importe quel poste) part sur lui une fois sur deux, et une fois sur trois s'il était visé (ordre de ciblage, assassin, rancune). Un coup qui le touche est d'un cran moins grave. (Avant : seulement les passeurs, 60 %, jamais les coups visés.)
3. **Fatigue** : ses coéquipiers perdent 15 % de forme en moins après le match.
4. **Embouteillage** seulement à 3 piliers : deux piliers, c'est un choix défensif (cohérent avec le Bouclier).
5. **Salaire** : le ×1,3 du pilier est supprimé (les salaires sont recalculés à l'intersaison : les piliers de la ligue en profiteront à ce moment-là).
6. **La Jambe** : ses bonus viennent de l'INTENTION. Le comptage (`feu`, +4 % par coup destiné) se fait sur la cible voulue, AVANT les redirections (garde du corps, pilier, Carapace) ; un ordre de ciblage sur lui compte même si le tirage du ciblage échoue ou si un Bouclier le détourne ; esquivé ou raté, ça compte aussi. Les adversaires qui le ciblent comptent toujours (+3 % chacun). Description du pouvoir mise à jour.
7. Textes : rôle du poste (POSTES.Pilier.role), lexique (« pilier : garde le ballon, protège toute l'équipe, la fatigue moins »), aide des joueurs, tutoriel.

## Mesure (labo10/mesure_pilier.js : le même joueur titulaire en Pilier puis en Cogneur, plans Équilibré, 80 graines × domicile/extérieur × chaque adversaire)
Points de victoire (V 1, N ½) : écart Pilier − Cogneur.

| Club | Avant | Après |
|---|---|---|
| Les pigeons fringants (vraie ligue) | −0,5 | **+4,1** |
| Les Tataneurs (vraie ligue, son 2e pilier reste pilier) | −5,4 | **+1,7** |
| Test : Cour de Sylvebrune (graine 3) | −1,8 | +4,9 |
| Test : Rapineurs de Trouvase (3) | +0,1 | +7,9 |
| Test : Enclumes de Barbefer (3) | +3,5 | +11,3 |
| Test : Cour de Sylvebrune (4) | −4,9 | +5,5 |
| Test : Rapineurs de Trouvase (4) | −9,3 | −4,1 |
| **Moyenne** | **−2,6** | **+4,5** |

Le pilier n'est pas obligatoire : une équipe sans pilier perd en moyenne ~4,5 points de victoire face au même effectif avec un pilier, l'équivalent d'un bon joueur de plus ou de moins ; selon l'effectif, le cogneur reste parfois le meilleur choix (Rapineurs, graine 4).
Le second pilier rapporte moins (Tataneurs +1,7 : la protection ne se cumule pas, la possession si).
