'use strict';



/* ================= PRONOSTIC : vos chances, et ce qui les fait bouger ================= */
let legVue=null,prono=false,pronoCache={cle:null,r:null},leviersCache={cle:null,r:null,calcul:false};
function clePronostic(){const moi=moiT();return JSON.stringify([S.saison,S.jour,S.choix,onzeDe(moi).tit.map(p=>p.id),moi.joueurs.map(p=>[p.entr,p.forme,p.blesse]),S.rapport&&S.rapport.niv,moi.or>=coutPot(moi,S)])}
/* 02/01/2027 (Juju : « que l'appli lag moins ») : LES CALCULS DOUX. Rejouer 200 matchs à chaque réglage figeait l'écran une demi-seconde à deux secondes (et l'essai de tous
   les réglages, dix). L'écran se redessine d'abord ; le calcul avance par tranches de quelques millisecondes et s'efface dès qu'on touche l'écran. Mêmes résultats.
   Les réglages déjà calculés sont gardés (PRONO_VUS) : revenir sur un plan est immédiat. */
const LEV_N=150,PRONO_N=200,PRONO_VUS=new Map(),TRANCHE=9;let pronoJob=null,leviersJob=null;
function calculDoux(pas,fin,vit){let mort=false;const t=()=>{if(mort)return;if(vit&&!vit()){mort=true;fin(false);return}
  if(!POINTE.bas){const t0=performance.now();try{while(performance.now()-t0<TRANCHE)if(!pas()){mort=true;fin(true);return}}catch(e){mort=true;console.error(e);fin(false);return}}
  setTimeout(t,POINTE.bas?40:3)};setTimeout(t,30);return()=>{mort=true}}
function pronoRanger(c,r){pronoCache={cle:c,r};PRONO_VUS.delete(c);PRONO_VUS.set(c,r);if(PRONO_VUS.size>60)PRONO_VUS.delete(PRONO_VUS.keys().next().value)}
function pronoPret(c){if(pronoCache.cle===c)return true;if(PRONO_VUS.has(c)){pronoRanger(c,PRONO_VUS.get(c));return true}return false}
function pronoJobFinir(j){while(j.k<PRONO_N){j.J.pas();j.k++}j.stop();if(pronoJob===j)pronoJob=null;pronoRanger(j.c,j.J.bilan())}
/* le résultat, tout de suite (une fenêtre qui en a besoin) */
function pronosticCourant(){const c=clePronostic();if(!pronoPret(c)){if(pronoJob&&pronoJob.c===c&&pronoJob.J)pronoJobFinir(pronoJob);else pronoRanger(c,pronostic(S,S.choix,PRONO_N))}return pronoCache.r}
/* le résultat s'il est prêt, sinon null : il est calculé à côté, et la barre se met à jour seule */
function pronosticDoux(){const c=clePronostic();if(pronoPret(c))return pronoCache.r;if(pronoJob&&pronoJob.c===c)return null;
  if(pronoJob){pronoJob.stop();pronoJob=null}
  const X=S,J=pronosticPas(X,X.choix,null);if(!J){pronoRanger(c,null);return null}
  const j=pronoJob={c,J,k:0};j.stop=calculDoux(()=>{J.pas();return ++j.k<PRONO_N},ok=>{if(pronoJob===j)pronoJob=null;if(!ok||!S)return;pronoRanger(c,J.bilan());orbChancesMaj()},()=>!!S&&pronoJob===j);return null}
function leviersDoux(c,N,ici){if(leviersJob&&leviersJob.c===c)return;if(leviersJob)leviersJob.stop();const J=leviersPas(S,S.choix,N);if(!J)return;const j=leviersJob={c};
  j.stop=calculDoux(()=>pronoJob?true:J.pas(),ok=>{if(leviersJob===j)leviersJob=null;if(!ok||!S)return;leviersCache={cle:c,r:J.bilan()};if(ici())rendre()},()=>!!S&&leviersJob===j&&ici())}
const pc=x=>Math.round(x*100)+' %';
/* LABO (13/12) : le curseur d'essai « pourcentages ou mots » pour afficher les chances (à comparer au Labo) */
/* 15/12 : le choix est aussi gardé en mémoire (l'artefact du Labo peut refuser le stockage du navigateur) */
let chMotsMem=null;
const chancesEnMots=()=>false; /* 15/12 : retiré à la demande de Juju (les pourcentages suffisent) */
const motChance=x=>x>=.6?'très bonnes':x>=.45?'bonnes':x>=.3?'ouvertes':x>=.18?'minces':'infimes';
const bascChances=()=>'<button class="lien petit ch-basc" data-act="chMots">Afficher en '+(chancesEnMots()?'pourcentages':'mots')+'</button>';
function barreChances(r,grand){
  const v=Math.round(r.v*100),d=Math.round(r.d*100),n=100-v-d;
  if(chancesEnMots())return'<div class="chances'+(grand?' grand':'')+'"><p class="ch-mots">Chances de victoire : <b>'+motChance(r.v)+'</b>. Risque de défaite : <b>'+(r.d>=.45?'élevé':r.d>=.3?'réel':'faible')+'</b>.</p><div class="barre-ch"><i class="v" style="width:'+v+'%"></i><i class="n" style="width:'+n+'%"></i><i class="d" style="width:'+d+'%"></i></div>'+'</div>';
  return'<div class="chances'+(grand?' grand':'')+'"'+aide("Sur 200 matchs simulés avec le vrai moteur du jeu : la part de victoires, de nuls et de défaites. Changez un ordre, la barre se recalcule.")+'>'
    +'<div class="barre-ch"><i class="v" style="width:'+v+'%">'+(v>=12?v+' %':'')+'</i><i class="n" style="width:'+n+'%">'+(n>=12?n+' %':'')+'</i><i class="d" style="width:'+d+'%">'+(d>=12?d+' %':'')+'</i></div>'
    +'<div class="legende-ch"><span><b class="pv"></b>Victoire '+v+' %</span><span><b class="pn"></b>Nul '+n+' %</span><span><b class="pd"></b>Défaite '+d+' %</span></div></div>';
}
/* 18/12 (ergonomie, étape 1) : vos chances de victoire écrites dans le bouton Jouer */
function pctJouer(){try{const r=pronosticCourant();if(!r)return'';return'<span class="j-pct"><b>'+(chancesEnMots&&chancesEnMots()?esc(motChance(r.v)):Math.round(r.v*100)+' %')+'</b><small>de victoire</small></span>'}catch(e){return''}}
function blocChances(){
  const r=pronosticCourant();if(!r)return'';
  if(modeSimple()){const v=Math.round(r.v*100),d=Math.round(r.d*100),n=100-v-d;return'<details class="vos-chances repli"><summary><span class="t">Vos chances</span> '+(chancesEnMots()?'<b>'+motChance(r.v)+'</b>':'<b>'+v+' %</b> de victoire · '+n+' % nul · '+d+' % défaite')+' <small>détail</small></summary>'+barreChances(r)+'<button class="discret or plein" data-act="prono">Comprendre et améliorer mes chances</button></details>'}
  /* 18/12 (ergonomie) : le pourcentage est dans le bouton Jouer ; ici, la barre compacte et le détail d'un toucher */
  return'<div class="vos-chances c1"><button class="ch-l" data-act="prono"><span class="t">Vos chances</span><span class="score-moy">score moyen '+fr(r.bp.toFixed(1))+' – '+fr(r.bc.toFixed(1))+' · détail ›</span></button>'+barreChances(r)+'</div>';
}
function duelForces(lib,a,b,la,lb){
  const m=Math.max(a,b)*1.1,r=a/b;
  const verdict=r>=1.15?'net avantage pour vous':r>=1.02?'léger avantage pour vous':r>=.92?'très serré':r>=.8?'léger avantage pour eux':'net avantage pour eux';
  return'<div class="duel-f"><div class="lib">'+lib+' <small>'+verdict+'</small></div>'
    +'<div class="ligne-f"><span>'+la+'</span><div class="jf"><i class="moi" style="width:'+Math.round(a/m*100)+'%"></i></div><b>'+Math.round(a)+'</b></div>'
    +'<div class="ligne-f"><span>'+lb+'</span><div class="jf"><i class="eux" style="width:'+Math.round(b/m*100)+'%"></i></div><b>'+Math.round(b)+'</b></div></div>';
}
/* 21/12 (Juju) : le détail des chances en 3-4 lignes essentielles (la barre, le score, les 3 meilleurs réglages) ; le reste replié */
function vuePronostic(){
  const pm=prochainMatch(S);if(!pm)return'';
  const r=pronosticCourant(),f=rapportForces(S,S.choix),adv=pm.adv;
  const poss=Math.round((f.moi.att+f.moi.def)/(f.moi.att+f.moi.def+f.adv.att+f.adv.def)*10);
  let h='<div class="voile haut" data-act="voile"><div class="fiche prono-fiche" role="dialog" aria-label="Pronostic"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Vos chances contre '+esc(adv.court)+'</h2>'
    +barreChances(r,true)
    +'<p class="note">Score moyen <b>'+fr(r.bp.toFixed(1))+' – '+fr(r.bc.toFixed(1))+'</b> · le ballon <b>'+poss+' fois sur 10</b>.</p>';
  const c=clePronostic();let reste='';
  if(leviersCache.cle!==c){
    h+='<p class="calcul">Le stratège rejoue le match avec chaque réglage…</p>';
    leviersDoux(c,LEV_N,()=>prono&&clePronostic()===c);
  }else{
    const L=leviersCache.r.leviers;
    const ligne=(l,i)=>{const dv=Math.round(l.dv*100),cl=dv>=2?'plus':dv<=-2?'moins':'egal';
        return'<div class="levier '+cl+'"><div><b>'+esc(l.nom)+'</b><small>'+esc(l.groupe)+'</small></div><span class="dv">'+(dv>0?'+':'')+dv+'</span><button class="discret" data-act="levier" data-v="'+i+'">Essayer</button></div>'};
    const bons=L.map((l,i)=>[l,i]).filter(([l])=>l.dv>=.02).slice(0,3);
    h+=bons.length?'<h3>Ce qui vous aiderait le plus</h3><div class="leviers">'+bons.map(([l,i])=>ligne(l,i)).join('')+'</div>':'<p class="note">Vos réglages sont déjà les bons : aucun changement ne gagne 2 points.</p>';
    const autres=L.map((l,i)=>[l,i]).filter(([l,i])=>!bons.some(b=>b[1]===i));
    if(autres.length)reste+='<h3>Les autres réglages essayés</h3><div class="leviers">'+autres.map(([l,i])=>ligne(l,i)).join('')+'</div><p class="note">Chaque ligne change un seul réglage et rejoue '+LEV_N+' matchs. Les écarts de 1 ou 2 points relèvent du hasard.</p>';
  }
  reste+='<h3>Le rapport de forces</h3>'
    +duelForces('Quand vous attaquez',f.moi.att,f.adv.def,'Votre attaque','Leur défense')
    +duelForces('Quand ils attaquent',f.moi.def,f.adv.att,'Votre défense','Leur attaque')
    +'<p class="note">'+fr(r.bl.toFixed(1))+' blessé'+(r.bl>=1.5?'s':'')+' par match chez vous. '+(f.moi.etats.length?'Bonus et malus d\'équipe : '+f.moi.etats.map(esc).join(', ')+'. ':'')+(S.rapport?'Votre stratège devine en partie les choix secrets de l\'adversaire.':'Sans stratège, les choix secrets de l\'adversaire sont tirés au hasard : le pronostic est plus flou.')+'</p>';
  h+='<details class="repli prono-plus"><summary>Tout le détail</summary>'+reste+'</details>';
  h+='<div class="actions"><button class="discret" data-act="guide" data-v="calcul">Comment se gagne un match ?</button><button class="gros" data-act="fermer-prono">Fermer</button></div></div></div>';
  return h;
}

/* ================= TUTORIEL : visite guidée ================= */
const TUTO_ALL=[
  {ch:'Le but du jeu',vue:'vestiaire',sous:['vestiaire','match'],cible:null,titre:'Bienvenue au club, patron !',texte:"Barnabus Crâne-Fêlé, quarante ans de pilier, trois dents en moins : votre intendant.<br>Le but : finir <b>premier</b>. Vous ne jouez pas les matchs, <b>vous les préparez</b>. Trois choses font gagner : une équipe <b>en forme</b>, de bons <b>ordres</b>, une <b>caisse</b> saine.<br>Suivez ma flèche, deux minutes."},
  {ch:'Repères',vue:'vestiaire',sous:['vestiaire','match'],cible:'.entete',titre:'Le tableau noir',texte:"Tout en haut, l'essentiel : votre <b>caisse</b> en pièces d'or (po), la <b>journée</b> et votre <b>rang</b>. L'<b>enveloppe</b>, c'est votre courrier. Le <b>?</b> ouvre le grand livre des règles, à tout moment. La <b>roue dentée</b> ouvre les réglages : c'est là qu'on fait taire la fanfare, si les voisins se plaignent."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-affiche, .affiche',titre:'L\'affiche de la semaine',texte:"Voilà qui on va cogner cette semaine. À domicile, le public vous donne <b>+5 %</b> (et il lance des choux sur l'arbitre). « Observer cette équipe » montre leurs joueurs. Embauchez un <b>stratège</b> (onglet Club) et il glissera ici son rapport : il devine leur plan et marque ses conseils d'une étoile ★.",
   tr:{cible:'.tr-tete',texte:"Voilà qui on va cogner cette semaine : son nom est en haut du terrain, et ses titulaires probables sont juste dessous. À domicile, le public vous donne <b>+5 %</b> (et il lance des choux sur l'arbitre). Touchez le nom pour tout savoir avant le match. Embauchez un <b>stratège</b> (onglet Club) et vous lirez ici le plan qu'il attend d'eux."}},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.vos-chances',tr:{cible:'.tr-ch'},titre:'Ma boule de cristal',texte:"Le jeu <b>rejoue le match 300 fois</b> en cachette : <b style=\"color:#3d7a1f\">vert</b> victoire, <b style=\"color:#9a7a00\">jaune</b> nul, <b style=\"color:#b3261e\">rouge</b> défaite. Changez un ordre : <b>la barre bouge aussitôt</b>."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-cons .seg, .choix .seg',tr:{cible:'.tr-cons .seg'},titre:'Ce qu\'on crie au vestiaire',texte:"<b>Prudent</b> : moins de bosses, attaque timide.<br><b>Normal</b> : on joue proprement… presque.<br><b>Brutal</b> : on cogne fort, l'arbitre sort ses cartons. Aucune ne bat les autres : c'est une question de style (les elfes pleurent vite)."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.orbites, .m-roue, .seg.tactiques',titre:'Le plan de jeu',texte:PLATEAU_ORBITES?"Votre plan est au centre. <b>Il bat les deux plans du cercle vert, et craint les deux du cercle rouge.</b> Touchez un autre plan pour le choisir. Dans le doute, « Équilibré » ne trahit jamais.":"<b>Chaque couleur bat les deux couleurs que pointent ses flèches</b> : +11 % en attaque et en défense. Glissez un disque sur la roue, ou touchez-le. Dans le doute, « Équilibré », au centre, ne trahit jamais.",
   tr:{fen:'plan',cible:'.tr-fen-plan .orbites',texte:"Le médaillon, au milieu du terrain, ouvre cette fenêtre. Votre plan est au centre. <b>Il bat les deux plans du cercle vert, et craint les deux du cercle rouge.</b> Touchez un autre plan pour le choisir. Dans le doute, « Équilibré » ne trahit jamais."}},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.orbites, .m-roue, .seg.tactiques',n:2,titre:'Les bottes secrètes',texte:PLATEAU_ORBITES?"Avec certains titulaires (deux orques, deux nains, deux mastodontes…), une <b>variante</b> de votre plan devient jouable. Touchez le <b>plan du centre</b> : sa famille s'ouvre juste dessous, avec ce qu'il manque à celles qui ne sont pas encore jouables.":"Avec certains titulaires (trois orques, trois nains, deux mastodontes…), une <b>signature</b> devient jouable. Elle se range dans le <b>rond de sa couleur</b> : touchez un rond une fois pour le jouer, une deuxième fois pour ouvrir son éventail et choisir le plan rangé dedans. Les plans neutres (comme la Lecture du jeu) sont au centre. Le petit badge rouge montre les signatures que les titulaires d'en face leur permettent, et dans l'éventail, vous pouvez noter ce que vous pensez qu'ils joueront.",
   tr:{fen:'plan',cible:'.tr-fen-plan .orbites'}},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.feuille',titre:'Pressé ? Laissez faire le vieux',texte:"« <b>Prêt pour le match ?</b> » vérifie tout et s'ouvre tout seul s'il manque quelque chose. Et si vous avez un ragoût sur le feu : <b>Régler comme le coach</b>, et je choisis titulaires, repos et consigne à votre place. Pas parfait, mais jamais idiot.",
   tr:{cible:'.tr-regl',titre:'Les réglages, et le vieux',texte:"Le bouton « <b>Réglages</b> » range ce qui est plus fin : ce qu'on change à la pause, et d'autres réglages qui arriveront avec le métier. On peut très bien s'en passer. Et si vous avez un ragoût sur le feu : tout en bas de cette fenêtre, « <b>Tout régler comme le coach</b> », et je choisis titulaires, repos et consigne à votre place. Pas parfait, mais jamais idiot."}},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste',titre:'Six sur le terrain',texte:"Six joueurs jouent. Le classique : <b>3 cogneurs, 2 coureurs, 1 passeur</b> (ou un pilier à la place d'un cogneur). Sans cogneur, coureur ou passeur : −8 à −10 %.<br>Pastilles <b>dorées</b> : ils s'entendent. <b>Rouges</b> : ils se détestent. « Compo du coach » fait un choix sûr."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste .rj',titre:'Lire un joueur',texte:"Chaque poste a sa note qui compte :<ul><li><b>Cogneur</b> : la force, pour défendre et cogner ;</li><li><b>Coureur</b> : la vitesse, pour marquer ;</li><li><b>Passeur</b> : l'adresse, pour attaquer et passer ;</li><li><b>Pilier</b> : la force. Facultatif, mais il garde le ballon, protège tous ses coéquipiers, les fatigue moins et ouvre la route à vos coureurs.</li>"+(TROISQ_EN_PAUSE?"":"<li><b>Trois-quarts</b> : toutes ses notes comptent autant. Bouche-trou de luxe : il joue le poste qui manque, presque aussi bien qu'un spécialiste, mais ne compte pour aucune combinaison de postes des signatures.</li>")+"</ul>Touchez le portrait pour la carte complète, et une pastille pour son explication."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste .rj-puces',n:2,titre:'Les petites pastilles',texte:"Sous chaque nom, ce qui rend le gaillard unique : son <b>âge</b>, son <b>caractère</b>, le <b>talent de son peuple</b> (🗡 l'assassinat des elfes noirs, 💣 les pétards des gobelins…), un <b>pouvoir de légende</b> en doré, ses <b>cartons</b>, ou combien de matchs il passera à l'infirmerie. Touchez une pastille, elle s'explique."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','entr'],cible:'.e-liste',titre:'La forme, le piège n° 1',texte:"Le piège n° 1 : la forme <b>multiplie tout</b> (à 40, un joueur perd 12 % et casse plus vite). Chaque semaine : <b>repos</b> ou une <b>note à travailler</b>. Le mode « Conseillé » alterne pour vous.",
   at:{cible:'.ateliers, .e-liste',titre:'Les ateliers',texte:"Entre deux matchs, on s'entraîne. "+(typeof ENTR_LIGNES!=='undefined'&&ENTR_LIGNES?"Chaque joueur a sa ligne : sa forme, ses quatre notes et ce qu'il devrait gagner. Touchez ou glissez son portrait pour l'envoyer à <b>la salle</b> (force), à <b>la piste</b> (vitesse), aux <b>cibles</b> (adresse) ou à <b>l'atelier</b> (spécialité). ":typeof ATELIERS_CARTES!=='undefined'&&ATELIERS_CARTES?"Chaque joueur a sa carte : glissez-la vers <b>la salle</b> (force), <b>la piste</b> (vitesse), <b>les cibles</b> (adresse) ou <b>l'atelier</b> (spécialité). Sur la carte, ses quatre notes : celle en plein est celle qu'il travaille, et le chiffre du coin dit ce qu'il devrait gagner. ":"Chaque joueur a son jeton : glissez-le vers <b>la salle</b> (force), <b>la piste</b> (vitesse), <b>les cibles</b> (adresse) ou <b>l'atelier</b> (spécialité). Sous son nom : la note qu'il travaille, et ce qu'il devrait gagner. ")+"<b>La taverne</b>, c'est le repos, et le piège n° 1, c'est la forme : elle <b>multiplie tout</b> (à 40, un joueur perd 12 % et casse plus vite). « Barnabus range tout » s'en occupe pour vous."}},
  {ch:'Jouer',vue:'vestiaire',sous:['vestiaire','match'],cible:'.barre-jouer',titre:'Coup d\'envoi !',texte:"Tout est prêt ? Appuyez ici. Huit temps forts, un peu de chance, puis la gazette vous dit <b>ce qui a fait basculer le match</b>."},
  {ch:'Après le match',vue:'vestiaire',sous:['vestiaire','match'],cible:'nav.onglets button[data-v="gazette"]',titre:'L\'Écho du Gourdin',texte:"Le journal du coin. Il raconte chaque journée, avec plus ou moins de bonne foi. Il se <b>feuillette</b> : rubriques en haut, flèches en bas, ou glissez le doigt. La page « L'analyse » dit <b>pourquoi</b> vous avez gagné ou perdu : c'est là qu'on apprend le métier."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','match'],cible:'nav.onglets button[data-v="effectif"]',titre:'Le marché',texte:"Onglet <b>Effectif</b>, puis <b>Recruter</b>. Les pastilles disent si la recrue <b>s'entendra avec la bande</b> (alliance) ou pas (rivalité). Fauché ? Les <b>jeunes du pays</b> ne coûtent rien et poussent vite, comme la mauvaise herbe."},
  {ch:'Coups bas',vue:'vestiaire',sous:['vestiaire','match'],cible:null,n:4,titre:'Les coups bas',texte:"Entre nous… Dans « <b>Ordres aux joueurs</b> », vos cogneurs peuvent <b>viser</b> un adversaire ou <b>protéger</b> un copain. Et depuis la fiche d'un adversaire, on peut <b>mettre sa tête à prix</b> (10 à 30 po) : trois journées durant, tous les cogneurs du championnat lui courent après. Prudence : certaines légendes se vengent.",
   tr:{texte:"Entre nous… Touchez un adversaire sur le terrain pour le noter comme dangereux. Les boutons de la ligne du milieu tracent des flèches : un cogneur peut <b>viser</b> un adversaire ou <b>protéger</b> un copain, et n'importe lequel de vos titulaires peut <b>marquer</b> quelqu'un d'en face. Une seule mission par joueur ! Et depuis la fiche d'un adversaire, on peut <b>mettre sa tête à prix</b> (10 à 30 po) : trois journées durant, tous les cogneurs du championnat lui courent après. Prudence : certaines légendes se vengent."}},
  {ch:'Clé n° 3 : le club',vue:'club',sous:['club','caisse'],cible:'.caisse-g, .caisse',n:3,titre:'La caisse',texte:"Salaires et encadrement se paient <b>à chaque match</b> ; billetterie, télé et sponsor remplissent. Dans le rouge, les huissiers bloquent les achats.<br>Ici, on signe un <b>sponsor</b>. Juste à côté, dans « Encadrement », on embauche un <b>stratège</b>, un <b>préparateur</b> ou un <b>chineur</b>."},
  {ch:'Votre routine',vue:'vestiaire',sous:['vestiaire','match'],cible:null,titre:'Votre semaine, en cinq gestes',texte:"<ol><li><b>Entraînement</b> : reposez les fatigués.</li><li><b>Équipe</b> : six titulaires en forme.</li><li><b>Match</b> : le plan et la consigne, l'œil sur la boule de cristal.</li><li><b>Améliorer</b> : touchez « Vos chances », j'y range les meilleurs réglages.</li><li><b>Jouez</b>, puis lisez la gazette.</li></ol>Toutes les règles sont dans le <b>?</b>. Allez, patron : au boulot, et pas de quartier !"},
];
/* le texte d'une étape, ajusté à la partie (nombre de journées ; en ligue, le marché se fait aux enchères) */
function texteTuto(t){let x=t.texte;const nJ=S&&S.calendrier&&S.calendrier.length;if(nJ)x=x.replace('au bout des 10 journées','au bout des '+nJ+' journées');
  if(S&&S.enLigue&&t.cible&&String(t.cible).includes('marche'))x="Pour recruter, en ligue : des <b>enchères secrètes</b>. Personne ne voit vos mises ; à la clôture, le plus offrant emporte le joueur et paie la deuxième offre + 1 po. Les notes sont estimées par votre <b>chineur</b> : sans lui, elles sont floues. Les pastilles disent si la recrue <b>s'entendra avec la bande</b> (alliance) ou pas (rivalité).";
  return x}
/* 01/01/2027 : la visite sur les écrans « tout dans un écran » : les jetons de l'effectif, les six tuiles du club */
const TUTO_UE={'.compo-liste':{cible:'.ue-eff .jt-jeu'},'.compo-liste .rj':{cible:'.ue-eff .jt-jeu .jt'},'.compo-liste .rj-puces':null,
  '.caisse-g, .caisse':{sous:['club','accueil'],cible:'.ue-club',titre:'Le club',texte:"Salaires et encadrement se paient <b>à chaque match</b> ; billetterie, télé et sponsor remplissent la caisse. Dans le rouge, les huissiers bloquent les achats.<br>Une tuile, un sujet : touchez-la pour l'ouvrir. Un <b>point rouge</b> : il y a quelque chose à décider, un <b>sponsor</b> à signer ou quelqu'un à embaucher."}};
const tutoListe=()=>TUTO_ALL.filter(t=>!t.n||decouv()>=t.n).map(t=>UN_ECRAN&&t.cible in TUTO_UE&&(t.vue==='club'||effJetons())?TUTO_UE[t.cible]&&Object.assign({},t,TUTO_UE[t.cible]):t).filter(Boolean).map(t=>t.tr&&typeof MATCH_TERRAIN!=='undefined'&&MATCH_TERRAIN?Object.assign({},t,t.tr):t.at&&typeof ENTR_ATELIERS!=='undefined'&&ENTR_ATELIERS?Object.assign({},t,t.at):t);
let tuto=-1,feuilleOuverte=false;
function tutoAller(i){
  tuto=i;if(i<0||i>=tutoListe().length){tuto=-1;try{localStorage.setItem('woodbowl-tuto','vu')}catch(e){}tutoFen(null);rendre();return}
  const t=tutoListe()[i];vue=t.vue;if(t.sous)sous[t.sous[0]]=t.sous[1];fiche=null;clubVu=null;offre=null;guide=false;tutoFen(t);rendre();
}
/* 25/12 : sur le terrain, le plan vit dans une fenêtre ; la visite l'ouvre pour l'étape qui le montre, et referme tout en partant (rien ne reste ouvert après elle) */
function tutoFen(t){if(typeof MATCH_TERRAIN==='undefined'||!MATCH_TERRAIN||typeof mUI==='undefined')return;
  try{tUI.adv=null;mUI.aff=false;if(typeof courrierVu!=='undefined')courrierVu=false;prono=false;if(typeof mcSel!=='undefined')mcSel=null;if(typeof atSel!=='undefined')atSel=null;if(typeof entrProtChoix!=='undefined')entrProtChoix=false}catch(e){}
  const v=t&&t.fen?t.fen:null;if(v||TR_FEN.includes(mUI.etape)){mUI.etape=v;mUI.plan=v==='plan';mUI.adv=false;if(v)mUI.orbV=false}}
/* 23/12 (Juju) : `suivre` = l'écran vient de défiler ; on replace le cadre, la flèche et la bulle sur la cible SANS redéfiler (sinon le cadre restait figé au milieu de l'écran) */
function tutoPlacer(suivre){
  const t=tutoListe()[tuto];if(!t)return;const bx=document.querySelector('.tuto-bulle'),hl=document.querySelector('.tuto-halo'),fl=document.querySelector('.tuto-fleche');if(!bx)return;
  const el=t.cible&&document.querySelector(t.cible);
  if(el){if(!suivre)el.scrollIntoView({block:'center'});let r=el.getBoundingClientRect();
    /* pas assez de place ni au-dessus ni en dessous pour la bulle et la flèche : on remonte la cible en haut de l'écran */
    const besoin=bx.offsetHeight+74;if(!suivre&&r.top<besoin&&innerHeight-r.bottom<besoin){window.scrollBy(0,r.top-70);r=el.getBoundingClientRect()}
    /* cible plus haute que la place disponible : on n'en éclaire que le haut */
    {const maxH=innerHeight-besoin-90;if(r.height>maxH){if(!suivre&&(r.top<70||r.top>innerHeight/2)){window.scrollBy(0,r.top-70);r=el.getBoundingClientRect()}r={left:r.left,width:r.width,top:r.top,height:maxH,bottom:r.top+maxH}}}
    hl.style.transition=bx.style.transition=suivre?'none':'';if(fl)fl.style.transition=suivre?'none':''; /* 25/12 : en suivant un défilement, le cadre colle à sa cible (sa glissade d'un quart de seconde le laissait en retard de quelques pixels) */
    Object.assign(hl.style,{display:'block',left:(r.left-6)+'px',top:(r.top-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'});
    const bas=innerHeight-r.bottom>=r.top;bx.style.top=bas?Math.min(innerHeight-bx.offsetHeight-12,r.bottom+62)+'px':Math.max(12,r.top-bx.offsetHeight-62)+'px';
    /* la flèche : entre la bulle et la cible, elle pointe vers la cible et fait des allers-retours */
    if(fl){const cx=Math.min(innerWidth-30,Math.max(30,r.left+r.width/2));let fy=bas?r.bottom+8:r.top-56;fy=Math.min(innerHeight-60,Math.max(4,fy));
      Object.assign(fl.style,{display:'block',left:(cx-17)+'px',top:fy+'px'});fl.classList.toggle('vers-bas',!bas)}}
  else{hl.style.display='none';if(fl)fl.style.display='none';bx.style.top=Math.max(12,(innerHeight-bx.offsetHeight)/2)+'px'}
}
/* LABO : un renvoi se voit et s'entend : tampon « RENVOYÉ », la carte s'envole, la porte claque */
const ADIEUX=['Il a emporté le ballon fétiche.','Il claque la porte du vestiaire.','Les supporters lui lancent des choux.','Il promet de se venger.','Il part sans payer sa tournée.','Personne ne le retient.','Il laisse un vieux casque et des dettes.'];
function animDepart(p,gain){try{const d=document.createElement('div');d.className='depart-voile';
  d.innerHTML='<div class="depart-carte"><img alt="" src="'+img(p.race,p.tete)+'"><b>'+esc(p.nom)+'</b><small>'+esc(p.poste)+'</small><span class="depart-tampon">Renvoyé</span></div><p class="depart-mot">'+esc(ADIEUX[Math.floor(Math.random()*ADIEUX.length)].replace(/^Il /,p.sexe==='f'?'Elle ':'Il '))+(gain?' <b>+'+gain+' po</b>':'')+'</p>';
  document.body.appendChild(d);Son.jouer('carte');setTimeout(()=>Son.jouer('porte'),520);if(gain)setTimeout(()=>Son.jouer('piece'),900);
  const fin=()=>{d.classList.add('fin');setTimeout(()=>d.remove(),400)};d.addEventListener('click',fin);setTimeout(fin,2300)}catch(e){}}
function vueTuto(){const t=tutoListe()[tuto];
  return'<button class="tuto-passer" data-act="tuto" data-v="fin">Passer le tutoriel ✕</button><div class="tuto-voile"></div><div class="tuto-halo"></div><div class="tuto-fleche" aria-hidden="true"><svg viewBox="0 0 40 56" width="34" height="48"><path d="M20 2 L38 24 L27 24 L27 54 L13 54 L13 24 L2 24 Z" fill="#ffd84a" stroke="#1c120a" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 9 L31 22" stroke="#fff6c8" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></svg></div><div class="tuto-bulle" role="dialog" aria-label="Tutoriel"><div class="tuto-qui'+(tuto===0?' grand':'')+'"><img src="img/guide_barnabus'+(tuto===0?'_grand':'')+'.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>intendant du club, ancien pilier</small></div></div><div class="tuto-etape"><span>'+esc(t.ch)+'</span><span>'+(tuto+1)+' / '+tutoListe().length+'</span></div><div class="tuto-prog"><i style="width:'+Math.round((tuto+1)/tutoListe().length*100)+'%"></i></div><h3>'+esc(t.titre)+'</h3><div class="tuto-texte">'+texteTuto(t)+'</div>'
    +'<div class="tuto-btns"><button class="discret" data-act="tuto" data-v="fin">Passer</button>'+(tuto>0?'<button class="discret" data-act="tuto" data-v="prec">Précédent</button>':'')+'<button class="discret or" data-act="tuto" data-v="suiv">'+(tuto===tutoListe().length-1?'C\'est parti !':'Suivant')+'</button></div></div>';
}

const ONGLETS=[['vestiaire','Vestiaire'],['gazette','Gazette'],['ligue','Ligue'],['legendes','Légendes'],['marche','Marché'],['club','Club']];
/* LABO : si un écran plante, on l'affiche au lieu de rester bloqué en silence */
function signalerPanne(e,ou){try{const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;right:8px;bottom:70px;z-index:9999;background:#7a1f1f;color:#fff;padding:10px 12px;border-radius:8px;font:14px sans-serif';d.textContent='Oups, un bug ('+ou+') : '+(e&&e.message||e)+'. Fais une capture et envoie-la à Juju.';document.body.appendChild(d);setTimeout(()=>d.remove(),12000)}catch(_){}}
/* 17/12 (Juju) : les volets ouverts ou fermés à la main restent dans cet état quand l'écran se redessine (actualisation de la ligue toutes les 20 s, action…) */
/* 21/12 (Juju : « quand on clique sur un volet, il se referme derrière ») — l'état de l'écran survit à chaque rendre() :
   - VOLETS : chaque <details> ouvert ou fermé à la main garde son état, par clé (écran ou fenêtre + titre du volet + rang parmi les volets de même titre :
     avant, deux volets de même titre, comme les « Ce qu'elle fait » de l'album, s'ouvraient ensemble) ;
   - le défilement de la page et des fenêtres (fiche, guide, courrier…) est remis où il était (avant : il sautait en haut, ou remontait parce que
     la page raccourcissait le temps de rouvrir les volets) ; un défilement voulu par le code (window.scrollTo, scrollIntoView) passe toujours ;
   - SAISIES : un texte tapé mais pas encore validé (nom, lettre, code…) survit, et le champ garde le curseur ;
   - un rendu qui tombe PENDANT un appui (rafraîchissement de la ligue, direct, minuterie) attend que le doigt se lève : sinon le bouton
     touché était remplacé sous le doigt et le toucher était « mangé ». */
const VOLETS=new Map();
const ctxVolet=d=>{const r=d.closest('#app>*');if(!r)return'?';if(r.classList.contains('vue'))return S?'v:'+vue+':'+(sous[vue]||''):'m:'+(window.LG?LG.ecran+':'+LG.onglet:ecran);return'o:'+String(r.className).split(' ').slice(0,2).join('.')};
const baseVolet=d=>{const s=d.querySelector(':scope>summary');if(!s)return null;if(d.dataset&&d.dataset.et)return ctxVolet(d)+'|inter-et|'+d.dataset.et; /* 22/12 (Juju) : une étape de l'intersaison garde sa clé quand elle n'est plus « à faire » (avant, le volet de la draft des espoirs se refermait au premier vœu) */const t=(s.querySelector('b,.t,.nv-titre,span')||s).textContent.replace(/[0-9]+/g,'').replace(/\s+/g,' ').trim().slice(0,40);return ctxVolet(d)+'|'+(d.className||'')+'|'+t};
function clesVolets(){const n={},M=new Map();document.querySelectorAll('#app details').forEach(d=>{const b=baseVolet(d);if(!b)return;n[b]=(n[b]||0)+1;M.set(d,b+'#'+n[b])});return M}
document.addEventListener('click',e=>{const sm=e.target&&e.target.closest&&e.target.closest('summary');if(sm&&sm.parentElement&&sm.parentElement.tagName==='DETAILS')sm.parentElement._user=1},true);
/* 29/12 : le navigateur annonce l'ouverture d'un volet un instant APRÈS le toucher ; un rafraîchissement tombé entre les deux le remettait comme avant. On note le choix dès le toucher. */
{let vise=null;document.addEventListener('click',e=>{vise=null;const t=e.target,sm=t&&t.closest&&t.closest('summary'),d=sm&&sm.parentElement;if(!d||d.tagName!=='DETAILS'||t.closest('button,a,input,select,textarea,label'))return;const k=clesVolets().get(d);if(k)vise={k,o:!d.open}},true);
window.addEventListener('click',e=>{const x=vise;vise=null;if(x&&!e.defaultPrevented)VOLETS.set(x.k,x.o)})}
/* 22/12 (Juju) : un geste DANS une étape ouverte de l'intersaison la garde ouverte (même ouverte d'office, sans toucher son titre) */
document.addEventListener('click',e=>{const d=e.target&&e.target.closest&&e.target.closest('details.inter-et[open]');if(!d||e.target.closest('summary'))return;const k=clesVolets().get(d);if(k)VOLETS.set(k,true)},true);
document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS'||!d._user)return;d._user=0;const k=clesVolets().get(d);if(k)VOLETS.set(k,d.open)},true);
const DEFIL={voulu:0};try{const sT=window.scrollTo.bind(window),sI=Element.prototype.scrollIntoView;window.scrollTo=function(){DEFIL.voulu++;return sT.apply(null,arguments)};Element.prototype.scrollIntoView=function(){DEFIL.voulu++;return sI.apply(this,arguments)}}catch(e){}
const SAISIES=new Map();const cleSaisie=e=>e.id?'#'+e.id:e.dataset&&(e.dataset.mise||e.dataset.champ||e.dataset.cs||e.dataset.hap||e.dataset.sup||e.dataset.ech)?['mise','champ','cs','hap','sup','ech'].map(k=>e.dataset[k]!==undefined?k+'='+e.dataset[k]:'').join(','):null;
const estSaisie=e=>e&&(e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&/^(text|number|search|)$/.test(e.type||'')))&&!e.readOnly;
document.addEventListener('input',e=>{const t=e.target;if(!estSaisie(t)||!t.closest('#app'))return;const k=cleSaisie(t);if(k)SAISIES.set(k,{v:t.value,base:t.defaultValue})},true);
/* un bouton d'action vide les saisies de son bloc (la lettre envoyée, le nom validé ne reviennent pas) */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-act],[data-l]');if(!b||!SAISIES.size)return;const z=b.closest('details,section,.fiche,.panneau,.lg-carte')||b.parentElement;if(!z)return;z.querySelectorAll('input,textarea').forEach(i=>{const k=cleSaisie(i);if(k)SAISIES.delete(k)})},true);
/* 29/12 (Juju : « des icônes se désélectionnent quand on les sélectionne ») : sur un téléphone, le « clic » arrive un court instant APRÈS que le doigt s'est levé.
   Un écran redessiné entre les deux remplaçait le bouton : le toucher tombait dans le vide. On attend donc le clic (ou 120 ms s'il n'y en a pas) ; après un vrai glissement, il n'y en a jamais. */
const POINTE={bas:0,attente:false,x:0,y:0,t:null};
document.addEventListener('pointerdown',e=>{if(e.isPrimary!==false){clearTimeout(POINTE.t);POINTE.bas=Date.now();POINTE.x=e.clientX;POINTE.y=e.clientY}},true);
{const libre=()=>{clearTimeout(POINTE.t);POINTE.bas=0;if(POINTE.attente){POINTE.attente=false;setTimeout(()=>{if(!POINTE.bas)rendre()},0)}};
document.addEventListener('pointerup',e=>{if(e.isPrimary===false)return;clearTimeout(POINTE.t);if(e.pointerType==='mouse'||Math.hypot(e.clientX-POINTE.x,e.clientY-POINTE.y)>=16)libre();else if(POINTE.bas){POINTE.bas=Date.now();POINTE.t=setTimeout(libre,120)}},true);
document.addEventListener('pointercancel',libre,true);
document.addEventListener('click',libre,true)}
function rendre(){
  if(POINTE.bas&&Date.now()-POINTE.bas<1500){POINTE.attente=true;return} /* le doigt est posé : on redessine dès qu'il se lève */
  POINTE.attente=false;
  const app=document.getElementById('app'),y0=window.scrollY,ecr=S?vue+':'+(sous[vue]||''):'m',defils=[];
  try{if(app){const k=[...app.children],i=k.findIndex(e=>e.tagName==='NAV');(i>=0?k.slice(i+1):[]).forEach(r=>{[r,...r.querySelectorAll('*')].forEach(e=>{if(e.scrollTop>0&&!e.classList.contains('direct-fil'))defils.push([String(e.className),e.scrollTop])})})}}catch(e){}
  const ae=document.activeElement,foc=estSaisie(ae)&&ae.closest('#app')?{k:cleSaisie(ae),a:ae.selectionStart,b:ae.selectionEnd}:null;
  const v0=DEFIL.voulu;
  try{rendre0()}catch(e){console.error(e);signalerPanne(e,'affichage')}
  try{emoIcones($app)}catch(e){} /* 28/12 : les icônes dessinées remplacent les émojis AVANT de rouvrir les volets (leur clé est leur texte) */
  try{if(VOLETS.size){clesVolets().forEach((k,d)=>{if(VOLETS.has(k)&&d.open!==VOLETS.get(k))d.open=VOLETS.get(k)})}}catch(e){}
  try{if(SAISIES.size)document.querySelectorAll('#app input,#app textarea').forEach(i=>{const k=cleSaisie(i),m=k&&SAISIES.get(k);if(!m)return;if(i.defaultValue!==m.base){SAISIES.delete(k);return}if(i.value!==m.v)i.value=m.v})}catch(e){}
  try{if(foc&&foc.k){const n=[...document.querySelectorAll('#app input,#app textarea')].find(i=>cleSaisie(i)===foc.k);if(n&&document.activeElement!==n){n.focus({preventScroll:true});try{n.setSelectionRange(foc.a,foc.b)}catch(e){}}}}catch(e){}
  try{const vu={};defils.forEach(([c,y])=>{vu[c]=(vu[c]||0);const L=[...document.querySelectorAll('#app *')].filter(e=>String(e.className)===c);const e=L[vu[c]++];if(e&&!e.scrollTop)e.scrollTop=y})}catch(e){}
  if(DEFIL.voulu===v0&&Math.abs(window.scrollY-y0)>1&&(S?vue+':'+(sous[vue]||''):'m')===ecr){DEFIL.voulu--;window.scrollTo(0,y0)}
}
/* LABO : les chiffres qui roulent. Quand la caisse change, le nombre défile de l'ancienne valeur à la nouvelle (vert si ça monte, rouge si ça baisse). */
const rouleVals={};let rouleAnims={};
function rouler(){document.querySelectorAll('[data-roule]').forEach(el=>{const k=el.dataset.roule,v=+el.dataset.v,a=rouleVals[k];rouleVals[k]=v;
  if(a===undefined||a===v||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const suf=el.textContent.replace(/^-?[\d\s]+/,''),t0=performance.now(),D=Math.min(900,350+Math.abs(v-a)*8);el.classList.add(v>a?'roule-up':'roule-down');Son.jouer('piece');
  cancelAnimationFrame(rouleAnims[k]);const f=t=>{const x=Math.min(1,(t-t0)/D),e=1-Math.pow(1-x,3),n=Math.round(a+(v-a)*e);const cur=document.querySelector('[data-roule="'+k+'"]');if(cur)cur.textContent=n+suf;
    if(x<1)rouleAnims[k]=requestAnimationFrame(f);else if(cur)cur.classList.remove('roule-up','roule-down')};rouleAnims[k]=requestAnimationFrame(f)})}
/* LABO : un tampon (Blessé, Suspendu) claque sur la carte la première fois qu'on le voit, puis reste sage */
const tamponsVus=new Set();let tamponsPrets=false;
function tamponNeuf(p,t){const k=p.id+':'+t;if(tamponsVus.has(k))return false;tamponsVus.add(k);return tamponsPrets}
/* LABO (15/12) : un mot par idée. « plan » pour les plans (signature pour les plans spéciaux), « bonus d'équipe » pour les états,
   « Ambiance » pour la famille de bonus qui s'appelait « Vestiaire » (comme l'onglet), « Parfaite » pour le dernier niveau de maîtrise. */
const LEX_ESSAI=[[/carnet des schémas/g,'album des signatures'],[/carnet de schémas/g,'album des signatures'],[/un schéma secret/g,'une signature secrète'],[/schémas secrets/g,'signatures secrètes'],
  [/une formation inconnue/g,'un plan inconnu'],[/Une formation inconnue/g,'Un plan inconnu'],[/Les formations/g,'Les plans'],
  [/Aucun état d'équipe actif/g,'Aucun bonus d\'équipe'],[/états d'équipe/g,'bonus d\'équipe'],[/état d'équipe/g,'bonus d\'équipe']];
function lexEssai(h){LEX_ESSAI.forEach(([r,t])=>{h=h.replace(r,t)});return h}
/* 19/12 (navigation en 5 onglets, d'après l'audit labo10/ergonomie.md) : Match · Effectif · Gazette · Ligue · Club.
   Les écrans internes ne changent pas de nom (vue « vestiaire » + sous-onglet, vue « marche ») : chaque onglet regroupe des écrans existants,
   donc tous les anciens boutons (« Équipe », « Au marché »…) mènent toujours au bon endroit et allument le bon onglet.
   Match = vestiaire:match (ou la fin de saison) ; Effectif = vestiaire:equipe, vestiaire:entr et le marché (enchères en ligue). */
const ONGLETS5=[['match','Match'],['effectif','Effectif'],['gazette','Gazette'],['ligue','Ligue'],['club','Club']];
let dernEff='equipe';
const estEffectif=()=>vue==='marche'||(vue==='vestiaire'&&(sous.vestiaire==='equipe'||sous.vestiaire==='entr'));
function ongletActif(){if(vue==='vestiaire')return estEffectif()?'effectif':'match';if(vue==='marche')return'effectif';if(vue==='legendes')return'ligue';return vue}
function mercatoAlerte(){try{if(S.enLigue&&window.LigueSolo&&LigueSolo.mercatoOuvert)return LigueSolo.mercatoOuvert();return ouvertL('marche')&&nouveauL('marche')}catch(e){return false}}
function navOnglets(){const a=ongletActif(),m=mercatoAlerte();
  return'<nav class="onglets cinq nav5" aria-label="Onglets"><div>'+ONGLETS5.map(([k,l])=>{const d=k==='match'?' data-v="vestiaire" data-s="match"':' data-v="'+k+'"';
    return'<button data-act="vue"'+d+' data-o="'+k+'" class="o-'+k+(k==='effectif'&&m?' nouveau':'')+'"'+(a===k?' aria-current="page"':'')+'><span class="o-ico">'+svg(k)+(k==='effectif'&&m?'<i class="o-pt" aria-label="'+(S.enLigue?'mercato ouvert':'nouveau')+'"></i>':'')+'</span>'+l+'</button>'}).join('')+'</div></nav>'}
/* les sous-onglets de l'Effectif : Joueurs · Entraînement · Recruter (marché, enchères, chineur, échanges) */
function barreEffectif(){const inter=S.phase==='inter',m=mercatoAlerte();
  const it=[['equipe','👥 Joueurs'],!inter&&ouvertL('entr')?['entr','🏋️ Entraînement',nouveauL('entr')?'★':'']:null,ouvertL('marche')?['marche','🛒 Recruter',m?'!':'']:null].filter(Boolean);
  const cur=vue==='marche'?'marche':sous.vestiaire;
  return'<div class="sous sous-eff" role="tablist">'+it.map(([k,l,b])=>'<button role="tab" '+(k==='marche'?'data-act="vue" data-v="marche"':'data-act="sous" data-v="vestiaire:'+k+'"')+' aria-selected="'+(cur===k)+'">'+l+(b?'<i>'+b+'</i>':'')+'</button>').join('')+'</div>'}
function rendre0(){cacherBulle();try{poserTheme()}catch(e){} /* 24/12 : l'apparence suit la ligue (imposée par le commissaire) ou le choix de chacun */
  if(!S){$app.innerHTML=({titre:vueTitre,solo:vueSolo,nouvelle:vueAccueil,multi:vueMulti,reglages:vueReglages}[ecran]||vueTitre)()+(message?vueMessage():'')+(confirmation?vueConfirm():'');return}
  /* en ligue entre amis (S.enLigue), on garde tous les écrans du solo ; ligue-ui.js remplace le marché par les enchères et ajoute un bandeau */
  /* 21/12 (Juju) : pendant le match en direct, RIEN derrière : ni la une de la gazette (la star du match), ni le score, ni le classement, ni la caisse,
     ni médaille, deuil, brève ou courrier qui trahirait l'issue. Fond neutre, puis la gazette se découvre à la fin du direct. */
  if(direct){$app.innerHTML=lexEssai('<div class="direct-fond" aria-hidden="true"></div>'+vueDirect()+(message?vueMessage():'')+(confirmation?vueConfirm():''));tombe=false;return}
  const EL=!!S.enLigue&&!!window.LigueSolo;
  if((vue==='legendes')){vue='ligue';sous.ligue='legendes'}
  ecranAide(); /* compte les visites d'écran : une aide vue ne revient pas quand on revient */
  let v={vestiaire:vueVestiaire,gazette:vueGazette,ligue:vueLigue,legendes:vueLegendes,marche:EL?LigueSolo.marche:vueMarche,club:vueClub}[vue]();
  if(EL)v=LigueSolo.habiller(v);
  const cleV=vue+':'+(sous[vue]||'');const neuf=cleV!==derniereVue;derniereVue=cleV;
  if(vue==='marche'){dernEff='marche';v=barreEffectif()+v}
  if(EL)v=LigueSolo.bandeau()+v; /* 28/12 : toujours tout en haut */
  $app.innerHTML=lexEssai(entete()+'<div class="vue'+(neuf?' entre':'')+'">'+v+'</div>'+navOnglets()+(typeof vueTerrainFen==='function'?vueTerrainFen():'')
    +(offre?vueOffre():fiche!==null?vueFiche():clubVu!==null?vueClubAdv():tiroir?vueTiroir():pretVu?vuePret():'')+(legVue?vueFicheLegende():'')+(prono?vuePronostic():'')+(guide?vueGuide():'')+(carnetVu?vueCarnet():'')+(courrierVu&&fiche===null&&!guide&&!offre&&clubVu===null&&!tiroir&&!pretVu&&!legVue&&!prono?vueCourrier():'')+(albumVu?vueAlbum():'')+(direct?vueDirect():ceremonie&&vue==='gazette'?vueCeremonie():(retourEnAttente()?vueRetour():''))+(!direct&&!ceremonie&&!retourEnAttente()&&medNouv.length?vueMedaille():'')+vueGuide1()+vueIntro()+vueCadeau()+vueAlmanach()+vueUeFen()+(dangerVu!==null?vueDanger():'')+(stageVu!==null?vueStageBulle():'')+(medVu!==null?vueMedailles():'')+(message?vueMessage():'')+(confirmation?vueConfirm():'')+(tuto>=0?vueTuto():'')+(deuil?vueDeuil():''));
  tombe=false;rouler();tamponsPrets=true;if(vue==='vestiaire')apresDessinMatch();
  if(vue==='gazette')try{lierNomsGazette();if(gzJournal())gzPoser()}catch(e){}
  try{ueAjuster()}catch(e){}
  if(tuto>=0)requestAnimationFrame(tutoPlacer);
  if(S&&document.querySelector('.guide1'))requestAnimationFrame(guidePlacer);
  if(S&&S.intro!=null)introTaper();
  const sel=document.querySelector('.sommaire [aria-selected="true"]');if(sel){const so=sel.parentNode;so.scrollLeft=sel.offsetLeft-so.clientWidth/2+sel.offsetWidth/2}
}
const AMB={vestiaire:'vestiaire',marche:'club',gazette:'gazette',ligue:'club',legendes:'gazette',club:'club'};

/* ---------- Actions ---------- */
function preparerOpts(){}
function nomEcran(){if(fiche!==null)return'Fiche d\'un joueur';if(prono)return'Mes chances';if(guide)return'Guide';if(clubVu!==null)return'Fiche d\'un club adverse';return({vestiaire:'Vestiaire',gazette:'Gazette',ligue:'Classement',legendes:'Légendes',marche:'Marché',club:'Club'})[vue]||vue}
function demander(titre,texte,ok,fn,non){confirmation={titre,texte,ok,fn,non};Son.jouer('carte')}
function informer(titre,texte,son){message={titre,texte};Son.jouer(son||'carte')}
function deplacer(T,id,sens){const banc=onzeDe(T).reste;const i=banc.findIndex(p=>p.id===id),j=i+sens;if(i<0||j<0||j>=banc.length)return;const a=T.joueurs.indexOf(banc[i]),b=T.joueurs.indexOf(banc[j]);[T.joueurs[a],T.joueurs[b]]=[T.joueurs[b],T.joueurs[a]]}
function lancerJournee(){
  coachDefaut();coachFait='';
  Son.jouer('tambour');setTimeout(()=>Son.jouer('sifflet'),700);
  annulCompo=null;flashJ=[];selJ=null;
  const carnetAvant=((moiT().strat||{}).carnet||[]).slice(),avMatch=instantane();
  if(S.saison===1&&!(S.jour||0))try{localStorage.setItem('wb-mission','ok')}catch(e){}
  completerEquipe(moiT()); /* LABO 10/10 (t2) : les remplaçants que le moteur aurait fait entrer deviennent titulaires (annoncé avant, dans le carnet et sous « Jouer ») */
  entAvant=avMatch&&avMatch.ent;const g=jouerJournee(S);try{trancherDefiH(S.gazettes[S.gazettes.length-1])}catch(e){}try{noterRevoir()}catch(e){}vue='gazette';numero=-1;pageG=0;tombe=true;
  if(S.guide){guideAJour();if(S.guide.e<GUIDE_FIN){S.guide.e=GUIDE_FIN;delete S.guide.pl;const gz=S.gazettes[S.gazettes.length-1];if(gz&&gz.pourquoi)pageG=1}}window.scrollTo(0,0);Son.ambiance('gazette');
  decouvertes=((moiT().strat||{}).carnet||[]).filter(k=>!carnetAvant.includes(k));apresMatch(avMatch);try{declicsNotions()}catch(e){}
  {const gz=S.gazettes[S.gazettes.length-1];if(gz&&gz.final){const E=etapesCeremonie(gz.final);if(E.length)ceremonie={E,i:0,s:gz.saison||S.saison}}}
  verifierMedailles();
  const apres=()=>{if(decouvertes.length)setTimeout(()=>{Son.jouer('fanfare');rendre()},900);if((S.deuils||[]).some(d=>!d.vu))setTimeout(()=>{deuilSuivant();rendre()},600);
    clearTimeout(finJournee);finJournee=setTimeout(()=>{Son.jouer('journal');setTimeout(()=>Son.jouer(g&&g.victoire>0?'fanfare':g&&g.victoire<0?'triste':'foule'),350)},300)};
  if(!lancerDirect(S.gazettes[S.gazettes.length-1],apres)){setTimeout(()=>Son.jouer('foule'),1200);setTimeout(apres,2000)}
}
/* LABO : le match en direct — le récit défile minute par minute avant la gazette (désactivable dans les réglages) */
let derniereVue='',direct=null,decouvertes=[],ceremonie=null;
/* ---------- LABO : l'après-match ----------
   Les progrès qui passaient inaperçus deviennent de petites fêtes, une fois le match et la cérémonie passés :
   « Niveau supérieur ! » quand un plan de jeu gagne un palier de maîtrise, puis le bilan de la semaine d'entraînement
   (notes gagnées, dizaine de note de poste franchie, plafond atteint, paliers de carrière : 10, 25, 50, 100… matchs, premier but, 10, 25, 50, 100 buts). */
let suite=[],suiteJouee=null;
const PALIERS_M=[10,25,50,100,150,200,300],PALIERS_B=[1,10,25,50,100,150];
const nomPalierM=n=>n+'e match',nomPalierB=n=>n===1?'premier but':n+'e but';
function instantane(){try{const T=moiT();if(!T)return null;const N={},X={};Object.keys(TACTIQUES).forEach(k=>{N[k]=palierDe(T,k);X[k]=((T.strat||{}).xp||{})[k]||0});
  return{ent:{or:T.or,rang:rangDe(S,0),coupe:!!jcS(),jour:S.jour||0,po:!!(S.po&&S.jour>=S.po.debut),phase:S.phase},N,X,J:T.joueurs.filter(p=>!p.temp&&!p.mort).map(p=>({id:p.id,f:p.f,v:p.v,t:p.t,sp:p.sp||0,np:notePoste(p),m:p.matchs||0,b:p.buts||0}))}}catch(e){return null}}
function apresMatch(av){try{if(!av)return;const T=moiT();if(!T)return;
  Object.keys(av.N).forEach(k=>{const n=palierDe(T,k);if(n>av.N[k]&&connaitTac(T,k))suite.push({t:'niveau',k,n})});
  if(av.X)Object.keys(av.X).forEach(k=>{const x=((T.strat||{}).xp||{})[k]||0;if(x>av.X[k]&&palierDe(T,k)===av.N[k]&&connaitTac(T,k)&&palierDe(T,k)<3&&k!=='equilibre')suite.push({t:'xp',k,a:av.X[k]})}); /* LABO (15/12) : la barre d'expérience qui avance */
  const L=[];av.J.forEach(a=>{const p=T.joueurs.find(x=>x.id===a.id);if(!p||p.mort)return;const d={};['f','v','t','sp'].forEach(k=>{const x=(k==='sp'?(p.sp||0):p[k])-a[k];if(x>0)d[k]=x});
    const pal=PALIERS_M.filter(n=>a.m<n&&(p.matchs||0)>=n).map(nomPalierM).concat(PALIERS_B.filter(n=>a.b<n&&(p.buts||0)>=n).map(nomPalierB));
    const np=notePoste(p),diz=np>=50&&Math.floor(np/10)>Math.floor(a.np/10)?Math.floor(np/10)*10:0,max=p.gain&&p.gain.max&&ENTR[p.gain.max.de]?ENTR[p.gain.max.de].nom.toLowerCase():null;
    if(Object.keys(d).length||pal.length||diz||max)L.push({id:p.id,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,d,np,np0:a.np,pal,diz,max})});
  L.sort((a,b)=>(b.pal.length+(b.diz?1:0))-(a.pal.length+(a.diz?1:0))||Object.values(b.d).reduce((x,y)=>x+y,0)-Object.values(a.d).reduce((x,y)=>x+y,0));
  if(!L.length)return;
  const v=suite.find(x=>x.t==='bilan');if(v){(v.tous||v.L).forEach(o=>{const b=L.find(x=>x.id===o.id);if(!b){L.push(o);return}
    Object.keys(o.d).forEach(k=>{b.d[k]=(b.d[k]||0)+o.d[k]});b.pal=o.pal.concat(b.pal);b.np0=o.np0;b.diz=b.diz||o.diz;b.max=b.max||o.max});suite.splice(suite.indexOf(v),1)}
  L.sort((a,b)=>(b.pal.length+(b.diz?1:0))-(a.pal.length+(a.diz?1:0))||Object.values(b.d).reduce((x,y)=>x+y,0)-Object.values(a.d).reduce((x,y)=>x+y,0));
  suite.push({t:'bilan',L:L.slice(0,8),tous:L,n:L.length})}catch(e){console.error(e)}}
/* LABO 10/10 (t4) : UN seul retour au vestiaire après le match. Ce qui est nouveau (signature découverte, palier de plan,
   barre d'expérience, progrès de la semaine, médailles) tient dans une seule fenêtre, avec un seul bouton. Le plus beau moment
   (découverte, sinon palier) garde sa mise en scène en tête ; le reste suit, en petit, dans la même fenêtre. */
let retourJoue=null;
function retourEnAttente(){return vue==='gazette'&&!direct&&!ceremonie&&!deuil&&(decouvertes.length>0||suite.length>0)}
function fermerRetour(){decouvertes=[];suite=[];medNouv=[];clearTimeout(medT);medT=null}
function vueSuite(){return vueRetour()}
function vueDecouverte(){return vueRetour()}
function vueRetour(){
  decouvertes=decouvertes.filter(k=>SCHEMAS[k]||ETATS_SECRETS[k]);
  const T=moiT(),dk=decouvertes[0],main=dk?{t:'decouv',k:dk}:(suite.find(x=>x.t==='niveau')||suite.find(x=>x.t==='bilan')||suite[0]);
  if(!main){suite=[];return''}
  const cle=main.t+':'+(main.k||'')+':'+(main.n||''),fixe=retourJoue===cle;
  if(!fixe){retourJoue=cle;setTimeout(()=>Son.jouer(main.t==='decouv'?'carte':main.t==='niveau'?'fanfare':'piece'),main.t==='decouv'?1150:main.t==='niveau'?500:200)}
  /* le reste, en petit */
  const autres=decouvertes.filter(k=>k!==dk),niv=suite.filter(x=>x.t==='niveau'&&x!==main),xp=suite.filter(x=>x.t==='xp'&&x!==main),bil=suite.find(x=>x.t==='bilan'&&x!==main);
  const meds=medNouv.map(k=>MEDAILLES.find(m=>m[0]===k)).filter(Boolean);
  let r='';
  if(autres.length||niv.length||meds.length)r+='<div class="rp-liste">'
    +autres.map(k=>{const sc=SCHEMAS[k],e=ETATS_SECRETS[k];return'<div class="rp-l">'+(sc?embleme(k,30):'<span class="rp-ico">✦</span>')+'<span><small>'+(sc?'Nouvelle signature':'État secret')+'</small><b>'+esc((sc||e).nom)+'</b><i>'+esc((sc||e).cond||'')+'</i></span></div>'}).join('')
    +niv.map(x=>'<div class="rp-l">'+(SCHEMAS[x.k]?embleme(x.k,30):'<span class="rp-ico">▲</span>')+'<span><small>Nouveau palier</small><b>'+esc(TACTIQUES[x.k].nom)+' : '+MAIT_NOMS[x.n]+'</b></span></div>').join('')
    +meds.map(m=>'<div class="rp-l med"><span class="rp-ico">🏅</span><span><small>Médaille de manager</small><b>'+esc(m[1])+'</b><i>'+esc(m[2])+'</i></span></div>').join('')+'</div>';
  if(xp.length&&main.t!=='xp'||xp.length>1)r+=xp.filter(x=>x!==main).map(x=>'<div class="rp-xp"><small>Votre plan progresse</small><b>'+(SCHEMAS[x.k]?embleme(x.k,22)+' ':'')+esc(TACTIQUES[x.k].nom)+'</b>'+barreXP(T,x.k,{a:x.a})+'</div>').join('');
  if(bil)r+='<h3 class="rp-h">Ils ont progressé</h3>'+listeBilan(bil);
  const bout='<div class="actions"><button class="gros" data-act="suiteOk">Lire la gazette ›</button></div>';
  const voile=(c,st)=>'<div class="voile haut suite-voile'+(fixe?' fixe':'')+(c==='decouv'?' decouv-voile':'')+'"'+(st?' style="'+st+'"':'')+'>';
  if(main.t==='decouv'){const k=dk,sc=SCHEMAS[k],e=ETATS_SECRETS[k];
    const nom=esc((sc||e).nom),lettres=[...(sc||e).nom].map((c,i)=>'<span style="--i:'+i+'">'+(c===' '?'&nbsp;':esc(c))+'</span>').join('');
    const etincelles=Array.from({length:14},(_,i)=>'<i style="--a:'+(i*360/14+(i%3)*9)+'deg;--d:'+(90+(i*37)%70)+'px;--t:'+(.55+(i%4)*.12)+'s"></i>').join('');
    return voile('decouv','--sc:'+(sc?sc.couleur:'#e9b949'))+'<div class="fiche decouverte retour" role="dialog" aria-label="Découverte : '+nom+'">'
      +'<div class="decouv-scene"><div class="decouv-rayons"></div><div class="decouv-etinc">'+etincelles+'</div>'
      +'<div class="decouv-embl">'+(sc?embleme(k,96):'<span class="decouv-q">✦</span>')+'</div>'
      +'<div class="carte-flip"><div class="cf-dos">?</div><div class="cf-face'+(sc?' sig':'')+'" style="'+(sc?'--sc:'+sc.couleur:'')+'">'+(sc?embleme(k,52):'')+'<span class="cf-type">'+(sc?'Nouvelle signature':'État secret')+'</span><b class="cf-nom" aria-label="'+nom+'">'+lettres+'</b><i>'+esc((sc||e).cond)+'</i><p>'+esc(sc?sc.paliers[0]:e.effet+'.')+'</p></div></div></div>'
      +'<p class="note decouv-pied" style="text-align:center">'+(sc?'Elle entre dans l\'album. Rejouez-la pour la maîtriser : elle gagne un pouvoir à « Maîtrisée » et à « Signature ».':'Il jouera tout seul, chaque fois que la situation se présentera.')+'</p>'
      +(r?'<div class="decouv-pied rp">'+r+'</div>':'')+bout.replace('class="actions"','class="actions decouv-pied"')+'</div></div>'}
  if(main.t==='niveau'){const x=main,sc=SCHEMAS[x.k],t=TACTIQUES[x.k],coul=sc?sc.couleur:coulHex(x.k);
    const pouv=PALIER_OUVRE[x.n]+(x.n>=3&&SIGNATURE[x.k]&&!sc?' Pouvoir de signature : '+SIGNATURE[x.k]:'');
    return voile('niveau','--sc:'+coul)+'<div class="fiche niveau-sup retour" role="dialog" aria-label="Niveau supérieur">'
      +'<p class="ns-k">Nouveau palier !</p><div class="ns-coeur"><div class="ns-rayons"></div>'+(sc?'<div class="ns-embl">'+embleme(x.k,84)+'</div>':'<div class="ns-rond" style="background:'+coul+'">'+esc(t.nom.charAt(0))+'</div>')+'</div>'
      +'<h2>'+esc(t.nom)+'</h2><div class="ns-barre"><i></i></div><p class="ns-niv"><span>'+MAIT_NOMS[x.n-1]+'</span> → <b>'+MAIT_NOMS[x.n]+'</b></p><p class="ns-pouv">'+esc(pouv)+'</p>'
      +(x.n<3?'<p class="note">Prochain palier, « '+MAIT_NOMS[x.n+1]+' », en continuant de la jouer (plus vite en gagnant).</p>':'<p class="note">Le plus haut palier.</p>')+(r?'<div class="rp">'+r+'</div>':'')+bout+'</div></div>'}
  if(main.t==='xp'){const t=TACTIQUES[main.k];
    return voile('xp')+'<div class="fiche xp-fiche retour" role="dialog" aria-label="Retour au vestiaire"><p class="be-k">Retour au vestiaire</p><h2>'+(SCHEMAS[main.k]?embleme(main.k,34)+' ':'')+esc(t.nom)+'</h2><p class="note" style="margin-top:0">Votre plan progresse.</p>'+barreXP(T,main.k,{a:main.a})+(r?'<div class="rp">'+r+'</div>':'')+bout+'</div></div>'}
  /* le bilan en tête : les barres de plan passent au-dessus */
  const xpH=xp.map(x=>'<div class="rp-xp"><small>Votre plan progresse</small><b>'+(SCHEMAS[x.k]?embleme(x.k,22)+' ':'')+esc(TACTIQUES[x.k].nom)+'</b>'+barreXP(T,x.k,{a:x.a})+'</div>').join('');
  r=r.replace(xpH,'');
  return voile('bilan')+'<div class="fiche bilan-ent retour" role="dialog" aria-label="Retour au vestiaire"><p class="be-k">Retour au vestiaire</p>'+(xpH||r?'<div class="rp-haut">'+r+xpH+'</div>':'')+'<h2>Ils ont progressé</h2>'+listeBilan(main)+bout+'</div></div>'}
function listeBilan(x){const L=x.L.slice(0,5),n=x.n||x.L.length;return'<div class="be-liste">'
    +L.map((b,i)=>'<div class="be-l" style="--i:'+i+'"><img alt="" src="'+img(b.race,b.tete)+'"><div><b>'+esc(b.nom)+'</b><div class="be-puces">'
      +Object.keys(b.d).map(k=>'<span class="be-g">+'+b.d[k]+' '+ENTR[k].court+'</span>').join('')
      +(b.diz?'<span class="be-diz">★ note de poste '+b.diz+'</span>':'')+(b.max?'<span class="be-max">plafond atteint en '+esc(b.max)+'</span>':'')
      +b.pal.map(t=>'<span class="be-pal">🏅 '+esc(t)+'</span>').join('')+'</div></div><span class="be-np num">'+b.np+'</span></div>').join('')+'</div>'
    +(n>L.length?'<p class="note">Et '+pl(n-L.length,'autre joueur','autres joueurs')+' (le détail est sur leur fiche).</p>':'')}
/* les badges de carrière, sur la carte du joueur */
function badgesCarriere(p){const m=PALIERS_M.filter(n=>(p.matchs||0)>=n).pop(),b=PALIERS_B.filter(n=>(p.buts||0)>=n).pop();if(!m&&!b)return'';
  return'<div class="badges-c">'+(m?'<span title="Matchs joués">🏅 '+pl(m,'match')+'</span>':'')+(b?'<span title="Buts marqués">⚽ '+(b===1?'premier but':b+' buts')+'</span>':'')+'</div>'}
/* LABO : la cérémonie de fin de saison, écran par écran (podium, joueur de la saison, objectif, montée ou descente) */
function etapesCeremonie(f){const E=[];
  E.push({t:'Le podium',h:'<ol class="podium">'+(f.podium||[]).map((n,i)=>'<li class="p'+(i+1)+'"><span>'+(i+1)+'</span><b>'+esc(n)+'</b></li>').join('')+'</ol><p>Vous finissez <b>'+f.rang+(f.rang===1?'er':'e')+'</b>'+(f.prix?' : '+f.prix+' po de prime de classement.':'.')+'</p>'});
  const j=(f.trophees||[]).find(x=>x.grand);if(j)E.push({t:j.titre,h:'<div class="cer-portrait"><img alt="" src="'+img(j.race,j.tete)+'"></div><p><b>'+esc(j.nom)+'</b> ('+esc(j.club)+')<br><small>'+esc(j.detail||'')+'</small></p>'+(j.moi?'<p class="cer-or">C\'est l\'un des vôtres !</p>':'')});
  {const T2=(f.trophees||[]).filter(x=>!x.grand&&x.titre);if(T2.length)E.push({t:'La remise des prix',h:'<div class="cer-prix">'+T2.map(x=>'<div class="'+(x.moi?'moi':'')+'"><img alt="" src="'+img(x.race,x.tete)+'"><span><b>'+esc(x.titre)+'</b>'+esc(x.nom)+' <small>'+esc(x.club)+' · '+esc(x.detail||'')+'</small></span></div>').join('')+'</div>'+(T2.some(x=>x.moi)?'<p class="cer-or">Des vôtres sur l\'estrade !</p>':'')})}
  if(f.objPres){const o=f.objPres;E.push({t:'Le président',h:'<p>« '+esc(o.txt)+' »</p><p class="cer-verdict '+(o.ok?'ok':o.furieux?'ko':'')+'">'+(o.ok?'Objectif atteint ! +'+o.prime+' po.':o.furieux?'Objectif manqué de loin. Le président est furieux.':'Objectif manqué de peu.')+'</p>'+(o.defi?'<p class="cer-defi">'+esc(ligneDefiPeuple(o.defi))+'</p>':'')})}
  {const k=f.mouv&&f.mouv.k;
   if(k==='sacre')E.push({t:'Sacrés !',h:'<p class="cer-score">🏆</p><p class="cer-verdict ok">Champions de '+esc(f.division||f.vers)+', la plus haute division du royaume !</p><p>Votre nom est gravé pour toujours au palmarès.</p>'});
   else if(k==='monte')E.push({t:'Montée !',h:'<p class="cer-verdict ok">Votre club monte !</p><p>La saison prochaine, vous jouerez dans : <b>'+esc(f.vers)+'</b>.</p>'});
   else if(k==='descend')E.push({t:'Descente',h:'<p class="cer-verdict ko">Votre club descend.</p><p>La saison prochaine, vous jouerez dans : <b>'+esc(f.vers)+'</b>.</p>'})}
  if(f.legendes)E.push({t:'Le Match des Légendes',h:'<p class="cer-score">'+f.legendes.score[0]+' – '+f.legendes.score[1]+'</p><p>'+(f.legendes.victoire?'Victoire historique contre les légendes !':f.legendes.nul?'Un nul face aux légendes.':'Les légendes ont gagné, cette fois.')+'</p>'});
  return E}
function vueCeremonie(){const E=ceremonie.E,i=ceremonie.i,e=E[i];
  return'<div class="voile haut"><div class="fiche ceremonie" role="dialog" aria-label="Fin de saison"><span class="cer-k">Fin de la saison '+ceremonie.s+' · '+(i+1)+' / '+E.length+'</span><h2>'+esc(e.t)+'</h2><div class="cer-c">'+e.h+'</div><div class="actions"><button class="discret" data-act="cerFin">Passer</button><button class="gros" data-act="cerSuiv">'+(i<E.length-1?'Suite':'Lire la gazette')+'</button></div></div></div>'}
/* LABO : une découverte (schéma ou état secret) se révèle comme une carte qu'on retourne */
/* LABO : la révélation d'une signature, en trois temps : l'emblème jaillit dans la nuit (rayons, étincelles), la carte se retourne, le nom s'écrit lettre par lettre.
   L'animation ne se joue qu'une fois par découverte (un nouvel affichage la montre déjà retournée). */
function directActif(){try{return localStorage.getItem('wb-direct')!=='0'}catch(e){return true}}
/* LABO 10/10 (t5) : pendant le direct, l'en-tête garde l'or et le classement d'avant le match (instantane().ent) : pas de « 4e » à 0–0 */
let entAvant=null;
function lancerDirect(g,apres,manques,live){const ea=(manques||0)<=1?entAvant:null;entAvant=null;if(!directActif()||!g||!g.article||!S)return false;
  const sc=g.article.score||'',m=sc.match(/^(.*) (\d+) – (\d+) (.*)$/);if(!m)return false;
  const moi=moiT().court,dom=m[1]===moi;const L=(g.article.paras||[]).filter(x=>x&&x.t);
  clearInterval((direct||{}).tic);
  /* LABO (13/12, lot 6) : le but décisif (le dernier du vainqueur) se joue au ralenti. 15/12 (Juju) : retiré, il gâchait le suspense */
  {const gagne=+(dom?m[2]:m[3])>+(dom?m[3]:m[2])?true:+(dom?m[2]:m[3])<+(dom?m[3]:m[2])?false:null;
    }
  if(message&&/C.est validé|Tout le monde est prêt/.test(message.titre||''))message=null; /* 30/12 : le match part pendant qu'on lit « C'est validé » : l'avis « il manque encore 2 coachs » ne reste pas dessous, il réapparaissait après le match */
  direct={avant:ea,nous:moi,eux:dom?m[4]:m[1],L,i:0,sc:[0,0],fin:[+(dom?m[2]:m[3]),+(dom?m[3]:m[2])],apres,amical:!!g.amical,manques:manques||0,tq:g.tournant||null,compte:live?3:0,feuille:dirFeuille(g),homme:g.homme||null,ballon:0,coul:dirCouleurs(dom?m[4]:m[1])};
  /* en ligue, si l'appli était ouverte au moment du match : trois secondes de compte à rebours avant le coup d'envoi */
  direct.tout=direct.L;dirChoisir(direct);dirNuage();
  if(direct.compte>0){Son.jouer('tambour');direct.tic=setInterval(()=>{if(!direct)return;direct.compte--;if(direct.compte<=0){clearInterval(direct.tic);rendre();dirPlan(true)}else{Son.jouer('clic');rendre()}},1000)}
  else dirPlan(true);
  return true}
/* ================= 28/12 (audit, Juju) : LE MATCH EN IMAGES. Le terrain reste à l'écran, le ballon avance vers le but de celui qui attaque, le joueur dont on parle s'allume ;
   aux moments forts (but, blessure, carton, arrêt net), sa carte surgit en grand ; UNE phrase à la fois. Toucher l'image : la suite tout de suite. Deux vitesses (« wb-vite »).
   Données : paras de l'article (j = le joueur, v = la victime, ek = le genre de fait) et g.feuille (les joueurs des deux camps). Une vieille gazette sans feuille : visages du moment. ================= */
function dirFeuille(g){if(g.feuille&&g.feuille[0]&&g.feuille[0].length)return g.feuille;const f=T=>T?onzeDe(T).tit.map(p=>({nom:p.nom,race:p.race,tete:p.tete,poste:p.poste})):[];const sc=g.article.score||'';
  const adv=S.teams.find((T,k)=>k&&sc.includes(T.court));return[f(moiT()),f(adv)]}
const dirCouleurs=eux=>[moiT().couleur||'#2f5fa8',(S.teams.find(T=>T.court===eux)||{}).couleur||'#8a3b2a'];
const dirVite=()=>{try{return localStorage.getItem('wb-vite')==='1'}catch(e){return false}};
const dirQui=(d,n)=>{if(!n)return null;for(const k of[0,1]){const p=d.feuille[k].find(x=>x.nom===n);if(p)return Object.assign({k},p)}const T=S.teams.map(t=>t.joueurs.find(p=>p.nom===n)).find(Boolean)||(S.morts||[]).find(p=>p.nom===n);return T?{k:-1,nom:T.nom,race:T.race,tete:T.tete,poste:T.poste}:null};
/* ce qu'un temps fort montre : {g : le grand mot, p : le joueur en carte, cl} ; null = pas de carte, le joueur s'allume seulement */
function dirMoment(d,x){if(!x)return null;const j=dirQui(d,x.j)||(x.but?d.feuille[x.nous?0:1].filter(p=>x.t.includes(p.nom)).pop():null),v=dirQui(d,x.v);
  if(x.but)return{g:x.nous?'BUT !':'But adverse',p:j,cl:x.nous?'but nous':'but eux'};
  if(x.bl&&x.v)return{g:x.bl>1?'Drame':'Civière !',p:v,q:j,cl:(x.bl>1?'mort':'civ')+(x.vNous?' nous':'')};
  if(x.k)return{g:x.k==='jaune'?'Carton jaune':'Carton rouge',p:j,cl:'carton '+(x.k==='jaune'?'jaune':'rouge')};
  if(['garde','carapace','sauvetage','miracle'].includes(x.ek))return{g:x.ek==='miracle'?'Miracle !':x.ek==='sauvetage'?'Sauvé !':'Protégé !',p:j,q:v,cl:'garde'};
  return null}
function dirDuree(x){if(!x)return 900;const n=(x.t||'').length,base=Math.max(1700,Math.min(4300,900+n*24))+(x.but?900:x.bl?700:x.k?300:0);return Math.round(base/(dirVite()?2.2:1))-(dirCalme()?0:dirPause())}
const dirCalme=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}},dirPause=deb=>Math.round((deb?1100:650)/(dirVite()?2.2:1));
/* ----- 28/12 (Juju) : LE MATCH ET SA MUSIQUE VONT ENSEMBLE. On compte ce que durerait le match (dirDuree), on l'arrondit à un nombre pair de mesures (1,67 s chacune), et chaque fait tombe sur un temps de la musique :
   une mesure pour l'entrée des équipes, une pour la ruée, puis les faits ; le dernier joue sur la dernière charge et le sifflet final tombe sur le coup final.
   d.Q = les heures des pas à venir (mêlée, fait, mêlée, fait… fin). Toucher l'écran ou changer de vitesse refait le plan à partir de la mesure suivante. ----- */
/* 28/12 (Juju) : UN MATCH DURE 30 SECONDES (18 mesures), 40 au plus (24 mesures) quand il se passe beaucoup de choses. Trop de faits : ceux qui n'ont pas de carte (ni but, ni blessure, ni carton, ni sauvetage)
   quittent l'écran, les moins parlants d'abord ; ils restent dans « Revoir tout le match » (d.tout). Peu de faits : la bagarre dure plus longtemps. En vitesse rapide : la moitié. */
const DIR_BT=60000/144,dirTemps=x=>Math.round((Math.max(1700,Math.min(4300,900+(x.t||'').length*24))+(x.but?900:x.bl?700:x.k?300:0)-650)/DIR_BT);
function dirChoisir(d){const besoin=L=>4+L.reduce((s,x)=>s+Math.max(4,Math.round(dirTemps(x)*.7))+2,0)-2,tient=(L,N)=>besoin(L)<=N*4-4,rang=x=>dirMoment(d,x)?9:x.sig?0:x.m==='Avant-match'?1:x.ek==='occasion'?4:x.j?3:2;let L=d.tout.slice();
  if(L.length>=10){const M=L.slice();while(M.length>8&&!tient(M,18)){const c=M.filter(x=>rang(x)<4);if(!c.length)break;const m=Math.min(...c.map(rang)),z=c.filter(x=>rang(x)===m);M.splice(M.indexOf(z[z.length>>1]),1)}if(tient(M,18)){d.L=M;d.N=18;return}} /* 28/12, 20h30 : un match bavard sans plus de buts, de blessures ni d'occasions tient quand même en 30 s : les petits faits se lisent dans « Revoir tout le match » */
  for(const N of[18,20,22])if(tient(L,N)){d.L=L;d.N=N;return}
  while(!tient(L,24)){const c=L.filter(x=>rang(x)<9);if(!c.length)break;const m=Math.min(...c.map(rang)),z=c.filter(x=>rang(x)===m);L.splice(L.indexOf(z[z.length>>1]),1)}
  d.L=L;d.N=24}
/* le plan du coup d'envoi, compté en temps de musique : chaque fait garde le temps de se lire, le reste va aux mêlées */
function dirPlanEntier(d){const vite=dirVite(),n=d.L.length,N=vite?2*Math.round(d.N/4):d.N,pm=vite?1:2,mini=vite?2:4,libre=N*4-4-4-pm*Math.max(0,n-1),Q=[],calme=dirCalme();
  let s=d.L.map(x=>Math.max(mini,Math.round(dirTemps(x)/(vite?2.2:1)*1.05)));let t=s.reduce((a,b)=>a+b,0),m=Array(n+1).fill(pm);m[0]=4;m[n]=0;
  if(t>libre){const k=libre/t;s=s.map(x=>Math.max(mini,Math.floor(x*k)));t=s.reduce((a,b)=>a+b,0);for(let g=0;t!==libre&&g<400;g++){const i=t>libre?s.indexOf(Math.max(...s)):s.indexOf(Math.min(...s));if(t>libre&&s[i]<=1)break;s[i]+=t>libre?-1:1;t+=t>libre?-1:1}}
  else{let r=libre-t;const fin=r>=(n+1)*3;for(let i=0;r>0;i=(i+1)%(n+1)){if(i===n&&!fin)continue;m[i]++;r--}if(!n)m[0]+=r}
  let q=4,F=[];d.apres_=0;for(let i=0;i<n;i++){if(!calme)Q.push(q);q+=m[i];Q.push(q);F.push(q);q+=s[i]}if(m[n]&&!calme&&n){Q.push(q);d.apres_=1}q+=m[n];Q.push(N*4);return{N,Q,F}}
function dirPlan(debut,c){const d=direct;if(!d||d.fini)return;const me=Son.MESURE*1000,bt=me/4,calme=dirCalme(),n=d.L.length,t=performance.now(),pm=dirVite()?1:2,mi=pm+(dirVite()?1:3),Q=[];
  let base,T,i0,N;
  if(debut){const P=dirPlanEntier(d);d.G=t+80;const h=b=>d.G+b*bt;d.Q=P.Q.map(h);d.finA=h(P.N*4);Son.partition(d.G,P.N,true,P.F.filter((b,i)=>d.L[i].but).map(h));dirSuite();return}
  d.apres_=0;{base=t;T=d.G+Math.ceil((t+60-d.G)/me)*me;i0=d.i-1}
  const W=[];for(let i=i0;i<n;i++)W.push((i===i0?c:dirDuree(d.L[i]))+(i<n-1&&!calme?dirPause():0));const S0=W.reduce((a,b)=>a+b,0)||me;
  N=Math.max(2,2*Math.round((base+S0-T)/me/2));while(T+N*me-base<W.length*mi*bt)N+=2;const fin=T+N*me,k=(fin-base)/S0,H=[];
  let q=base;W.slice(0,-1).forEach(w=>{q+=w*k;H.push(d.G+Math.round((q-d.G)/bt)*bt)});
  for(let j=0;j<H.length;j++)H[j]=Math.max(H[j],(j?H[j-1]:base)+mi*bt-(j?0:bt*.99));for(let j=H.length-1;j>=0;j--)H[j]=Math.min(H[j],(j<H.length-1?H[j+1]:fin)-mi*bt);
  H.forEach(h=>{h=d.G+Math.round((h-d.G)/bt)*bt;if(!calme)Q.push(h-pm*bt);Q.push(h)});Q.push(fin);
  d.Q=Q;d.finA=fin;Son.partition(T,N,false,H.filter((h,j)=>d.L[d.i+j]&&d.L[d.i+j].but));dirSuite()}
function dirSuite(ms){const d=direct;if(!d)return;clearInterval(d.tic);clearTimeout(d.tic);if(ms===undefined)ms=d.Q&&d.Q.length?Math.max(0,d.Q[0]-performance.now()):900;d.tic=setTimeout(()=>{if(direct===d){if(d.Q)d.Q.shift();dirPas()}},ms)}
/* toucher l'écran : la suite tout de suite ; la musique reprend le fil à la mesure suivante */
function dirVoirSuite(){const d=direct;if(!d||d.fini)return;clearTimeout(d.tic);d.mel=true;d.re=true;dirPas()}
function dirChangerVite(){const d=direct;dirPeindre();if(!d||d.fini||d.compte>0)return;if(d.i&&!d.mel)dirPlan(false,Math.min(dirDuree(d.L[d.i-1]),Math.max(300,d.Q[0]-performance.now())));else d.re=true}
const dirApresMus=()=>{const d=direct;setTimeout(()=>{if(direct===d)Son.ambiance('gazette')},3200)};
function dirPas(){const d=direct;if(!d||d.fini)return;
  if(d.i>=d.L.length&&d.apres_&&!d.mel){d.mel=true;Son.jouer('bagarre');dirPeindre();dirSuite();return} /* un match calme se finit dans la bagarre */
  if(d.i>=d.L.length){d.fini=true;Son.finPartition();dirApresMus();Son.jouer('sifflet');const f=d.fin;setTimeout(()=>{if(direct&&direct.fini)Son.jouer(f[0]>f[1]?'fanfare':f[0]<f[1]?'triste':'bois')},700);vibrer(f[0]>f[1]?[80,60,80,60,200]:[40]);rendre();return}
  /* la mêlée : entre deux faits, tout le monde se jette dans le nuage ; le temps est pris sur celui du fait (le match ne dure pas plus longtemps) */
  if(!d.mel&&!dirCalme()){d.mel=true;if(!d.i)Son.jouer('sifflet');Son.jouer('bagarre');dirPeindre();dirSuite();return}
  d.mel=false;const x=d.L[d.i];d.i++;
  if(x.but){d.sc[x.nous?0:1]++;Son.butPartition();Son.jouer('foule');if(x.nous)vibrer([60,40,140])}else if(x.bl&&x.v){Son.jouer(x.bl>1?'triste':'bois');if(x.vNous)vibrer([200])}else if(x.k)Son.jouer('sifflet');
  if(x.nous!==undefined)d.ballon=x.but?(x.nous?1:-1):(x.nous?1:-1)*(x.ek==='occasion'?.8:.35);
  dirPeindre();if(d.re){d.re=false;dirPlan(false,dirDuree(x))}else dirSuite()}
/* on ne refait pas tout l'écran à chaque phrase : on bouge ce qui change (le ballon glisse, la carte entre) */
function dirPeindre(){const d=direct,e=document.querySelector('.dir-scene');if(!e){rendre();return}const t=document.createElement('template');t.innerHTML=dirScene(d);const n=t.content.firstElementChild;
  ['.direct-score','.dir-carte-z','.dir-fete','.dir-dit','.dir-commandes'].forEach(q=>{const a=e.querySelector(q),b=n.querySelector(q);if(a&&b)a.replaceWith(b)});
  const b=e.querySelector('.dir-ballon'),b2=n.querySelector('.dir-ballon');if(b&&b2)b.style.cssText=b2.style.cssText;const P=e.querySelectorAll('.dir-j'),Q=n.querySelectorAll('.dir-j');P.forEach((p,i)=>{if(Q[i]){p.className=Q[i].className;p.style.cssText=Q[i].style.cssText}});
  {const N=e.querySelector('.dir-nuage'),N2=n.querySelector('.dir-nuage');if(N&&N2){N.className=N2.className;N.style.cssText=N2.style.cssText}}
  e.classList.toggle('choc',n.classList.contains('choc'));
  const T=e.querySelector('.direct-temps i'),T2=n.querySelector('.direct-temps i');if(T&&T2)T.style.width=T2.style.width}
const DIR_PL=n=>{const av=Math.min(3,n),ar=Math.max(0,n-av),L=[];for(let i=0;i<av;i++)L.push([(i+.5)/av*100,0]);for(let i=0;i<ar;i++)L.push([(i+.5)/ar*100,1]);return L};
/* 30/12 (Juju) : « une vraie explosion de joie à chaque but » (papiers aux couleurs du club, toute l'équipe qui saute) (le public en petits bonhommes : essayé puis retiré le même jour, « c'est pas un plus »). Décor seulement. */
function dirFete(d,x){if(!x||!x.but)return'<span class="dir-fete"></span>';const c=x.nous?[d.coul[0],'#ffd24a','#fff8e6']:[d.coul[1],'#8b8372'],n=x.nous?44:12,h=(i,k)=>{const v=Math.sin((i+d.i*7)*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};let o='';
  for(let i=0;i<n;i++)o+='<i style="--x:'+Math.round((h(i,1)-.5)*340)+'px;--y:'+Math.round(-60-h(i,2)*240)+'px;--r:'+Math.round(h(i,3)*900-450)+'deg;--d:'+(h(i,4)*.18).toFixed(2)+'s;background:'+c[i%c.length]+'"></i>';
  return'<span class="dir-fete '+(x.nous?'nous':'eux')+'" aria-hidden="true">'+(x.nous?'<b class="dir-rayons"></b>':'')+o+'</span>'}
function dirScene(d){const x=d.i&&!d.mel?d.L[d.i-1]:null,dit=d.i?d.L[d.i-1]:null,M=dirMoment(d,x),pct=Math.round(100*d.i/Math.max(1,d.L.length)),nJ=x&&x.j,nV=x&&x.v,parti=d.i>0||d.mel;
  /* 28/12 (Juju) : la bagarre en nuage. Au coup d'envoi tous courent au milieu et disparaissent dans la fumée ; à chaque fait, ceux dont on parle en jaillissent ; les sortis attendent au bord. */
  const ny=50-Math.max(-1,Math.min(1,d.ballon))*9,seuls=[nJ,nV].filter(Boolean);
  const eq=(k)=>{const L=d.feuille[k],P=DIR_PL(Math.min(6,L.length));let ns=0;return L.map((p,i)=>{const on=p.nom===nJ,vi=p.nom===nV,sorti=d.L.slice(0,d.i).some(z=>(z.bl&&z.v===p.nom)||(z.k&&z.k!=='jaune'&&z.j===p.nom));
    const rp=i>=6;let X=rp?50:P[i][0],y=rp?50:k?(P[i][1]?11:31):(P[i][1]?89:69),c=rp?' dans':''; /* les remplaçants restent cachés tant qu'on ne parle pas d'eux */
    if(parti){if(sorti){X=9+15*ns++;y=k?7:95;c=' sorti'}else if(!M&&(on||vi)){X=seuls.length<2?50+(d.i%2?21:-21):on?26:74;y=ny+(k?-19:21);c=on?' on':' vise'}else if(x&&x.but&&!rp&&(k===0)===!!x.nous&&!on){X=[13,87,28,72,50,50][i];y=[70,70,86,86,92,92][i]-(i===5?80:0);c=' fete f'+i%3} /* 30/12 : toute l'équipe saute de joie autour du buteur */
      else{X=50;y=ny;c=' dans'}}
    return'<span class="dir-j'+(k?' eux':' nous')+c+'" style="left:'+X+'%;top:'+y+'%;--c:'+d.coul[k]+'"><img src="'+img(p.race,p.tete)+'" alt=""><b>'+esc(p.nom.split(' ')[0])+'</b></span>'}).join('')};
  const by=50-d.ballon*(Math.abs(d.ballon)>=1?46:42),bx=50+((d.i*37)%50-25)*(Math.abs(d.ballon)>=1?.3:1);
  return'<div class="dir-scene'+(x&&x.but&&x.nous?' choc':'')+'"><div class="direct-score'+(x&&x.but?' pulse':'')+'"><b>'+esc(d.nous)+'</b><span class="num">'+d.sc[0]+' – '+d.sc[1]+'</span><b>'+esc(d.eux)+'</b></div><div class="direct-temps" aria-hidden="true"><i style="width:'+pct+'%"></i></div>'
    +'<button class="dir-terrain" data-act="dirSuiv" aria-label="Le terrain. Toucher pour passer à la suite."><i class="dir-l"></i><canvas class="dir-nuage'+(parti?' la':'')+(M?' fond':'')+'" style="top:'+ny+'%" width="720" height="720" aria-hidden="true"></canvas>'+eq(1)+eq(0)+'<span class="dir-ballon" style="left:'+(d.mel?50:bx)+'%;top:'+(d.mel?ny:by)+'%;opacity:'+(d.mel?0:1)+'"><svg viewBox="0 0 24 24" width="26" height="26"><ellipse cx="12" cy="12" rx="10.500" ry="6.500" fill="#9a4b22" stroke="#fff3d6" stroke-width="1.600" transform="rotate(-35 12 12)"/><path d="M9 15l6-6M10.200 11.400l2.400 2.400M11.600 10l2.400 2.400" stroke="#fff3d6" stroke-width="1.600" fill="none"/></svg></span>'
    +dirFete(d,x)+'<span class="dir-carte-z">'+(M?'<span class="dir-carte '+M.cl+'">'+(M.p?'<img src="'+img(M.p.race,M.p.tete)+'" alt="">':'')+'<strong>'+M.g+'</strong>'+(M.p?'<em>'+esc(M.p.nom)+'</em>':'')+(M.q&&M.p&&M.q.nom!==M.p.nom?'<span class="dir-duo"><img src="'+img(M.q.race,M.q.tete)+'" alt=""><b>'+esc(M.q.nom.split(' ')[0])+'</b></span>':'')+'</span>':'')+'</span></button>'
    +'<p class="dir-dit" aria-live="polite">'+(dit?(dit.m?'<span class="m">'+esc(dit.m)+'</span> ':'')+esc(dit.t):d.mel?'Coup d\'envoi ! Tout le monde fonce dans le tas.':'Les deux équipes entrent sur le terrain.')+'</p>'
    +'<div class="dir-commandes actions"><button class="discret" data-act="dirVite" aria-pressed="'+dirVite()+'">'+(dirVite()?'Vitesse rapide':'Vitesse normale')+'</button><button class="discret" data-act="finDirect">Aller au résultat</button></div></div>'}
/* ----- le nuage de bagarre (dessin animé) : une toile redessinée douze fois par seconde, comme un vrai dessin animé. Boules de fumée à l'encre, poings, bottes, casques et têtes qui dépassent, « PAF ! ».
   Rien ici ne touche au match : c'est du décor. Animations réduites : une seule image, fixe. ----- */
const NU={f:0,t:0,m:[],mots:['PAF !','BONG !','AÏE !','CRAC !','TCHAC !','OUILLE !','BING !','SCHLAK !'],im:{}};
function dirNuage(){NU.f=0;NU.m=[];NU.t=0;cancelAnimationFrame(NU.r);const pas=t=>{if(!direct||direct.fini)return;NU.r=requestAnimationFrame(pas);if(document.hidden||t-NU.t<83)return;NU.t=t;const c=document.querySelector('.dir-nuage.la');if(!c)return;if(dirCalme()&&c.dataset.vu)return;c.dataset.vu=1;NU.f++;if(direct.mel&&NU.f%19===0)Son.jouer('bagarre');try{nuDessin(c.getContext('2d'),direct)}catch(e){}};NU.r=requestAnimationFrame(pas)}
function nuDessin(g,d){const f=NU.f,E='#1c1408',fort=d.mel||dirCalme(),h=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,720,720);g.setTransform(2,0,0,2,360,360);g.lineJoin=g.lineCap='round';
  const R=116*Math.min(1,.45+f*.09)*(fort?1.06:1);
  /* ce qui dépasse : chacun sort, reste un instant, rentre */
  if(!NU.m.length||(NU.m.length<(fort?10:6)&&h(f,1)<(fort?.95:.6))){const a=h(f,2)*6.283,q=h(f,3);NU.m.push({a,n:0,v:fort?7+h(f,4)*5:10,k:q<.36?'tete':q<.6?'poing':q<.75?'botte':q<.86?'casque':'mot',s:Math.floor(h(f,5)*999)})}
  NU.m=NU.m.filter(m=>m.n++<m.v);
  const membre=m=>{const p=Math.sin(Math.PI*Math.min(1,(m.n+.3)/m.v)),r=R*(.72+.42*p),x=Math.cos(m.a)*r,y=Math.sin(m.a)*r;g.save();g.translate(x,y);g.lineWidth=3;g.strokeStyle=E;
    if(m.k==='tete'){const L=d.feuille[m.s%2].slice(0,6).filter(z=>!d.L.slice(0,d.i).some(w=>w.bl&&w.v===z.nom)),z=L[m.s%Math.max(1,L.length)];if(z){const u=img(z.race,z.tete);let I=NU.im[u];if(!I){I=NU.im[u]=new Image();I.src=u}g.rotate((h(m.s,9)-.5)*.9+(m.n%2?.1:-.1));g.beginPath();g.arc(0,0,31,0,7);g.fillStyle='#333';g.fill();g.save();g.clip();if(I.complete&&I.naturalWidth)g.drawImage(I,-31,-31,62,62);g.restore();g.lineWidth=7;g.stroke();g.lineWidth=4;g.strokeStyle=d.coul[m.s%2];g.stroke()}}
    else if(m.k!=='mot'){g.rotate(m.a+Math.PI/2+(h(m.s,8)-.5)*.6);const c=d.coul[m.s%2];
      g.fillStyle=c;g.beginPath();g.roundRect(-9,4,18,46,5);g.fill();g.stroke();
      if(m.k==='poing'){g.fillStyle=['#e8b48a','#7da453','#c98d62','#8b8f86'][m.s%4];g.beginPath();g.roundRect(-16,-20,32,27,10);g.fill();g.stroke();g.beginPath();for(const u of[-7,0,7]){g.moveTo(u,-19);g.lineTo(u,-9)}g.moveTo(-15,-4);g.quadraticCurveTo(-2,-9,5,-1);g.stroke()}
      else if(m.k==='botte'){g.fillStyle='#6b3f22';g.beginPath();g.moveTo(-11,8);g.lineTo(-11,-14);g.quadraticCurveTo(-9,-24,4,-22);g.quadraticCurveTo(26,-20,26,-10);g.lineTo(11,-6);g.lineTo(11,8);g.closePath();g.fill();g.stroke();g.fillStyle='#d8d2c2';for(const u of[0,9,18]){g.beginPath();g.moveTo(u-3,-22);g.lineTo(u,-29);g.lineTo(u+4,-21);g.closePath();g.fill();g.stroke()}}
      else{g.fillStyle=c;g.beginPath();g.arc(0,-8,19,Math.PI*.95,Math.PI*2.05);g.lineTo(18,6);g.lineTo(-18,6);g.closePath();g.fill();g.stroke();g.fillStyle='#e8dcc0';g.beginPath();g.moveTo(-18,-12);g.quadraticCurveTo(-34,-18,-31,-34);g.quadraticCurveTo(-22,-26,-11,-24);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(18,-12);g.quadraticCurveTo(34,-18,31,-34);g.quadraticCurveTo(22,-26,11,-24);g.closePath();g.fill();g.stroke()}}
    g.restore()};
  NU.m.filter(m=>m.k!=='mot').forEach(membre);
  /* la fumée : un seul contour à l'encre autour de toutes les boules, puis l'ombre et la lumière de chacune */
  const B=[];for(let i=0;i<12;i++){const a=i/12*6.283+f*.05,q=h(i,Math.floor(f/2));B.push([Math.cos(a)*R*(.6+.09*q),Math.sin(a)*R*(.55+.09*q),R*(.3+.09*h(i,7)+.05*q)])}B.push([0,0,R*.66]);
  const rond=(b,e)=>{g.beginPath();g.arc(b[0],b[1],Math.max(1,b[2]+e),0,7);g.fill()};
  const C=['#fbf8f0','#cfc8ba','#a39b8c'];g.fillStyle=E;B.forEach(b=>rond(b,4));g.fillStyle=C[2];B.forEach(b=>rond(b,0));
  /* chaque boule : son ombre, sa lumière, un bout de contour ; les plus basses d'abord */
  const boule=(b,i)=>{g.save();g.beginPath();g.arc(b[0],b[1],b[2],0,7);g.clip();g.fillStyle=C[1];rond(b,0);g.fillStyle=C[0];rond([b[0]-b[2]*.16,b[1]-b[2]*.22,b[2]],-b[2]*.1);g.restore();g.strokeStyle=E;g.lineWidth=2.6;const a=Math.atan2(b[1],b[0])+Math.PI*(.75+.3*h(i,11));g.beginPath();g.arc(b[0],b[1],b[2],a,a+1.5);g.stroke()};
  B.slice(0,12).sort((x,y)=>y[1]-x[1]).forEach(boule);
  for(let i=0;i<5;i++){const a=i/5*6.283-f*.11,q=h(i,Math.floor(f/2)+60);boule([Math.cos(a)*R*(.3+.06*q),Math.sin(a)*R*(.27+.06*q),R*(.27+.07*q)],i+20)}
  /* les traits de vitesse, et de petites bouffées qui s'échappent */
  g.strokeStyle=E;g.lineWidth=4;for(let i=0;i<5;i++){const a=h(i,f)*6.283,r=R*(.2+.5*h(i,f+3));g.beginPath();g.arc(0,0,r,a,a+.35+.5*h(i,f+5));g.stroke()}
  for(let i=0;i<4;i++){const k=(f+i*4)%16/16,a=h(i,Math.floor((f+i*4)/16)+80)*6.283,r=R*(.95+.38*k),q=R*.13*(1-k);if(q<2)continue;g.fillStyle=E;rond([Math.cos(a)*r,Math.sin(a)*r,q],3);g.fillStyle=C[0];rond([Math.cos(a)*r,Math.sin(a)*r,q],0)}
  /* étoiles et gros mots de bande dessinée, devant */
  const etoile=(x,y,r,n,c,ro)=>{g.save();g.translate(x,y);g.rotate(ro);g.beginPath();for(let k=0;k<n*2;k++){const q=k%2?r*.52:r,a=k*Math.PI/n;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.strokeStyle=E;g.lineWidth=3;g.fill();g.stroke();g.restore()};
  for(let i=0;i<(fort?5:3);i++){const a=h(i,Math.floor(f/4)+20)*6.283,r=R*(.55+.5*h(i,Math.floor(f/4)+40))+(f%4)*4;etoile(Math.cos(a)*r,Math.sin(a)*r,8+5*h(i,6),5,i%2?'#ffd24a':'#fff3d6',f*.4+i)}
  if(!NU.po)NU.po=getComputedStyle(document.documentElement).getPropertyValue('--titre')||'sans-serif';
  NU.m.filter(m=>m.k==='mot').forEach(m=>{const e=Math.min(1,m.n/2.5),r=R*.62;g.save();g.translate(Math.cos(m.a)*r,Math.sin(m.a)*r*.8);g.scale(e,e);g.rotate((h(m.s,2)-.5)*.5);const t=NU.mots[m.s%NU.mots.length];g.font='400 25px '+NU.po;const w=g.measureText(t).width;g.scale(1,.72);etoile(0,0,w*.78+10,11,m.s%2?'#ffd24a':'#ef5a45',m.s);g.scale(1,1/.72);g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle=E;g.strokeText(t,0,1);g.fillStyle='#fff8e6';g.fillText(t,0,1);g.restore()})}
function dirFin(d){const sc=d.fin,V=sc[0]>sc[1]?['victoire','Victoire !']:sc[0]<sc[1]?['defaite','Défaite']:['nul','Match nul'],H=d.homme;
  return'<div class="dir-scene fini"><p class="dir-verdict '+V[0]+'" aria-live="polite">'+V[1]+'</p><div class="direct-score"><b>'+esc(d.nous)+'</b><span class="num">'+sc[0]+' – '+sc[1]+'</span><b>'+esc(d.eux)+'</b></div>'
    +(H&&H.tete!==undefined?'<figure class="dir-homme"><img src="'+img(H.race,H.tete)+'" alt=""><figcaption><small>'+(H.f?'Joueuse':'Joueur')+' du match</small><b>'+esc(H.nom)+'</b><span>'+esc(H.club||'')+' · '+fr(H.note)+' sur 10</span></figcaption></figure>':'')
    +(d.tq?tournantHTML(d.tq):'')+'<details class="dir-tout"><summary>Revoir tout le match</summary><div class="direct-fil">'+d.tout.map(x=>'<p class="'+(x.but?'but ':'')+(x.nous?'nous':'eux')+'"><span class="m">'+esc(x.m)+'</span> '+esc(x.t)+'</p>').join('')+'</div></details>'
    +'<div class="actions"><button class="gros" data-act="finDirect">'+((typeof suite!=='undefined'&&suite.length)||decouvertes.length?'Voir le bilan du match ›':'Lire la gazette ›')+'</button></div></div>'}
function vibrer(m){try{if(window.FX&&FX.vibreOk&&!FX.vibreOk())return;if(navigator.vibrate&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))navigator.vibrate(m)}catch(e){}} /* 18/12 : réglage « Vibrations » */
function finirDirect(){if(!direct)return;clearInterval(direct.tic);clearTimeout(direct.tic);
  if(!direct.fini){direct.fini=true;direct.i=direct.L.length;Son.finPartition();dirApresMus();Son.jouer('sifflet');rendre();return} /* 28/12 : « Aller au résultat » montre d'abord le score et le joueur du match */
  const a=direct.apres;direct=null;if(a)a();rendre();Son.ambiance(AMB[vue])}
function vueDirect(){const d=direct,H=c=>'<div class="direct-voile dir-plein"><div class="direct" role="dialog" aria-label="Match en direct"><div class="direct-tete"><span class="direct-live">'+(d.fini?'Terminé':'En direct')+'</span>'+(d.amical?'<small>match amical</small>':'')+'</div>'+(d.manques>1?'<p class="direct-manques">Vous avez manqué '+d.manques+' journées : voici la dernière. Les autres sont dans la gazette.</p>':'')+c+'</div></div>';
  if(d.compte>0)return H('<div class="direct-score"><b>'+esc(d.nous)+'</b><span class="num">–</span><b>'+esc(d.eux)+'</b></div><p class="direct-compte">Coup d\'envoi dans <b>'+d.compte+'</b></p><div class="actions"><button class="discret" data-act="finDirect">Aller au résultat</button></div>');
  return H(d.fini?dirFin(d):dirScene(d))}

/* ===== LABO (15/12) : prise en main ===== */
/* les gestes déjà faits sur cet appareil (pour ne proposer que ce qu'on n'a pas encore appris) */
function gestesAppris(){try{return new Set(JSON.parse(localStorage.getItem('wb-appris')||'[]'))}catch(e){return new Set()}}
function noterGeste(a,v,z){try{if(S&&S.guide)guideGeste(a,v,z)}catch(e){} /* 25/12 : AVANT le reste (un geste déjà appris sur cet appareil quittait la fonction sans faire avancer le guide) */
  try{const G=gestesAppris(),k=a==='vue'||a==='sous'||a==='vue-club'?a+':'+v:a;if(G.has(k))return;G.add(k);localStorage.setItem('wb-appris',JSON.stringify([...G].slice(-120)))}catch(e){}
}
const conseilsBarnabus2=()=>{try{return localStorage.getItem('wb-conseils')!=='non'}catch(e){return true}};
/* la barre d'expérience d'un plan : elle se remplit avec les matchs joués, trois crans, et le nom du palier atteint (sans compter les matchs) */
function barreXP(T,k,anim){const m=maitPct(T,k),n=palierDe(T,k),pct=Math.max(2,Math.min(100,m)); /* 21/12 (lisibilité) : la même jauge 0-100 partout, crans aux paliers (Rodée, Maîtrisée, Parfaite), sans chiffre */
  const a=anim&&typeof anim.a==='number'?Math.max(2,Math.min(100,xpVersPct(anim.a))):null;
  return'<div class="xp"><span class="xp-l">'+MAIT_NOMS[n]+'</span><div class="xp-b" style="--c:'+(SCHEMAS[k]?SCHEMAS[k].couleur:coulHex(k))+'"><i style="width:'+pct+'%'+(a!==null?';--a:'+a+'%;--b:'+pct+'%':'')+'"'+(a!==null?' class="monte"':'')+'></i>'+PALIERS_MAIT.map(x=>'<em style="left:'+x+'%"></em>').join('')+'</div></div>'}
/* la découverte progressive en ligue (réglage de la ligue, première saison) : une nouveauté par journée */
const DEC_L=[{j:0,k:'base',titre:'Équipe et consigne',t:'Six titulaires et une consigne : c\'est tout ce qu\'il faut pour ce premier match.'},
  {j:1,k:'entr',titre:'L\'entraînement',t:'L\'entraînement arrive : « Barnabus range tout » s\'occupe de tout ; glissez un joueur vers un atelier si vous voulez choisir.',b:'vestiaire:entr'},
  {j:2,k:'marche',titre:'Le marché',t:'Le marché ouvre : un joueur qui comble un manque change tout.',b:'marche'},
  {j:3,k:'staff',titre:'L\'encadrement',t:'L\'encadrement arrive : un chineur, un préparateur ou un stratège change une saison.',b:'club:staff'},
  {j:4,k:'sig',titre:'Les signatures',t:'Certaines compositions débloquent un plan spécial : il apparaît sur le plan de jeu avec son emblème.',b:'vestiaire:match'}];
function decLigue(){return (!!S)&&!!S.enLigue&&!!(S.reglages&&S.reglages.decouverte)&&(S.saison||1)===1&&(S.jour||0)<5}
function ouvertL(k){const p=DEC_L.find(x=>x.k===k);return!p||!decLigue()||(S.jour||0)>=p.j}
const nouveauL=k=>{const p=DEC_L.find(x=>x.k===k);return!!p&&decLigue()&&(S.jour||0)===p.j&&p.j>0};
/* 23/12 (Juju) : LA BIENVENUE du solo. Avant le premier geste technique, quatre cartes courtes : ce qu'est le jeu, le but, une journée, ce qu'on fait entre les matchs.
   S.intro = numéro de la carte (posé à la fondation du club quand le premier match guidé est choisi) ; absent = rien. Le premier match guidé attend la fin. */
/* 25/12 (Juju) : la bienvenue racontée par Barnabus, au centre, une bulle à la fois, écrite au fil de sa voix (comme le professeur au début d'un jeu d'aventure).
   Pas de titres, pas de listes, des phrases complètes. Texte brut (il est tapé lettre à lettre). */
function introCartes(){const nJ=(S&&S.calendrier&&S.calendrier.length)||14,d=(S&&S.div)||4,D=typeof DIVS!=='undefined'?DIVS:{},ici=(D[d]||{}).nom||'votre championnat',haut=(D[1]||{}).nom||'la première division';
  const etapes=S&&S.decouverte&&(S.saison||1)===1;
  return["Ah, vous voilà, patron ! Moi, c'est Barnabus Crâne-Fêlé, ancien pilier du club et aujourd'hui votre intendant.",
    "Wood Bowl est un jeu de manager : vous dirigez un club de joyeuses brutes, dans un championnat où l'on court, où l'on passe et où l'on cogne.",
    "Vous ne jouez pas les matchs vous-même. Vous les préparez, puis vous regardez ce que cela donne.",
    d>1?"Nous démarrons tout en bas, en "+ici+". Chaque saison, les deux premiers montent d'une division, et tout en haut il y a "+haut+".":"Nous jouons en "+ici+", et il n'y a rien au-dessus : cette saison, nous visons le titre.",
    "Allez, assez parlé. Votre premier match vous attend, et je vous explique tout en chemin."]}
let introTape={i:-1,n:0,t:null},introVu=false; /* introVu : Barnabus est déjà entré en scène (son arrivée ne se rejoue pas à chaque rendu) */
function introCalme(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function introEnCours(){const i=S&&S.intro!=null?S.intro|0:-1;return i>=0&&introTape.i===i&&introTape.n<(introCartes()[i]||'').length}
function introFinir(){const i=S.intro|0;clearInterval(introTape.t);introTape={i,n:(introCartes()[i]||'').length,t:null}}
function vueIntro(){if(!S||S.intro==null||S.enLigue||direct||ceremonie)return'';const L=introCartes(),i=Math.max(0,Math.min(L.length-1,S.intro|0)),t=L[i];
  let neuf=false;if(introTape.i!==i){clearInterval(introTape.t);introTape={i,n:introCalme()?t.length:0,t:null};neuf=true}
  const fin=introTape.n>=t.length,der=i===L.length-1,entre=!introVu;introVu=true;
  return'<div class="intro-voile"></div><div class="intro-scene'+(entre?' entre':'')+'" role="dialog" aria-label="Bienvenue"><div class="intro-fig"><span class="intro-halo" aria-hidden="true"></span><img class="intro-b'+(fin?'':' parle')+'" src="img/guide_barnabus_grand.jpg" alt="" width="168" height="168"></div><div class="intro-nom"><b>Barnabus Crâne-Fêlé</b><small>intendant du club, ancien pilier</small></div>'
    +'<button class="intro-bulle'+(neuf?' pop':'')+'" data-act="intro" data-v="suiv" aria-label="'+esc(t)+'"><span class="fant" aria-hidden="true">'+esc(t)+'</span><span class="vrai" aria-hidden="true">'+esc(t.slice(0,introTape.n))+'</span></button>'
    +'<div class="intro-pts" aria-hidden="true">'+L.map((x,k)=>'<i'+(k<=i?' class="on"':'')+'></i>').join('')+'</div>'
    +'<div class="intro-btns">'+(der?'<span></span>':'<button class="lien petit" data-act="intro" data-v="fin">Passer la présentation</button>')+'<button class="discret or intro-suite" data-act="intro" data-v="suiv">'+(der&&fin?'Mon premier match ›':'Suite ›')+'</button></div></div>'}
/* la voix de Barnabus : les lettres arrivent une à une, sans refaire l'écran ; un toucher pendant qu'il parle affiche la phrase entière */
/* 02/01/2027 : sa voix : un grommellement par syllabe (une voyelle, jamais deux sons à moins de 4 lettres), rien sur les espaces ni la ponctuation ; la hauteur baisse en fin de phrase et monte avant « ? » ou « ! » */
function introVoix(t,n){const c=(t[n-1]||'').normalize('NFD')[0].toLowerCase().replace('y','i').replace('œ','e');if(!'aeiou'.includes(c)||n-(introTape.v||-9)<4||document.hidden)return;introTape.v=n;
  const r=t.slice(n-1).search(/[.!?:,]/),q=r<0?'':t[n-1+r],h=r>=0&&r<8?(q==='.'?.86:q===','||q===':'?1.06:1.16):1+.07*Math.sin(n*.7);Son.jouer('voix',c,h)}
function introTaper(){if(!S||S.intro==null||introTape.t)return;const i=S.intro|0,t=introCartes()[i]||'';if(introTape.i!==i||introTape.n>=t.length)return;
  const tic=()=>{const el=document.querySelector('.intro-bulle .vrai');if(!el||!S||S.intro==null||(S.intro|0)!==i){clearInterval(introTape.t);introTape.t=null;return}
    introTape.n=Math.min(t.length,introTape.n+1);el.textContent=t.slice(0,introTape.n);introVoix(t,introTape.n);
    if(introTape.n>=t.length){clearInterval(introTape.t);introTape.t=null;const im=document.querySelector('.intro-b');if(im)im.classList.remove('parle');if(i===introCartes().length-1){const b=document.querySelector('.intro-suite');if(b)b.textContent='Mon premier match ›'}}};
  /* à son arrivée, il attend d'être en place avant de parler */
  const delai=introTape.n===0&&document.querySelector('.intro-scene.entre')&&!introCalme()?1250:0;
  introTape.t=setTimeout(()=>{if(!S||S.intro==null||(S.intro|0)!==i){introTape.t=null;return}introTape.t=setInterval(tic,24)},delai)}
/* le premier match guidé : des gestes dans le vrai écran, puis la page « Pourquoi ? » de la gazette.
   25/12 (Juju : « le premier match guidé doit être fait avec les nouveaux écrans ») : il se joue SUR LE TERRAIN, en quatre gestes, dans l'ordre d'un match :
   qui joue (titulaires et banc), le plan (le médaillon, puis la fenêtre des orbites), la consigne, « Jouer ». S.guide = {e:numéro du geste, v:2, pl:fenêtre du plan ouverte}.
   Le joueur fait lui-même chaque geste ; rien n'est bloqué (tout le reste de l'écran répond) et « Passer » enlève le guide.
   On n'y parle ni des têtes de mort, ni de viser, ni de marquer, ni du plan d'en face (sans stratège, le débutant ne le voit pas). */
const GUIDE=[
  {cible:'.tr-terrain .tr-moi, .tr-banc .tr-br',t:'<b>Geste 1 sur 4 : votre équipe.</b> Vos six titulaires sont sur votre moitié du terrain, et vos remplaçants attendent sur le banc, juste dessous. Touchez un titulaire pour voir sa carte.'},
  {cible:'.tr-plan',t:'<b>Geste 2 sur 4 : le plan de jeu.</b> Le médaillon au milieu du terrain, c\'est le plan que votre équipe va suivre. Touchez-le pour voir les autres plans.',
   fen:{cible:'.tr-fen-plan .orbites, .tr-fen-plan .orb-phrase',haut:true,t:'Votre plan est au centre. Chaque plan a ses forces et ses faiblesses : la phrase du bas dit lesquels il bat et lesquels il craint. Touchez-en un autre si vous voulez, puis fermez avec la croix.'}},
  {cible:'.tr-cons .seg',t:'<b>Geste 3 sur 4 : la consigne.</b> C\'est la manière de jouer ce match. Prudente, votre équipe prend moins de coups. Brutale, elle fait plus mal, mais l\'arbitre sort ses cartons. Touchez celle que vous voulez.'},
  {cible:'.barre-jouer .jouer-p',t:'<b>Geste 4 sur 4 : le coup d\'envoi.</b> Tout est prêt. Touchez « Jouer » pour lancer le match.'},
  {cible:'.gazette',t:'Voici la page « Pourquoi ? » : je vous y explique ce qui a fait la différence dans ce match. Le reste du journal se feuillette.',fin:true}];
/* l'écran d'avant (MATCH_TERRAIN à false) garde ses trois gestes : plan, consigne, jouer */
const GUIDE_AV=[null,
  {cible:'.orbites, .m-roue',t:PLATEAU_ORBITES?'<b>Geste 1 sur 3 : le plan.</b> Touchez un plan : il passe au centre. Il bat ceux du cercle vert et craint ceux du cercle rouge.':'<b>Geste 1 sur 3 : le plan.</b> Touchez une couleur de la roue. Chaque couleur bat les deux que montrent ses flèches.'},
  {cible:'.m-cons .seg',t:'<b>Geste 2 sur 3 : la consigne.</b> Prudent, normal ou brutal ? Touchez celle de ce soir.'},
  {cible:'.barre-jouer .gros',t:'<b>Geste 3 sur 3.</b> Tout est prêt : coup d\'envoi !'},
  GUIDE[4]];
const GUIDE_FIN=4; /* le numéro de l'étape « gazette » ; avant elle, le guide vit sur l'onglet Match */
const guideTerrain=()=>typeof MATCH_TERRAIN==='undefined'||MATCH_TERRAIN;
/* une sauvegarde prise au milieu de l'ancien guide (trois gestes : 0 plan, 1 consigne, 2 jouer, 3 gazette) reprend au même endroit */
function guideAJour(){const g=S.guide;if(g.v===2)return;g.e=Math.max(0,Math.min(GUIDE_FIN,(g.e|0)+1));g.v=2}
/* le guide suit ce qui se passe à l'écran : la fenêtre du plan ouverte (même touchée en avance), puis refermée */
function guideSuivre(){const g=S.guide;guideAJour();
  if(!guideTerrain()){if(g.e===0)g.e=1;return}
  const planOuv=vue==='vestiaire'&&sous.vestiaire==='match'&&typeof mUI!=='undefined'&&mUI.etape==='plan';
  if(planOuv&&g.e<=1){g.e=1;g.pl=1}
  else if(!planOuv&&g.e===1&&g.pl){g.e=2;delete g.pl}}
/* les gestes qui font avancer (appelé par noterGeste, avant l'action) */
function guideGeste(a,v,z){const g=S.guide;guideAJour();
  if(!guideTerrain()){if(g.e<=1&&(a==='roueC'||a==='tactique'||a==='orbite'))g.e=2;else if(g.e===2&&a==='consigne')g.e=3;return}
  if(g.e===0&&((a==='trJ'&&z!=='banc')||a==='fiche'))g.e=1;
  else if(g.e<=2&&a==='consigne'){g.e=3;delete g.pl}}
/* ---------- 01/01/2027 (Juju : « prendre par la main les nouveaux joueurs… qu'ils comprennent tous les rouages, sans les noyer sous du texte ») ----------
   LES LEÇONS DE BARNABUS (solo, première saison d'un débutant) : après le premier match guidé, UNE leçon par match, à FAIRE avec le doigt (cadre doré, une phrase par geste),
   puis une phrase de bilan. Rien n'est bloqué : on peut passer, ou jouer sans la faire (elle revient au match suivant). Une leçon qui n'a pas de sens ce jour-là
   (personne n'est fatigué, caisse vide…) laisse sa place à la suivante. `pas()` renvoie le geste à montrer d'après ce qui est à l'écran ; `fait(d)` compare à l'état du départ `d`. */
const LEC_NAV=o=>({cible:'.nav5 [data-o="'+o+'"]'}),lecSurEff=()=>estEffectif();
const LECONS=[
  {k:'fatigue',titre:'La fatigue',si:moi=>!journeeBlanche(S,moi)&&!!lecFatigue(moi),dep:moi=>onzeDe(moi).tit.map(p=>p.id).sort().join(),fait:(moi,d)=>onzeDe(moi).tit.map(p=>p.id).sort().join()!==d,
    pas:moi=>{if(!lecMatch())return Object.assign(LEC_NAV('match'),{t:'Un de vos joueurs fatigue. Touchez « Match ».'});const x=lecFatigue(moi);if(!x)return null;
      return mcSel?{cible:mcSel.z==='banc'?'.tr-moi[data-id="'+x[0].id+'"]':'.tr-b[data-id="'+x[1].id+'"]',t:mcSel.z==='banc'?'Touchez maintenant le joueur fatigué : ils échangent leur place.':'Touchez '+lecNom(x[1])+', bien frais sur le banc : ils échangent leur place.'}
        :{cible:'.tr-moi[data-id="'+x[0].id+'"]',t:'Ce chiffre, c\'est sa <b>forme</b> : '+lecNom(x[0])+' fatigue. Touchez son portrait.'}},
    bravo:'Bien vu ! Un joueur reposé joue mieux et se blesse moins. Faites tourner votre équipe.'},
  {k:'sponsor',titre:'L\'argent',si:moi=>!G(S,moi).sponsor&&(S.offresSponsor||[]).length>0,dep:()=>0,fait:moi=>!!G(S,moi).sponsor,
    pas:()=>vue!=='club'?Object.assign(LEC_NAV('club'),{t:'Un club, ça coûte cher. Allons chercher un <b>sponsor</b> : touchez « Club ».'}):UN_ECRAN&&sous.club!=='sponsor'?(sous.club==='accueil'?{cible:'[data-act="sous"][data-v="club:sponsor"]',t:'Quatre offres vous attendent ici.'}:{cible:'[data-act="sous"][data-v="club:accueil"]',t:'Revenez au club.'}):!UN_ECRAN&&sous.club!=='caisse'?{cible:'[data-act="sous"][data-v="club:caisse"]',t:'C\'est dans la <b>caisse</b>.'}
      :{cible:'.tuiles',t:'Chacun paie à sa façon, à chaque match. Signez avec celui qui vous ressemble.'},
    bravo:'Il vous paiera après chaque match, tout seul. Gardez un œil sur la caisse, en haut de l\'écran.'},
  {k:'plan',titre:'Le bon plan',si:moi=>!journeeBlanche(S,moi),dep:()=>S.choix.tactique||'equilibre',fait:(moi,d)=>(S.choix.tactique||'equilibre')!==d,
    pas:()=>{if(!lecMatch())return Object.assign(LEC_NAV('match'),{t:'Retour au terrain : touchez « Match ».'});if(mUI.etape==='plan')return{cible:'.tr-fen-plan .orbites',haut:true,t:'Touchez un autre plan, et regardez la barre <b>Vos chances</b> bouger.'};if(trFenOuverte())return null;
      return{cible:'.tr-plan',t:'Chaque plan en bat certains et en craint d\'autres. Ouvrez le vôtre.'}},
    bravo:'Gardez celui qui fait monter la barre, puis fermez avec la croix. Un plan souvent joué devient plus fort.'},
  {k:'recrue',titre:'Le marché',si:moi=>notionVue('marche')&&moi.or>=25&&(S.marche||[]).length>0,dep:()=>0,fait:()=>typeof marcheOuvert!=='undefined'&&marcheOuvert!=null,
    pas:()=>!lecSurEff()?Object.assign(LEC_NAV('effectif'),{t:'Vous avez de quoi recruter. Touchez « Effectif ».'}):vue!=='marche'?{cible:'.sous-eff [data-v="marche"]',t:'Le marché est ici.'}
      :{cible:'.ligne-marche',un:true,t:'Une note à son poste, un prix. Touchez un joueur pour voir sa carte.'},
    bravo:'Achetez surtout au poste où vous êtes faible. Rien ne presse : le marché change toutes les semaines.'},
  {k:'entr',titre:'L\'entraînement',si:()=>typeof ENTR_LIGNES!=='undefined'&&ENTR_LIGNES,dep:moi=>lecEntr(moi),fait:(moi,d)=>lecEntr(moi)!==d,
    pas:()=>!lecSurEff()?Object.assign(LEC_NAV('effectif'),{t:'Vos joueurs s\'entraînent entre deux matchs. Touchez « Effectif ».'}):sous.vestiaire!=='entr'||vue==='marche'?{cible:'.sous-eff [data-v="vestiaire:entr"]',t:'Puis « Entraînement ».'}
      :atSel!=null?{cible:UN_ECRAN?'.ue-lx':'.el-b',haut:!UN_ECRAN,t:'Choisissez un lieu : le chiffre dit ce qu\'il y gagnera.'}:{cible:'.el-j:not(.bloque) .el-p',un:true,t:'Chaque lieu fait progresser une note. Touchez un joueur pour le changer de lieu.'},
    bravo:'Il y restera jusqu\'à nouvel ordre. L\'étoile ★ montre ce que je ferais à votre place.'},
  {k:'viser',titre:'Les flèches',si:moi=>ouvert('ordres')&&!journeeBlanche(S,moi)&&onzeDe(moi).tit.some(p=>p.poste==='Cogneur'&&p.pv!=='quartier'&&!p.temp),dep:()=>JSON.stringify(S.choix.ordres||{}),fait:(moi,d)=>JSON.stringify(S.choix.ordres||{})!==d,
    pas:()=>{if(!lecMatch())return Object.assign(LEC_NAV('match'),{t:'Une arme de plus, sur le terrain : touchez « Match ».'});if(trFenOuverte())return null;
      return!tUI.mode?{cible:'.fl-m.fl-viser, .fl-m[data-v="cible"]',t:'Un cogneur peut s\'occuper de quelqu\'un. Touchez « Viser ».'}:tUI.src==null?{cible:'.tr-moi.fl-peut',t:'Touchez votre cogneur.'}:{cible:'.tr-adv',t:'Et maintenant sa cible : leur meilleur joueur, par exemple.'}},
    bravo:'La flèche est posée : il ira le chercher. « Marquer » gêne un joueur, « Protéger » défend le vôtre.'},
  {k:'staff',titre:'L\'encadrement',si:moi=>ROLE_IDS.some(r=>!moi.staff[r]&&((S.candidats||{})[r]||[]).some(c=>c.prime<=moi.or)),dep:moi=>ROLE_IDS.filter(r=>moi.staff[r]).length,fait:(moi,d)=>ROLE_IDS.filter(r=>moi.staff[r]).length>d,
    pas:()=>vue!=='club'?Object.assign(LEC_NAV('club'),{t:'Ne restez pas seul : touchez « Club ».'}):UN_ECRAN&&sous.club!=='staff'&&sous.club!=='accueil'?{cible:'[data-act="sous"][data-v="club:accueil"]',t:'Revenez au club.'}:sous.club!=='staff'?{cible:'[data-act="sous"][data-v="club:staff"]',t:'L\'<b>encadrement</b> travaille pour vous à chaque match.'}
      :{cible:'.sc-cands',t:'Un préparateur soigne, un chineur déniche, un stratège espionne. Prenez-en un.'},
    bravo:'Son salaire tombe à chaque match, mais il vous le rend bien.'},
  {k:'stade',titre:'Le stade',si:moi=>notionVue('stade')&&STADE_IDS.some(k=>{const n=nivStade(moi,k);return n<STADE[k].cout.length&&STADE[k].cout[n]<=moi.or}),dep:moi=>STADE_IDS.reduce((a,k)=>a+nivStade(moi,k),0),fait:(moi,d)=>STADE_IDS.reduce((a,k)=>a+nivStade(moi,k),0)>d,
    pas:()=>vue!=='club'?Object.assign(LEC_NAV('club'),{t:'La caisse est pleine ! Investissons : touchez « Club ».'}):UN_ECRAN&&sous.club!=='stade'?(sous.club==='accueil'?{cible:'[data-act="sous"][data-v="club:stade"]',t:'Votre stade est ici.'}:{cible:'[data-act="sous"][data-v="club:accueil"]',t:'Revenez au club.'}):!UN_ECRAN&&sous.club!=='club'?{cible:'[data-act="sous"][data-v="club:club"]',t:'Votre stade est ici.'}:{cible:'.stade-c',t:'Chaque travail est pour toujours. Les tribunes et la buvette rapportent à chaque match.'},
    bravo:'Voilà un club qui grandit. Vous savez tout faire : à vous de jouer !'}];
const lecMatch=()=>vue==='vestiaire'&&sous.vestiaire==='match',lecNom=p=>'<b>'+esc(String(p.nom).split(' ')[0])+'</b>';
/* le titulaire le plus fatigué et le remplaçant le plus frais (même poste si possible) */
function lecFatigue(moi){const O=onzeDe(moi),f=O.tit.filter(p=>!p.temp&&p.titulaire&&p.forme<65).sort((a,b)=>a.forme-b.forme);
  for(const p of f){const B=O.reste.filter(q=>!q.temp&&q.forme>=p.forme+12&&puissance(q)>=puissance(p)*.97).sort((a,b)=>(b.poste===p.poste)-(a.poste===p.poste)||b.forme-a.forme);if(B.length)return[p,B[0]]}return null}
const lecEntr=moi=>S.entrMode+':'+moi.joueurs.filter(p=>!p.mort&&!p.temp).map(p=>p.id+(S.entrMode==='conseil'?'':p.entr||'')).join();
const lecJour=()=>(S.saison||1)+'-'+(S.jour||0)+(jcS()?'c':'');
function leconDe(k){return LECONS.find(L=>L.k===k)}
/* la leçon du jour (null : rien aujourd'hui) ; S.lec = {ok:[faites ou passées], j: le jour de la dernière, k: celle en cours, d: l'état de départ, bravo} */
function leconDuJour(){if(!decSolo()||S.guide||S.intro!=null||S.phase!=='saison'||S.fini||!(S.jour||0)||!conseilsBarnabus2())return null;const moi=moiT(),q=S.lec||(S.lec={ok:[],j:''});
  if(q.bravo)return leconDe(q.bravo);if(q.j===lecJour())return null;
  const ok=L=>{try{return L.si(moi)}catch(e){return false}};let L=q.k&&!q.ok.includes(q.k)?leconDe(q.k):null;
  if(!L||(q.jk!==lecJour()&&!ok(L))){L=LECONS.find(x=>!q.ok.includes(x.k)&&ok(x))||null;q.k=L?L.k:null}
  if(L&&(q.jk!==lecJour()||q.kd!==L.k)){q.jk=lecJour();q.kd=L.k;q.d=L.dep(moi)}return L}
function leconPas(){let L=null;try{L=leconDuJour()}catch(e){return null}if(!L)return null;const q=S.lec,moi=moiT();
  if(!q.bravo){let f=false;try{f=L.fait(moi,q.d)}catch(e){}if(f){q.bravo=L.k;if(!q.ok.includes(L.k))q.ok.push(L.k);q.j=lecJour();Son.jouer('enclenche');sauver()}}
  const num='Leçon '+Math.min(LECONS.length,q.ok.length+(q.bravo?0:1))+' sur '+LECONS.length;
  if(q.bravo)return{lecon:L,num,t:L.bravo,ok:true,cible:'.lecon-rien',haut:L.k==='plan'&&mUI.etape==='plan'};
  let g=null;try{g=L.pas(moi)}catch(e){}return g?Object.assign({lecon:L,num},g):null}
function guideActif(){if(S&&!S.guide&&S.intro==null){if(direct||ceremonie||fiche!==null||message||confirmation||(typeof suite!=='undefined'&&suite.length)||decouvertes.length||guide||prono||offre||tiroir||pretVu||(typeof tuto!=='undefined'&&tuto>=0)||(typeof courrierVu!=='undefined'&&courrierVu)||clubVu!==null||vue==='gazette'||vue==='ligue')return null;return leconPas()}
  if((!S)||!S.guide||S.intro!=null)return null;guideSuivre();let g=(guideTerrain()?GUIDE:GUIDE_AV)[S.guide.e];if(!g)return null;
  if(S.guide.e<GUIDE_FIN&&!(vue==='vestiaire'&&sous.vestiaire==='match'))return null;if(S.guide.e===GUIDE_FIN&&(vue!=='gazette'||direct||ceremonie))return null;
  if(fiche!==null||message||confirmation||(typeof suite!=='undefined'&&suite.length)||decouvertes.length||(typeof medNouv!=='undefined'&&medNouv.length)||guide||prono)return null;
  if((typeof courrierVu!=='undefined'&&courrierVu)||(typeof carnetVu!=='undefined'&&carnetVu)||(typeof clubVu!=='undefined'&&clubVu!==null))return null;
  /* une fenêtre du terrain est ouverte : le guide se tait (son cadre viserait ce qui est dessous), sauf dans celle du plan, où il continue */
  if(S.guide.e<GUIDE_FIN&&typeof trFenOuverte==='function'&&trFenOuverte()){if(S.guide.e===1&&g.fen&&mUI.etape==='plan'&&tUI.adv==null)g=g.fen;else return null}
  return g}
function vueGuide1(){const g=guideActif();if(!g)return'';
  return'<div class="guide1-halo" aria-hidden="true"></div><div class="guide1" role="note"><img src="img/guide_barnabus.jpg" alt="" width="36" height="36"><p>'+(g.lecon?'<small class="lec-n">'+g.num+' · '+g.lecon.titre+'</small>':'')+g.t+'</p>'+(g.lecon?(g.ok?'<button class="discret or" data-act="leconOk">Compris</button>':'<button class="lien petit" data-act="leconPasser">Passer</button>'):g.fin?'<button class="discret or" data-act="guideFin">Compris</button>':'<button class="lien petit" data-act="guideFin">Passer</button>')+'</div>'}
/* le rectangle qui entoure toutes les cibles visibles (un geste peut en montrer plusieurs : les six titulaires et le banc) */
function guideRect(sel){let R=null,el=null;document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;if(!el)el=e;
  R=R?{left:Math.min(R.left,r.left),top:Math.min(R.top,r.top),right:Math.max(R.right,r.right),bottom:Math.max(R.bottom,r.bottom)}:{left:r.left,top:r.top,right:r.right,bottom:r.bottom}});
  if(R){R.width=R.right-R.left;R.height=R.bottom-R.top}return{el,r:R}}
function guidePlacer(){const g=guideActif();if(!g)return;const h=document.querySelector('.guide1-halo'),bx=document.querySelector('.guide1');if(!bx)return;
  if(g.un){const e=document.querySelector(g.cible);if(e)g.cible=e.id?'#'+e.id:(e.dataset.id?g.cible+'[data-id="'+e.dataset.id+'"]':g.cible)}
  let c=guideRect(g.cible);
  if(!c.el){if(h)h.style.display='none';bx.style.top=g.haut?'8px':'';bx.style.bottom=g.haut?'':'140px';return}
  const cle=(S.guide?S.guide.e:g.lecon.k+g.cible)+(g.haut?'f':'');
  if(guidePlacer.vu!==cle){guidePlacer.vu=cle;if(c.r.top<0||c.r.bottom>innerHeight){c.el.scrollIntoView({block:'center'});c=guideRect(g.cible)}}
  const r=c.r,hh=Math.min(r.height+10,innerHeight*.7);Object.assign(h.style,{display:'block',left:(r.left-5)+'px',top:(r.top-5)+'px',width:(r.width+10)+'px',height:hh+'px'});
  /* la bulle se met du côté où il reste le plus de place (dans la fenêtre du plan : tout en haut, la croix reste libre) */
  const H=bx.offsetHeight,bas=r.top>innerHeight-(r.top-5+hh);bx.style.bottom='';
  /* 01/01 (Juju, capture) : la bulle montrait un onglet du bas en cachant à moitié le bouton rouge : elle passe au-dessus de lui */
  let haut=r.top-H-14;if(bas&&c.el.closest&&c.el.closest('.nav5')){const bj=document.querySelector('.barre-jouer'),q=bj&&bj.getBoundingClientRect();if(q&&q.height>0&&q.top<haut+H&&q.bottom>haut)haut=q.top-H-10}
  bx.style.top=(g.haut?8:bas?Math.max(8,haut):Math.max(8,Math.min(innerHeight-H-(hh<r.height?140:8),r.top-5+hh+14)))+'px'} /* cible plus haute que l'écran (la page de la gazette) : la bulle reste en bas, au-dessus des flèches du journal */
/* 23/12 (Juju) : les cadres dorés (visite guidée et premier match guidé) SUIVENT leur cible quand l'écran défile ou change de taille.
   Rien n'est bloqué : une fois le didacticiel fini, l'écouteur ne fait plus rien (aucun cadre à l'écran). */
(function(){let att=false;const suivre=()=>{if(att)return;att=true;requestAnimationFrame(()=>{att=false;try{if(typeof tuto!=='undefined'&&tuto>=0&&document.querySelector('.tuto-bulle'))tutoPlacer(true);if(document.querySelector('.guide1'))guidePlacer()}catch(e){}})};
  try{window.addEventListener('scroll',suivre,{passive:true,capture:true});window.addEventListener('resize',suivre,{passive:true})}catch(e){}})();
/* ce qu'on n'a pas encore appris, une chose à la fois, pendant la première saison (désactivable dans ⚙) */
const APPRENDRE=[['fiche','Touchez un portrait : sa carte dit tout du joueur.',['fiche'],'<button class="discret" data-act="sous" data-v="vestiaire:equipe">Voir l\'équipe</button>'],
  ['chances','Touchez « Vos chances » : je rejoue le match des centaines de fois pour vous.',['prono'],'<button class="discret" data-act="prono">Voir</button>'],
  ['plan','Changez de plan : chacun a ses forces et ses faiblesses.',['roueC','tactique'],''],
  ['entr','Jetez un œil à l\'entraînement : « Barnabus range tout » s\'occupe de tout.',['sous:vestiaire:entr','entrMode','entr'],'<button class="discret" data-act="sous" data-v="vestiaire:entr">Voir</button>'],
  ['marche','Faites un tour au marché : un joueur qui comble un manque change tout.',['vue:marche'],'<button class="discret" data-act="vue" data-v="marche">Marché</button>'],
  ['staff','Un chineur ou un préparateur change une saison : onglet Club, Encadrement.',['sous:club:staff','vue-club:staff','embaucher'],'<button class="discret" data-act="vue-club" data-v="staff">Voir</button>'],
  ['pourquoi','Dans la gazette, la page « Pourquoi ? » explique chaque résultat.',['vue:gazette','pageG'],'']];
function aApprendre(){if((!S)||!conseilsBarnabus2()||(S.saison||1)>1||S.guide)return null;const G=gestesAppris();
  return APPRENDRE.find(([k,,gestes])=>!G.has('appris:'+k)&&!gestes.some(x=>G.has(x))&&(k!=='marche'||ouvertL('marche'))&&(k!=='staff'||ouvertL('staff'))&&(k!=='entr'||ouvertL('entr')))||null}
