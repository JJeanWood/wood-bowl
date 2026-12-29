'use strict';
/* ================= WOOD BOWL · GAZETTE (L'Écho du Gourdin) ================= */
const deN=n=>/^Les /.test(n)?'des '+n.slice(4):/^Le /.test(n)?'du '+n.slice(3):/^La /.test(n)?'de la '+n.slice(3):'de '+n;
const aN=n=>/^Les /.test(n)?'aux '+n.slice(4):/^Le /.test(n)?'au '+n.slice(3):/^La /.test(n)?'à la '+n.slice(3):'à '+n;
const elide=t=>t.replace(/\b([Dd])e ([AEÉÈIOUYaeéèiouy])/g,"$1'$2").replace(/\b([Qq])ue ([AEÉÈIOUYaeéèiouy])/g,"$1u'$2").replace(/\b([Ll])e ([AEÉÈIOUaeéèiou])/g,"$1'$2");
/* LABO 10/10 (t2) : en ligue, la gazette ne nomme jamais le plan d'un club ami (il est lu par les autres) ; le bonus de contre est lu dans le moteur */
/* LABO 10/10 (t4) : « tenu secret » seulement pour un club AMI en ligue (y compris en amical) ; jamais pour l'ordinateur, jamais en solo */
const planCache=(S,T)=>!!(S&&(S.multi||S.amicalMasque)&&T&&typeof estH==='function'&&estH(T));
/* 22/12 (relecture) : le nom d'un plan dans une phrase, TOUJOURS au masculin singulier, pour que « il », « contré », « rodé », « tombé » s'accordent juste :
   « votre jeu au sol », « leur verrou », mais « votre plan de contre-attaque », « leur plan « La Curée » », « votre plan « Les Ombres » ». */
function planMasc(n,qui){n=String(n||'').toLowerCase();if(!n||n==='plan')return qui+' plan';if(n==='équilibré')return qui+' plan équilibré';if(/formation inconnue/.test(n))return qui+' plan inconnu';
  if(/^un /.test(n))return qui+' '+n.slice(3);if(/^(jeu |mur |pressing$)/.test(n))return qui+' '+n;if(n==='contre-attaque')return qui+' plan de contre-attaque';
  if(/^le /.test(n))return qui+' '+n.slice(3);
  let nom=n;try{const k=Object.keys(TACTIQUES).find(k=>TACTIQUES[k].nom.toLowerCase()===n);if(k)nom=TACTIQUES[k].nom}catch(e){}
  return qui+' plan « '+nom+' »'}
const pctContre=f=>Math.round((typeof CONTRE_BONUS!=='undefined'?CONTRE_BONUS-1:.08)*100*(f>0&&f<1?f:1)); /* 17/12 : f = force du lien (demi-bonus des jokers) */
function remplir(g,o){return g.replace(/\{(\w+)\}/g,(_,k)=>o[k]!==undefined&&o[k]!==null?o[k]:'')}
/* 18/12 (MAJ inter saison 1-2) : la mémoire anti-répétition est PAR LECTEUR. En ligue, bilanClub (moteur.js) indique le club dont on écrit la gazette
   (GZ_LEC = son id ; 'c' pour l'édition commune) : chaque ami fait le tour de toutes les tournures avant d'en relire une. En solo : une seule mémoire. */
let GZ_LEC=null;const gzCle=cat=>GZ_LEC==null?cat:cat+'@'+GZ_LEC;
/* 18/12 (gazette en ligue) : un texte partagé (le récit d'un match, lu par les deux clubs ET par l'édition commune) puise dans la mémoire de la ligue,
   mais il évite d'abord ce que SES lecteurs (GZ_LECT : les clubs amis du match) ont déjà lu : chaque ami ne relit pas une tournure de son propre match
   tant que la réserve n'est pas épuisée pour lui, même si les autres matchs de la journée l'ont déjà servie. */
let GZ_LECT=null;
function choisir(S,cat,pool){ // parcourt toute la réserve d'une catégorie avant de reprendre une tournure
  if(!pool||!pool.length)return'';
  const M=S.memo||(S.memo={});const ck=gzCle(cat);const vus=M[ck]||(M[ck]=[]);
  if(GZ_LECT&&GZ_LECT.length&&pool.length>1){
    const LM=GZ_LECT.map(l=>{const k=cat+'@'+l;let v=M[k]||(M[k]=[]);if(pool.every((_,i)=>v.includes(i))){v.length=0}return v});
    const neuf=i=>LM.every(v=>!v.includes(i));
    let L=pool.map((t,i)=>i).filter(i=>!vus.includes(i)&&neuf(i));
    if(!L.length){const N=pool.map((t,i)=>i).filter(neuf);if(N.length){const pos=i=>{const k=vus.indexOf(i);return k<0?-1:k};const m=Math.min(...N.map(pos));L=N.filter(i=>pos(i)===m)}}
    if(L.length){const i=pick(L);const k=vus.indexOf(i);if(k>=0)vus.splice(k,1);vus.push(i);if(pool.every((_,j)=>vus.includes(j)))vus.splice(0,vus.length-1);LM.forEach(v=>v.push(i));return pool[i]}
  }
  let libres=pool.map((t,i)=>i).filter(i=>!vus.includes(i));
  if(!libres.length){const dernier=vus[vus.length-1];vus.length=0;libres=pool.map((t,i)=>i).filter(i=>i!==dernier);if(!libres.length)libres=[0]}
  const i=pick(libres);vus.push(i);return pool[i];
}
const ph=(S,cat,o)=>elide(remplir(typeof variante==='function'?variante(S,cat,GAB[cat]):choisir(S,cat,GAB[cat]),o));

const GAB={
  /* LABO (15/12) : râleur, démolisseur */
  raleurAnnule:["{j} se plante devant l'arbitre et proteste si fort que le carton de {v} retourne dans la poche.","L'arbitre sort le jaune pour {v}… {j} lui tombe dessus, les bras au ciel. Le carton disparaît. Personne ne sait comment.","{j} conteste, argumente, supplie. L'arbitre cède : pas de carton pour {v}."],
  raleurJaune:["{j} vient contester la faute de {v}. Trop fort, trop longtemps : l'arbitre ne goûte pas.","{j} explique à l'arbitre ce qu'il pense de sa vue. L'arbitre lui explique ce qu'il pense de sa bouche.","« C'est une honte ! » hurle {j} pour défendre {v}. L'arbitre note le nom."],
  demoRate_esquive:["{j} fonce sur {v}… qui l'évite d'une pirouette. Le démolisseur finit dans la boue.","Le démolisseur {j} charge {v} de tout son poids. {v} fait un pas de côté, et {j} embrasse le gazon."],
  demoRate_garde:["{j} fonce sur {v}… mais {f} s'interpose et encaisse à sa place. Le garde du corps a fait son travail.","{j} voulait {v}. Il a eu {f}, qui se relève en souriant."],
  demoRate_increvable:["{j} fonce sur {v} et le percute de plein fouet… {v} se relève, s'époussette et repart. Même pas mal.","Le démolisseur {j} frappe {v} avec tout ce qu'il a. {v} secoue la tête et retourne au jeu."],
  demoRate_rate:["{j} fonce sur {v}… et le manque d'un cheveu. La star file, le démolisseur reste planté.","Le démolisseur {j} a choisi sa cible : {v}. Il plonge, il rate, la tribune rit."],
  demoVu:["{j} fonce sur {v}… et l'arbitre a tout vu : carton rouge, direction les vestiaires.","Le coup de {j} sur {v} n'a échappé à personne, surtout pas à l'arbitre : rouge."],
  demolisseur:["{j} attendait son heure. Il fonce sur {v}… qui ne se relève pas : la star sort sur une civière.","Le démolisseur {j} a choisi sa cible : {v}. Un choc, un craquement, et {v} ne reviendra pas ce soir.","{j} traverse le terrain sans regarder la balle, droit sur {v}. Mission accomplie : {v} quitte le match."],
  but:["{j} transperce la défense {da} et marque.","{j} profite d'un trou dans la haie adverse et file déposer la balle.","Sur une passe hasardeuse, {j} se retrouve seul face à l'en-but et ne tremble pas.","{j} marque en force, en emportant deux défenseurs et un morceau de palissade.","But de {j}, qui avouera plus tard avoir visé la buvette.","{j} slalome entre trois joueurs {da}, dont un qui dormait, et marque.","{j} plonge dans l'en-but avec la grâce d'un sac de patates. Ça compte quand même.","{j} feinte, refeinte, s'emmêle, se relève et marque. Personne n'a compris, surtout pas lui.","Course folle de {j} sur toute la longueur : la défense {da} regarde passer le chariot.","{j} ramasse un ballon qui traînait dans la boue et l'aplatit sans trembler.","{j} saute par-dessus un défenseur à terre, puis par-dessus la ligne. Élégant.","{j} part en solitaire, s'arrête pour saluer sa mère en tribune, et marque quand même."],
  butPasse:["Service millimétré de {p}, et {j} n'a plus qu'à pousser la balle.","{p} lance au-dessus de la mêlée, {j} attrape et marque.","Une-deux entre {p} et {j}, conclu par {j}. Du grand art.","{p} voit l'ouverture avant tout le monde ; {j} s'y engouffre.","Passe aveugle de {p} dans le dos de la défense : {j} n'en demandait pas tant.","{j} conclut une action lancée par {p}. Le public se lève, la défense se gratte la tête.","{p} attire trois défenseurs et glisse la balle à {j}, seul au monde.","Sur un lancer de {p} qui a dû traverser les nuages, {j} plonge et marque."],
  butCogneur:["Fait rare : {j}, un cogneur, marque. Il ne sait pas quoi faire de la balle ensuite et la mord un peu.","{j} trouve l'en-but par erreur en poursuivant un adversaire. Le but est validé.","{j} écrase tout sur son passage, y compris la ligne d'en-but. But !","Les défenseurs s'écartent devant {j}. Instinct de survie. But.","{j}, qu'on croyait là pour cogner, marque. Sa mère n'en revient pas."],
  ctx_ouvre:["{e} ouvre le score : {s}.","Premier sang pour {e} : {s}.","{s}, et les tribunes {de} chavirent.","Le tableau s'anime : {s}."],
  ctx_egalise:["Tout est à refaire : {s}.","{e} égalise : {s}.","Retour à égalité, {s}.","{s}, et tout le monde se regarde."],
  ctx_avantage:["{e} repasse devant : {s}.","{e} prend l'avantage : {s}.","{s}, la balance penche vers {e}."],
  ctx_ecart:["Le break : {s}.","{e} creuse l'écart : {s}.","{s}. Ça commence à sentir le sapin pour {a}.","{s}, et une partie du public adverse rentre traire ses chèvres."],
  ctx_reduit:["{e} réduit l'écart : {s}.","{s} : {e} y croit encore.","{s}, l'espoir renaît chez {e}."],
  ctx_tardif:["{s} à la {m}, et le stade explose.","But tardif, {s}. Les cardiaques sont priés de sortir.","{s} dans les derniers instants : la buvette tremble sur ses fondations."],
  occasion:["{j} part seul au but, puis se prend les pieds dans son propre lacet.","Lancer de {j} : la balle finit dans la marmite du vendeur de soupe.","{j} manque l'immanquable. Le public lui lance des navets, par politesse.","La défense {da} repousse {j} d'extrême justesse.","{j} hésite entre courir et passer, et réussit à ne faire ni l'un ni l'autre.","{j} file vers l'en-but, mais un défenseur le rattrape par la culotte.","{j} glisse sur une flaque à un mètre de la ligne. La flaque est désignée meilleure défenseuse.","Belle percée de {j}, stoppée net par un plaquage qu'on entend jusqu'au village.","{j} envoie la balle sur le poteau. Le poteau est remplacé à la mi-temps.","{j} s'arrête pour célébrer trop tôt. On lui reprend la balle."],
  sonne:["{j} étend {v}, qui se relève en demandant quel jour on est.","{v} croise le coude de {j} et compte les chandelles un moment.","Plaquage appuyé de {j} sur {v}, qui y laisse son casque et un peu de dignité.","{j} sonne {v}, qui repart en jouant pour la mauvaise équipe pendant deux minutes.","{v} se relève après la charge de {j}, mais parle désormais avec un accent.","{j} renverse {v} comme une chaise de taverne. Rien de cassé, mais l'égo en prend un coup."],
  blesse:["{j} plie {v} dans un sens que la nature n'avait pas prévu. Sortie sur civière.","{v} ne se relève pas après la charge de {j}. Les guérisseurs annoncent {n} d'absence.","Vilain tampon de {j} sur {v}, évacué en brouette.","{j} marche sur {v}. Deux fois. {v} sort, absent pour {n}.","{v} quitte le terrain sur une porte de grange après un contact avec {j}.","Le genou de {v} fait un bruit de fagot sous la charge de {j}. {n} d'arrêt."],
  grave:["Choc terrible : {j} démolit {v}, qui quitte le terrain en plusieurs voyages. Absence longue à prévoir.","{v} est piétiné par {j}. Le guérisseur a fait la grimace, ce qui n'est jamais bon signe.","{j} fracasse {v} contre la palissade. On parle de plusieurs semaines, et d'une cicatrice.","{v} se fait plier par {j}. Il ne sera plus jamais tout à fait le même joueur."],
  mort:["Drame : {v} ne se relève pas de la charge de {j}. Le stade observe une minute de silence, puis réclame la reprise.","{v} a fini sa carrière, et le reste, sous les crampons de {j}. Ses coéquipiers lui dédient la suite du match.","{j} percute {v} une fois de trop. Les pompes funèbres, assises au premier rang, se lèvent sans un mot.","Silence glacial : {v} ne bouge plus après le passage de {j}. On rapporte qu'il souriait."],
  sauvetage:["{j} ne respire plus… jusqu'à ce que le préparateur lui verse un seau d'eau et une potion douteuse. Il vivra, mais pas cette saison.","On croyait {j} perdu. Son kiné l'a ramené à coups de bandages et d'insultes. Longue absence, mais vivant."],
  miracle:["{f} charge {j} de toutes ses forces. {j} se relève, s'époussette et réclame la balle. Un miracle.","{j} disparaît sous {f}, puis ressort de l'autre côté sans une égratignure.","{f} percute {j} à pleine vitesse. {j} n'a rien. {f}, lui, cherche ses dents."],
  jaune:["Carton jaune pour {j}, qui jure qu'il visait la balle.","L'arbitre avertit {j}. {j} lui demande s'il a de la famille.","Jaune pour {j}, qui applaudit l'arbitre avec un peu trop d'insistance.","{j} prend un jaune et le contemple comme une invitation à recommencer.","Avertissement pour {j}, qui jure sur la tête de sa grand-mère, déjà sortie sur civière la saison dernière."],
  rouge2:["Deuxième jaune pour {j} : rouge, douche, et suspension au prochain match.","{j} récidive. L'arbitre sort le second jaune, puis le rouge, pour être bien compris.","Jaune, re-jaune, rouge : {j} a fait le tour du nuancier. Suspendu au prochain match."],
  rouge:["Carton rouge direct pour {j}. Il sera suspendu au prochain match, et {e} paie l'amende.","Rouge pour {j}, qui quitte le terrain en expliquant que « c'est l'autre qui a commencé ».","L'arbitre brandit le rouge sous le nez de {j}, puis court se cacher derrière un poteau.","{j} est renvoyé au vestiaire. Il y casse un banc, par habitude."],
  aveugle:["L'arbitre, soudain passionné par ses chaussures, ne voit rien du geste de {j}.","Agression caractérisée de {j}. L'arbitre regarde ailleurs en tâtant sa bourse.","L'arbitre cherche son carton, trouve une pièce d'or à la place, et laisse jouer.","{j} assomme un adversaire sous le nez de l'arbitre, qui siffle… une faute contre la victime.","L'arbitre se mouche longuement pendant la faute de {j}. Quel rhume opportun."],
  penalty:["Pénalité généreuse pour {e} : personne n'a vu la faute, sauf l'arbitre. {j} la passe entre les poteaux.","L'arbitre accorde une pénalité à {e} pour « regard menaçant ». {j} botte entre les poteaux.","Pénalité pour {e}, parce que l'arbitre a « entendu une insulte en elfique ». {j} ne se fait pas prier : entre les poteaux."],
  penaltyRate:["Pénalité très généreuse pour {e}. {j} réussit l'exploit de botter à côté des poteaux.","Pénalité offerte à {e} : {j} botte dans la tribune. L'arbitre a l'air vexé."],
  douce:["{j} marque en douce pendant que tout le monde regarde une bagarre.","But de {j}, qui avait caché la balle sous son maillot. L'arbitre valide.","{j} passe sous les jambes de la mêlée et marque avant qu'on remarque son absence.","{j} déguisé en ramasseur de balle marque. L'arbitre ne trouve rien dans le règlement contre."],
  douceAnnule:["{j} tente de marquer avec une seconde balle sortie de sa culotte. But refusé.","{j} essaie de déplacer discrètement les poteaux. L'arbitre s'en aperçoit.","{j} est surpris à marquer avec une citrouille. Refusé."],
  maladroit:["{j} plaque son propre capitaine. « Je croyais qu'on avait changé de côté », dira-t-il.","{j} dégage la balle vers son propre camp, avec beaucoup de conviction.","{j} célèbre un but qui n'a pas eu lieu.","{j} se prend les crampons dans la civière et l'emprunte un moment.","{j} lace ses chaussures ensemble à la mi-temps. Exprès, assure-t-il."],
  fetard:["{j} ({e}) a été aperçu sortant de la taverne à l'aube. Il a joué au ralenti.","{j} ({e}) est arrivé au stade en chantant. Il a chanté tout le match, et couru peu.","{j} ({e}) a confondu le vestiaire et la cave à vin. Forme en berne."],
  scandale:["Scandale avant le coup d'envoi : l'arbitre a été surpris en train de compter les pièces {de}. Il est remplacé au pied levé, et le club écope de 20 po d'amende.","Un spectateur photographie à la plume l'arbitre empochant l'or {de}. Arbitre remplacé, 20 po d'amende."]
};
const TITRES={
  mort:["Drame au stade : {v} ne se relèvera pas","Minute de silence pour {v}","{v} tombé au champ d'honneur","Deuil à la buvette : {v} n'est plus"],
  remontada:["{W} renverse {L}","Incroyable retournement : {W} fait plier {L}","Mené au score, {W} finit par croquer {L}","{L} s'effondre, {W} renaît de ses cendres"],
  triple:["Triplé de {j}, {W} s'impose","{j} marque trois fois, {L} n'a rien vu venir","Le grand soir de {j}"],
  tripleNul:["Triplé de {j}, mais pas de victoire","{j} marque trois fois pour un match nul"],
  triplePerdu:["{j} marque trois fois, et perd quand même","Triplé inutile pour {j}"],
  tardif:["{W} arrache la victoire au bout du suspense","À la dernière minute, {W} crucifie {L}","{L} craque dans les derniers instants","Coup de théâtre tardif : {W} l'emporte"],
  surprise:["Énorme surprise : {W} fait tomber {L}","David contre Goliath : {W} terrasse {L}","Personne n'y croyait : {W} bat {L}"],
  rouges:["Festival de cartons : {W} s'impose dans le chaos","{n} cartons rouges et une victoire pour {W}","L'arbitre perd la tête, {W} garde la sienne"],
  boucherie:["Boucherie au stade : {W} survit à {L}","Les civières ont chauffé, {W} l'emporte","Bataille rangée : {W} reste debout"],
  m1:["Courte victoire {dW} face {aL}","{W} s'impose d'un rien face {aL}","Victoire à l'arraché {dW}","{W} passe de justesse","Sur le fil, {W} dompte {L}","{W} sauve l'essentiel face {aL}"],
  m2:["Nette victoire {dW} face {aL}","{W} s'impose sans trembler","{W} maîtrise {L}","Succès solide {dW}","{W} règle son compte {aL}"],
  m3:["Démonstration {dW} : {L} en charrette","{W} sans pitié pour {L}","Correction pour {L}","{L} humilié par {W}","Carnage : {W} écrase {L}","{W} roule sur {L}"],
  nul0:["Zéro partout entre {A} et {B} : le public demande à être remboursé","Rien à voir entre {A} et {B}","{A} et {B} se neutralisent dans l'ennui","Match nul et vierge : les marchands de soupe font fortune"],
  nul:["{A} et {B} dos à dos","Match nul {s} : seuls les guérisseurs ont gagné","Partage des points entre {A} et {B}","Ni vainqueur ni vaincu entre {A} et {B}"],
  nulFou:["Festival de buts entre {A} et {B} !","{s} : les défenses sont restées au vestiaire","Match fou entre {A} et {B}"]
};
/* LABO : l'historique des confrontations entre deux clubs (« 3e confrontation : 2 victoires à 1 ») */
function histoDuel(S,A,B){const H=(S.hist||[]).filter(h=>(h.d===A.id&&h.e===B.id)||(h.d===B.id&&h.e===A.id));if(H.length<2)return null;
  let a=0,b=0,n=0;H.forEach(h=>{const sa=h.d===A.id?h.sc[0]:h.sc[1],sb=h.d===A.id?h.sc[1]:h.sc[0];if(sa>sb)a++;else if(sb>sa)b++;else n++});
  if(!a&&!b)return H.length+'e confrontation : que des nuls jusqu\'ici ('+H.length+').';const v=x=>x?pl(x,'victoire'):'aucune victoire';return H.length+'e confrontation : '+A.court+' '+v(a)+', '+B.court+' '+v(b)+(n?', '+pl(n,'nul')+'':'')+'.'}
/* LABO : ce que les choix de l'entraîneur ont changé pendant le match (une ligne par choix, + ou −) */
function choixComptes(S,res,i){const o=1-i,L=[],vw=S.teams[i===0?res.dom:res.ext]||null;const nt=k=>S.amicalMasque?'un plan tenu secret':typeof nomTacPour==='function'?nomTacPour(vw,k):(TACTIQUES[k]||{}).nom||k;
  /* 18/12 : le duel des plans vient du verdict unique (res.vp, voir verdictsPlan dans moteur.js) : jamais de contradiction d'une page à l'autre */
  const vp=typeof vpDe==='function'?vpDe(res,i):{contre:res.duel&&res.duel[i]?'pour':res.duel&&res.duel[o]?'contre':null,etat:'egal',f:1};
  {const n=nt(res.tactique[i]).toLowerCase(),p=vp.pc!=null?vp.pc:pctContre(vp.f); /* 18/12 (étape 4) : des tournures, le sens ne change pas */
    if(vp.contre==='pour')L.push(['+',remplir(choisir(S,'ccP',['Votre plan ({n}) a contré le leur : +{p} %.','Contre réussi : votre plan ({n}) a contré le leur, +{p} %.','Bien joué au tableau noir : votre plan ({n}) a contré le leur (+{p} %).','Votre plan ({n}) a contré le leur, et ça valait +{p} %.','La craie avait raison : votre plan ({n}) a contré le leur (+{p} %).','Votre plan ({n}) a contré le leur. Bonus : +{p} %.','Piège refermé : votre plan ({n}) a contré le leur (+{p} %).','Votre plan ({n}) a contré le leur ; vos joueurs ont pris +{p} %.']),{n,p})]);
    else if(vp.contre==='contre')L.push(['−',remplir(choisir(S,'ccC',['Leur plan a contré le vôtre ({n}).','Aïe : leur plan a contré le vôtre ({n}).','Pris à revers : leur plan a contré le vôtre ({n}).','Mauvaise pioche : leur plan a contré le vôtre ({n}).','Leur plan a contré le vôtre ({n}) : ça s\'est payé sur le terrain.','Leur plan a contré le vôtre ({n}). La craie était contre vous.','Le tableau noir a souri d\'en face : leur plan a contré le vôtre ({n}).','Leur plan a contré le vôtre ({n}), et leurs joueurs en ont profité.']),{n})])}
  if(vp.contre&&vp.etat!=='egal'&&vp.etat!==vp.contre)L.push([vp.etat==='pour'?'+':'−',typeof VP_TOTAL!=='undefined'?choisir(S,'ccT'+vp.etat,VP_TOTAL[vp.etat]):'Au total, '+(typeof VP_TXT!=='undefined'?VP_TXT[vp.etat]:'')+'.']);
  (res.ev||[]).filter(e=>(e.k==='miTemps'||e.k==='ballet')&&e.c===i).forEach(e=>L.push(['·',(e.k==='ballet'?'Le Ballet a changé de figure':'Votre plan de mi-temps est entré en jeu')+' : '+nt(e.t).toLowerCase()+'.']));
  (res.marques||[]).filter(m=>m.c===i&&!m.relais).forEach(m=>L.push([m.b?'−':'+','Votre marquage sur '+m.nom+' : '+(m.b?pl(m.b,'but')+' quand même.':m.occ?'aucun but, '+pl(m.occ,'occasion')+' seulement.':'il n\'a rien pu faire.')]));
  /* 29/12 : la cible n'était pas (ou plus) sur le terrain : la mission est passée à un autre */
  (res.reports||[]).filter(x=>x.c===i).slice(0,3).forEach(x=>L.push(['·',x.de+(x.parti?' a quitté le terrain':' ne débutait pas')+' : '+x.par+(x.k==='marque'?' a marqué ':x.k==='garde'?' a protégé ':' a visé ')+x.a+' à la place.']));
  /* LABO : le bonus à usage unique joué */
  {const k=res.bonus&&res.bonus[i];if(k&&typeof BONUS!=='undefined'&&BONUS[k]){const pr=(res.pre||[]).concat(res.ev||[]),x=pr.find(e=>e.c===i&&/^(sorcier|supporter)/.test(e.k));
    const ok=k==='sorcier'?(x&&x.k==='sorcier'?'+':'−'):k==='supporter'?(x&&x.k==='supporter'?'+':'−'):'+';
    L.push([ok,BONUS[k].nom+' : '+(k==='sorcier'?(x&&x.k==='sorcier'?x.v+' foudroyé avant le match.':x&&x.k==='sorcierRetour'?'l\'éclair est revenu sur '+x.v+'.':'raté.'):k==='supporter'?(x&&x.k==='supporter'?'match arrêté alors que vous meniez.':'il n\'a jamais trouvé le bon moment.'):'+12 % en attaque, −6 % en défense.')])}}
  const vises=(res.ev||[]).filter(e=>e.vise&&e.c===i&&['blesse','grave','mort'].includes(e.k));if(vises.length)L.push(['+',typeof GZV!=='undefined'&&GZV.visesC?remplir(choisir(S,'ccvises',GZV.visesC),{x:vises.map(e=>e.v).join(', ')}):'Vos ordres ont été suivis : '+vises.map(e=>e.v).join(', ')+' sorti'+(vises.length>1?'s':'')+'.']);
  (res.ev||[]).filter(e=>e.k==='garde'&&e.c===i).slice(0,1).forEach(e=>L.push(['+',typeof GZV!=='undefined'&&GZV.gardeC?remplir(choisir(S,'ccgarde',GZV.gardeC),{j:e.j,v:e.v}):'Votre garde du corps '+e.j+' a protégé '+e.v+'.']));
  if(res.plan&&res.plan[i]>1)L.push(['+','Votre stratège avait vu juste, et vous l\'avez suivi : +'+Math.round((res.plan[i]-1)*100)+' %.']);
  if(res.pot&&res.pot[i]){const st=res.st[i];L.push(st.scandale?['−','Le pot-de-vin a été découvert : scandale.']:['+','L\'arbitre acheté a fermé les yeux '+pl(st.aveugle||0,'fois')+'.'])}
  if(res.tac0&&TACTIQUES[res.tac0[i]]&&TACTIQUES[res.tac0[i]].secret&&!vp.contre)L.push(['·','Votre signature : '+TACTIQUES[res.tac0[i]].nom+'.']);
  else if(res.tactique&&res.tactique[i]!=='equilibre'&&!vp.contre)L.push([vp.etat==='pour'?'+':vp.etat==='contre'?'−':'·',typeof GZ_SANS_CONTRE!=='undefined'?remplir(choisir(S,'ccSC'+vp.etat,GZ_SANS_CONTRE[vp.etat]||GZ_SANS_CONTRE.egal),{p:nt(res.tactique[i]).toLowerCase()}):'Votre plan ('+nt(res.tactique[i]).toLowerCase()+') n\'a croisé ni parade ni proie.']); /* 21/12 : tournures variées */
  const st=res.st[i],so=res.st[o];
  const Vx=(k,o,def)=>typeof GZV!=='undefined'&&GZV[k]?remplir(choisir(S,'cc'+k,GZV[k]),o):def; /* 18/12 : tournures variées, mêmes débuts (« Consigne… », « Forme de vos titulaires… ») */
  {const ob={b:pl(st.blInfl,'adversaire sorti','adversaires sortis'),c:pl(st.jaunes+st.expuls,'carton')};
  if(res.consigne&&res.consigne[i]==='brutal')L.push([st.blInfl>st.jaunes+st.expuls?'+':st.blInfl+st.jaunes+st.expuls?'−':'·',Vx('consB',ob,'Consigne brutale : '+ob.b+', '+ob.c+' pour vous.')]);
  else if(res.consigne&&res.consigne[i]==='normal'&&(st.blInfl||st.jaunes||st.expuls))L.push(['·',Vx('consN',ob,'Consigne normale : '+ob.b+', '+ob.c+' pour vous.')]);
  else if(res.consigne&&res.consigne[i]==='prudent')L.push([st.blSubies?'·':'+',st.blSubies?Vx('consP1',{b:pl(st.blSubies,'blessé')},'Consigne prudente : '+pl(st.blSubies,'blessé')+' quand même chez vous.'):Vx('consP0',{},'Consigne prudente : aucun blessé chez vous.')])}
  if(res.etats&&res.etats[i]){const mal=(res.etatsMal&&res.etatsMal[i])||[],bons=res.etats[i].filter(e=>!mal.includes(e));
    if(bons.length)L.push(['+',Vx('compoBon',{x:bons.slice(0,3).join(', ')},'Votre composition : '+bons.slice(0,3).join(', ')+'.')]);if(mal.length)L.push(['−',Vx('compoMal',{x:mal.slice(0,2).join(', ')},'Point faible de la composition : '+mal.slice(0,2).join(', ')+'.')])}
  if(st.formeMoy!=null){const f=st.formeMoy,fo=res.st[o]&&res.st[o].formeMoy!=null?res.st[o].formeMoy:f; /* 22/12 (relecture) : « frais » ou « fatigués » se dit par rapport à la forme d'en face */
    const xF=gzFormeJour(res,i);
    const bas=f<50,moins=!bas&&f<=fo-10,haut=!moins&&f>=70&&f>=fo-2&&xF>=0;
    const perdu=res.score[i]<res.score[o]; /* après une défaite, on ne dit pas que le repos « a payé » */
    L.push([haut?'+':bas||moins?'−':'·',Vx('formeL',{f},'Forme de vos titulaires : '+f)+(haut&&perdu?', frais et dispos : ce n\'est pas là que le match s\'est perdu.':haut?', '+Vx('formeH',{},'l\'entraînement et le repos ont payé.'):bas?', '+Vx('formeB',{},'ils étaient fatigués (pensez au repos).'):moins?', nettement moins frais qu\'en face ('+fo+').':Vx('formeM',{},'.'))])}
  return L.slice(0,6)}
/* le bilan de casse du match, glissé discrètement sous la une */
function bilanCasse(res){const morts=res.ev.filter(e=>e.k==='mort'||e.sev==='mort').length;const bl=Math.max(0,(res.st[0].blSubies||0)+(res.st[1].blSubies||0)-morts);return{bl,morts}}
const CHAPOS=["Devant {n} spectateurs et autant de chopes, le match {A} – {B} a tenu ses promesses de violence.","{n} personnes s'étaient déplacées pour {A} – {B}. Certaines sont même restées jusqu'au bout.","Temps boueux, public nerveux, {n} spectateurs : tout était réuni pour {A} – {B}.","Sous une pluie de navets et devant {n} curieux, {A} recevait {B}.","Le vent soufflait de l'est, les paris de l'ouest : {n} spectateurs pour {A} – {B}.","On annonçait un choc, {n} spectateurs sont venus voir {A} – {B} de près.","{n} supporters, trois bardes et un ours dressé ont assisté à {A} – {B}.","Il faisait si froid que l'arbitre portait deux sifflets. {n} braves pour {A} – {B}."];
const BREVES=["Petites annonces : échange bouclier peu servi contre béquilles.","Météo : boue le matin, boue l'après-midi, éclaircies de boue en soirée.","Le syndicat des guérisseurs réclame une prime de pénibilité, et une pelle.","Rectificatif : l'arbitre de la semaine dernière n'était pas ivre, il était « pensif ».","Perdu : une dent, côté tribune nord. Forte valeur sentimentale.","La ligue rappelle que mordre reste interdit, sauf le samedi.","Courrier des lecteurs : « Moins de balle, plus de bagarre. » Signé : un orque.","Le vendeur de soupe précise que la balle retrouvée dans sa marmite sera facturée.","Sondage : 9 spectateurs sur 10 ne connaissent pas les règles. Le dixième est arbitre.","Objets trouvés : trois casques, un genou, une chope encore pleine.","L'imprimeur des cartons jaunes annonce une rupture de stock.","Un nain porte plainte : on l'aurait pris pour le ballon. Deux fois.","Le Bol de Bois, trophée de la ligue, a été vernis. Le vernisseur demande à être payé.","Rumeur : un gobelin aurait été vu en train de lire le règlement. Démenti immédiat.","Les elfes réclament des vestiaires avec miroirs. Les orques réclament des vestiaires.","Offre d'emploi : cherche ramasseur de balles, de dents et de morceaux divers.","La taverne du stade lance la chope « Prolongations » : trois litres, une paille.","Concours de pronostics : le gagnant a parié sur l'arbitre.","Un barde compose une ballade sur le dernier carton rouge. Elle dure quarante couplets.","Les supporters nains exigent des sièges plus bas. Les supporters elfes, des sièges plus loin des nains.","Le guérisseur de la ligue recherche son scalpel, oublié dans un joueur.","Fête du club : buffet à volonté. La sécurité rappelle que les joueurs adverses ne sont pas au buffet.","Avis aux spectateurs : il est interdit de lancer des chaises. Les tabourets restent tolérés.","Les elfes noirs nient avoir empoisonné la soupe. Personne ne leur a rien demandé.","Le président de la ligue rappelle que le ballon est en cuir, pas en gobelin."];

/* ---------- Construction d'un numéro ---------- */
function phraseEvt(S,res,e,prev){
  const A=S.teams[res.dom],B=S.teams[res.ext];const eq=e.c===0?A:B,ad=e.c===0?B:A;
  const o={j:e.j,v:e.v,f:e.f,p:e.p,e:eq.court,a:ad.court,da:deN(ad.court),de:deN(eq.court),n:e.n?pl(e.n,'match'):'',m:e.m+'e',t:e.secret?'une formation que personne ne reconnaît':planCache(S,eq)?'un autre plan, tenu secret':(typeof avecArticle==='function'?avecArticle((e.nt||'').toLowerCase()):(e.nt||'').toLowerCase())} /* 22/12 : « ce sera le pressing », pas « ce sera pressing » */;
  let cat=e.k;if(e.k==='but')cat=e.p?'butPasse':e.poste==='Cogneur'?'butCogneur':'but';
  if(e.jambe)cat=e.feu>=3?'jambeFeu':'jambe';
  if(e.demo)cat='demolisseur';if(e.demoRate)cat='demoRate_'+e.demoRate;
  let t=ph(S,cat,o);
  if(e.s){ // contexte du score
    const[a,b]=e.s;const nous=e.c===0?a:b,eux=e.c===0?b:a;const sc=a+'-'+b;let k;
    if(a+b===1)k='ctx_ouvre';else if(nous===eux)k='ctx_egalise';else if(nous===eux+1&&prev.nous===prev.eux)k=e.m>=70?'ctx_tardif':'ctx_avantage';else if(nous>eux)k='ctx_ecart';else k='ctx_reduit';
    t+=' '+ph(S,k,Object.assign(o,{s:sc}));
  }
  const fJ=typeof sexeDe==='function'&&sexeDe(S,e.j)==='f',eJ=fJ?'e':''; /* LABO 10/10 (t2) : « l' » désigne l'auteur du coup */
  if(e.vise&&['blesse','grave','mort'].includes(e.k))t+=' '+choisir(S,'evVise',['Rien d\'un accident : le banc avait désigné la cible.','Le contrat est rempli : la cible désignée quitte le terrain.','Un coup prémédité : les ordres venaient du banc.','Cible désignée, cible atteinte.','L\'entraîneur peut rayer un nom sur sa liste.','Le banc avait montré la cible du doigt ; le message est passé.','Une victime désignée : les ordres ont été suivis à la lettre.',(fJ?'Elle':'Il')+' '+(typeof sexeDe==='function'&&sexeDe(S,e.v)==='f'?'la':'le')+' cherchait depuis le coup d\'envoi.','Ce n\'était pas un hasard : la consigne venait du banc.']);
  if(e.susp)t+=' '+choisir(S,'evSusp',["C'est son troisième jaune de la saison : suspendu au prochain match.",'Troisième jaune de la saison : suspension au prochain match.','Trois jaunes cette saison, et donc une suspension pour le prochain match.','C\'est le troisième jaune de la saison : la tribune pour le prochain match.','Le carnet de l\'arbitre est formel : troisième jaune de la saison, suspension au prochain match.']);
  /* LABO : les rancunes et le supporter fou */
  if(e.ranc&&['blesse','grave','mort'].includes(e.k))t+=' '+(e.ranc.perso?choisir(S,'evRancP',[(fJ?'Elle':'Il')+' n\'avait pas oublié : '+e.v+' l\'avait envoyé'+eJ+' à l\'infirmerie. Dette réglée.','Une vieille dette : '+e.v+' l\'avait blessé'+eJ+(e.ranc.s?' en saison '+e.ranc.s:'')+'. C\'est réglé.','Ce n\'était pas un hasard : ces deux-là avaient un compte à régler.','Un vieux compte vient d\'être soldé entre '+e.j+' et '+e.v+'.','La rancune avait de la mémoire : '+e.v+' vient de payer l\'ardoise.']):choisir(S,'evRancC',['Tout le vestiaire attendait ce moment depuis la mort de '+(e.ranc.nom||'l\'un des leurs')+'.','On n\'oublie pas '+(e.ranc.nom||'les siens')+' : '+e.v+' l\'apprend à ses dépens.','Pour '+(e.ranc.nom||'les leurs')+', tout le vestiaire avait juré : '+e.v+' vient de régler la note.','Le souvenir de '+(e.ranc.nom||'l\'un des leurs')+' a guidé ce coup-là.']));
  if(e.k==='supporter'&&e.sup)t+=' Le score en reste là : '+e.sup[0]+' – '+e.sup[1]+'.';
  if(e.r)t+=' '+remplir(choisir(S,'remplacant',REMPLACANT),{r:e.r});else if(e.r===null&&['blesse','grave','mort'].includes(e.k))t+=' '+choisir(S,'personne',PERSONNE);
  return t;
}
function faitsDuMatch(res){
  const[a,b]=res.score;const W=a>b?0:a<b?1:-1;
  let min=[0,0],cur=[0,0],dernier=null;
  res.ev.forEach(e=>{if(e.s){cur=[e.s[0],e.s[1]];if(W>=0){const d=cur[W]-cur[1-W];if(d<min[W])min[W]=d}dernier=e}});
  const buteurs={};res.ev.forEach(e=>{if(e.s)buteurs[e.j+'|'+e.c]=(buteurs[e.j+'|'+e.c]||0)+1});
  const triple=Object.entries(buteurs).find(([k,n])=>n>=3);
  const blessures=res.ev.filter(e=>['blesse','grave','mort'].includes(e.k)).length;
  const rouges=res.ev.filter(e=>['rouge','rouge2'].includes(e.k)).length;
  return{W,marge:Math.abs(a-b),remontada:W>=0&&min[W]<=-1,tardif:W>=0&&Math.abs(a-b)===1&&dernier&&dernier.m>=70&&dernier.c===W,
    triple:triple?{nom:triple[0].split('|')[0],c:+triple[0].split('|')[1]}:null,blessures,rouges,mort:res.ev.find(e=>e.k==='mort'),
    surprise:W>=0&&res.rangs[W]>=res.rangs[1-W]+3};
}
function titreDe(S,res,f){
  const A=S.teams[res.dom],B=S.teams[res.ext];const[a,b]=res.score;
  const W=f.W===0?A:B,L=f.W===0?B:A;
  const o={A:A.court,B:B.court,W:W.court,L:L.court,dW:deN(W.court),dL:deN(L.court),aL:aN(L.court),s:a+' à '+b,n:f.rouges};
  let cat;
  if(f.mort){cat='mort';o.v=f.mort.v}
  else if(f.W<0){if(f.triple){cat='tripleNul';o.j=f.triple.nom}else cat=a===0?'nul0':a>=3?'nulFou':'nul'}
  else if(f.remontada)cat='remontada';
  else if(f.triple){o.j=f.triple.nom;cat=f.triple.c===f.W?'triple':'triplePerdu'}
  else if(f.tardif)cat='tardif';
  else if(f.surprise)cat='surprise';
  else if(f.rouges>=2)cat='rouges';
  else if(f.blessures>=3)cat='boucherie';
  else cat=f.marge===1?'m1':f.marge===2?'m2':'m3';
  return elide(remplir(typeof variante==='function'&&TITRES_COMPO[cat]?variante(S,'T'+cat,TITRES[cat],{['T'+cat]:TITRES_COMPO[cat]},.55):choisir(S,'T'+cat,TITRES[cat]),o));
}
const REMPLACANT=["{r} entre à sa place.","{r} quitte le banc pour le remplacer.","{r} enfile son casque et prend le relais.","On envoie {r} au charbon.","{r} entre, sans avoir eu le temps de finir sa saucisse.","{r} le remplace, un peu pâle.","Place à {r}, qui attendait son heure.","{r} saute la barrière et entre en jeu.","{r} prend la place encore tiède.","L'entraîneur fait signe à {r} : à toi de jouer."];
const PERSONNE=["Personne sur le banc pour le remplacer.","Le banc est vide : on joue à un de moins.","Aucun remplaçant disponible. On serre les rangs.","Plus personne sur le banc : il faudra finir en infériorité.","Le banc est désert, même le porteur d'eau refuse d'entrer.","On cherche un remplaçant. On n'en trouve pas."];
const VERDICTS={
  victoireDomine:["Une victoire volée, et c'est très bien comme ça : vous avez subi plus que joué.","Le hold-up parfait. Votre défense a plié sans rompre, et la chance a fait le reste.","Trois points sans la manière. Les puristes grincent, la caisse sourit.","Vous avez souffert, mais vous avez gagné. Dans cet ordre-là.","Ils ont eu le ballon, vous avez eu les points. Chacun ses priorités."],
  victoire:["Une victoire méritée, construite match après match à l'entraînement.","Rien à redire, vous étiez au-dessus.","Trois points mérités, sans trembler plus que de raison.","Une victoire propre, ou presque : c'est déjà beaucoup ici.","Vous avez fait le travail. Le reste, c'est pour la gazette."],
  victoireLarge:["Une démonstration. Vos adversaires repartent avec un complexe d'infériorité et quelques dents en moins.","Le genre de match qu'on raconte aux petits-enfants, en exagérant à peine.","Une leçon. Vos adversaires ont pris des notes, et des coups.","Le tableau d'affichage a manqué de craie.","Une fessée, une vraie, de celles qui laissent des traces sur le classement."],
  nul:["Un nul qui ne dit pas grand-chose, sinon que les deux équipes se valaient ce jour-là.","Un point chacun. Personne n'est content, ce qui est souvent signe de justice.","Match équilibré : un résultat logique, un peu frustrant.","Deux équipes qui se neutralisent : un point chacun, et des bleus pour tout le monde.","Ni vainqueur ni vaincu, juste beaucoup de boue sur les maillots.","Partage des points. Le genre de match qu'on oublie, sauf les genoux."],
  defaiteDomine:["Vous avez eu le jeu, ils ont eu le score. Le Wood Bowl est injuste, c'est pour ça qu'on l'aime.","Défaite cruelle : vous méritiez mieux, mais la balle n'a pas voulu entrer.","Vous avez tout fait, sauf marquer. C'est malheureusement la partie qui compte.","Le hold-up, mais à l'envers : vous étiez la banque."],
  defaite:["Une défaite logique : ils étaient plus forts aujourd'hui.","Pas de honte, mais pas grand-chose à sauver non plus.","Ils ont fait le match, vous l'avez regardé.","Une défaite sans appel, mais sans drame. On range les crampons et on recommence.","Ils avaient un temps d'avance, et ils l'ont gardé.","Pas votre jour. Ça arrive, même aux meilleurs, et aussi à vous."],
  defaiteLarge:["Une raclée. Il faudra revoir beaucoup de choses, à commencer par la défense.","On a vu des naufrages plus discrets. Repos général conseillé."]
};
/* 18/12 (MAJ inter saison 1-2) : les tournures du duel des plans, rangées par VERDICT (res.vp) : G = votre plan a pesé plus lourd et vous contriez,
   P = l'inverse, Gs/Ps = plus lourd sans contre, Gm/Pm = plus lourd malgré le contre d'en face, N = égalité */
const GZ_PLAN={
  tacG:["{va} a pris le dessus sur {lb} : bonus de {p} % pour vous.","Bien vu : {va} a désarmé {lb}.","Pas de réponse en face : {lb} n'a rien pu contre {va}.","Sur le tableau noir, {va} a mangé {lb} tout cru (+{p} %).","{lb} est tombé pile dans le piège de {va}.","{va} contre {lb} : la craie a parlé, et elle parlait pour vous.","Leçon de tactique : {va} a fait de {lb} une bouillie (+{p} %).","On aurait dit que {va} avait été dessiné exprès pour battre {lb}."],
  tacP:["{lb} a contré {va} : avantage pour eux.","Pas de chance : {va} a croisé {lb}, son pire ennemi.","Mauvaise pioche : {lb} avait tout pour battre {va}.","{va} s'est fracassé sur {lb}, comme une chope sur un crâne de nain.","{lb} a lu {va} comme un livre d'images. Avantage pour eux.","Le tableau noir a tranché : {lb} battait {va}.","Leur entraîneur a souri en voyant {va} : {lb} était fait pour ça.","{va} contre {lb}, c'était la souris contre le chat. Vous étiez la souris."],
  tacGs:["Personne n'a contré personne, mais {va} servait mieux vos joueurs que {lb} les leurs.","Pas de contre, mais {va} tirait mieux parti de vos joueurs : avantage pour vous.","{va} et {lb} ne se battaient pas ; le vôtre, simplement, allait mieux à votre équipe.","Duel de plans sans contre, mais à la pesée, {va} l'emporte sur {lb}.","{va} n'a rien contré, il a juste mieux servi votre équipe que {lb} la leur."],
  tacPs:["Personne n'a contré personne, mais {lb} servait mieux leurs joueurs que {va} les vôtres.","Pas de contre, mais {lb} collait mieux à leur équipe : avantage pour eux.","{va} n'a pas été contré ; il a juste moins bien servi vos joueurs que {lb} les leurs.","À la pesée, {lb} l'emporte sur {va}, sans même avoir eu besoin de le contrer.","Leur plan allait mieux à leur équipe que le vôtre à la vôtre. Pas de contre, juste un meilleur costume."],
  tacGm:["{lb} contrait {va}, mais votre plan servait si bien vos joueurs qu'au total, il a pesé plus lourd.","Ils vous contraient ({lb}), et pourtant {va} a pesé plus lourd au bout du compte.","Contré, et quand même gagnant : {va} portait vos joueurs mieux que {lb} ne les gênait.","{lb} avait la parade, mais {va} avait les épaules : au total, avantage pour vous."],
  tacPm:["{va} contrait {lb}, mais leur plan servait si bien leurs joueurs qu'au total, il a pesé plus lourd.","Vous les contriez, et pourtant {lb} a pesé plus lourd au bout du compte.","Le contre était pour vous ({va}), mais {lb} portait leurs joueurs mieux que vous ne les gêniez : au total, avantage pour eux.","Vous aviez la parade ; eux avaient les épaules. Au total, {lb} a pesé plus lourd que {va}."],
  tacN:["Plans de jeu : {a} pour vous, {b} pour eux. Aucun des deux n'a pris l'ascendant.","{va} contre {lb} : match nul sur le tableau noir.","{a} d'un côté, {b} de l'autre : les deux plans se sont regardés en chiens de faïence.","Ni {va} ni {lb} n'a fait la différence.","Duel de plans sans vainqueur : {a} contre {b}.","{va} et {lb} se sont neutralisés : tout s'est joué ailleurs.","Sur l'ardoise, égalité parfaite entre {va} et {lb}.","Les deux entraîneurs ont griffonné, aucun n'a gagné la bataille de la craie."]};
/* 22/12 (relecture) : la forme du jour telle que la lit la page « Pourquoi ? » (> 0 : à votre avantage) : on ne dit « frais » que si elle ne dit pas le contraire */
function gzFormeJour(res,i){try{const F=res.facteurs,lg=z=>z?.5*(Math.log(z.a)+Math.log(z.d)):0;return F&&F[i]&&F[1-i]?lg(F[i].forme)-lg(F[1-i].forme):0}catch(e){return 0}}
function analyse(S,res,x){
  const i=res.dom===(x.moi||0)?0:1,o=1-i;const st=res.st[i],so=res.st[o];const L=[];
  const KL=[],tag=k=>{while(KL.length<L.length)KL.push(k)};const nous=res.score[i],eux=res.score[o];const ra=res.rapport[i],rd=res.rapport[o];
  const dom=st.occ-so.occ;
  let v;if(nous>eux)v=nous-eux>=3?'victoireLarge':dom<=-2?'victoireDomine':'victoire';else if(nous<eux)v=eux-nous>=3?'defaiteLarge':dom>=2?'defaiteDomine':'defaite';else v='nul';
  L.push(choisir(S,'V'+v,VERDICTS[v]));tag('verdict');
  // attaque et défense
  /* 22/12 (relecture) : attaque et défense sont jugées sur ce qui s'est PASSÉ (occasions des deux camps, buts marqués), plus sur le rapport de forces d'avant-match :
     « des trous partout » veut au moins 3 occasions, nettement plus qu'en face, et un but ; « rien ne passait » veut zéro but. */
  const oN=st.occ||0,oE=so.occ||0;
  const kA=(oN>=3&&nous>=1&&(oN>=oE+2||(oN>=5&&oN>oE)))?'att+':(nous===0&&(oN<=1||oE>=oN+2))?'att-':'att=';
  const kD=(oE>=3&&eux>=1&&(oE>=oN+2||(oE>=5&&oE>oN)))?'def-':(eux===0&&(oE<=1||oN>=oE+2))?'def+':'def=';
  const att=kA==='att+'?choisir(S,'att+',["Votre attaque a pris le dessus sur leur défense ({o}).","Vos porteurs de balle ont trouvé des trous partout : {o}.","Devant, ça a fonctionné : {o}."]):kA==='att-'?choisir(S,'att-',["Votre attaque a buté sur leur mur : seulement {o}.","Vos porteurs de balle ont tourné en rond face à leur défense ({o}).","Peu de danger créé : {o}, c'est maigre."]):choisir(S,'att=',["Votre attaque et leur défense se sont neutralisées ({o}).","Duel équilibré entre votre attaque et leur défense : {o}."]);
  L.push(remplir(att,{o:pl(st.occ,'occasion')}));tag('att');
  const def=kD==='def-'?choisir(S,'def-',["Derrière, ça a craqué : ils ont eu {o}.","Leur attaque a débordé votre défense, {o} à la clé.","Votre défense a pris l'eau : {o}."]):kD==='def+'?choisir(S,'def+',["Votre défense a tenu bon : {o} seulement.","Vos cogneurs ont fermé la boutique ({o}).","Rien ne passait derrière : {o}."]):choisir(S,'def=',["Leur attaque et votre défense se sont rendu coup pour coup ({o}).","Défense correcte, sans plus : {o}."]);
  L.push(remplir(def,{o:pl(so.occ,'occasion')}));tag('def');
  // postes
  const po=st.postes;const compo=(po.Pilier?pl(po.Pilier,'pilier')+', ':'')+(po.Magicien?pl(po.Magicien,'magicien')+', ':'')+pl(po.Cogneur,'cogneur')+', '+pl(po.Coureur,'coureur')+', '+pl(po.Passeur,'passeur');
  const VA=(k,o,def)=>typeof GZV!=='undefined'&&GZV[k]?remplir(choisir(S,'an'+k,GZV[k]),o):def;
  if(res.etatsMal[i].length){const e=res.etatsMal[i].map(n=>'« '+n+' »').join(' et ');L.push(VA('desequi',{c:compo,e},'Composition déséquilibrée ('+compo+') : '+e+' vous a coûté cher.'))}
  else if(res.etats[i].length)L.push(choisir(S,'etats',["Vos titulaires ({c}) ont profité de : {e}.","Avec {c}, vous aviez {e} en votre faveur.","Composition : {c}. États actifs : {e}."]).replace('{c}',compo).replace('{e}',res.etats[i].join(', ')));
  else L.push(VA('sansEtat',{c:compo},'Composition : '+compo+', sans état d\'équipe particulier.'));tag('compo');
  if(res.etats[o].length&&R()<.7)L.push(VA('enFace',{e:res.etats[o].join(', ')},'En face, ils jouaient avec : '+res.etats[o].join(', ')+'.'));tag('compoAdv');
  // forme
  if(st.formeMoy<48)L.push(choisir(S,'fat',GZV.fat).replace('{f}',st.formeMoy)); /* 18/12 : plus de tournures (GZV) */
  else if(st.formeMoy>=75&&nous>=eux&&so.formeMoy!=null&&st.formeMoy>=so.formeMoy+5&&gzFormeJour(res,i)>=0&&R()<.6)L.push(choisir(S,'frais',GZV.frais).replace('{f}',st.formeMoy));
  tag('forme');
  if(res.stag[i])L.push('Faute de joueurs valides, vous avez aligné '+pl(res.stag[i],'stagiaire')+'. '+choisir(S,'stag',['Ils ont fait ce qu\'ils ont pu, c\'est-à-dire pas grand-chose.','Ils ont surtout appris à quoi ressemble une civière.','On leur a expliqué les règles à la mi-temps.','Ils ont couru partout, parfois dans le bon sens.','Ils garderont un souvenir ému de ce match. Et quelques bleus.']));
  tag('stag');
  // consigne
  const c=res.consigne[i];const cart=pl(st.jaunes,'jaune')+' et '+pl(st.expuls,'rouge');
  if(c==='brutal')L.push(choisir(S,'brut',["Consigne brutale : {b} hors de combat en face, pour {c} chez vous.","Vous avez joué les bouchers : {b} sorti(s) en face, {c} reçus.","La manière forte : {b} en face, et {c} pour vous."]).replace('{b}',pl(st.blInfl,'adversaire')).replace('{c}',cart));
  else if(c==='prudent')L.push(VA('prudent',{b:pl(st.blSubies,'blessé')},'Consigne prudente : '+pl(st.blSubies,'blessé')+' dans vos rangs, au prix d\'une attaque plus timide.'));
  else if(st.jaunes||st.expuls)L.push(VA('discipline',{c:cart},'Discipline : '+cart+' contre vous.'));
  tag('consigne');
  // plan de jeu
  if(res.tactique){const vw=S.teams[x.moi||0],cacheO=planCache(S,S.teams[i===0?res.ext:res.dom]),T0=res.tac0||res.tactique /* 22/12 (relecture) : le plan du coup d'envoi, comme au tableau noir (avant : celui d'après la mi-temps, et les deux pages ne nommaient pas le même) */,tn=(S.amicalMasque?'un plan tenu secret':nomTacPour(vw,T0[i])).toLowerCase(),to=(cacheO?'un plan tenu secret':nomTacPour(vw,T0[o])).toLowerCase(); /* LABO 10/10 (t2) : en ligue, jamais le plan d'un club ami */
    /* noms des plans avec le bon déterminant : « votre lecture du jeu », « leur chaos », « vos cousins ennemis »… */
    const poss=(n,mien)=>{const v=mien?'votre':'leur',m=n.match(/^(le|la|un|une) (.*)$/)||n.match(/^(l')(.*)$/);if(n==='équilibré')return v+' plan équilibré';if(/^les /.test(n))return v+' plan des '+n.slice(4);return v+' '+(m?m[2]:n)};
    const va=planMasc(tn,'votre'),lb=cacheO?'leur plan':planMasc(to,'leur'),maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
    const rem=t=>maj(t.replace(/\{va\}/g,va).replace(/\{lb\}/g,lb).replace(/\{a\}/g,tn).replace(/\{b\}/g,to));
    /* 18/12 : une seule source de vérité (res.vp) ; les tournures varient, le sens jamais */
    const vp=typeof vpDe==='function'?vpDe(res,i):{etat:res.duel[i]?'pour':res.duel[o]?'contre':'egal',contre:res.duel[i]?'pour':res.duel[o]?'contre':null,f:1};
    const cat=vp.etat==='egal'?'tacN':vp.contre===vp.etat?(vp.etat==='pour'?'tacG':'tacP'):vp.contre?(vp.etat==='pour'?'tacGm':'tacPm'):(vp.etat==='pour'?'tacGs':'tacPs');
    if(cat!=='tacN'||res.tactique[i]!=='equilibre'||res.tactique[o]!=='equilibre')L.push(rem(choisir(S,cat,GZ_PLAN[cat]).replace(/\{p\}/g,vp.pc!=null?vp.pc:pctContre(vp.f))));}
  tag('plan');
  // stratège
  const r=x.rapStrat;
  if(r){
    const bon=r.humain||r.prediction===r.reel; /* face à un humain, le stratège ne prédit rien */
    if(r.suivi&&r.fiable)L.push('Votre stratège avait vu juste et vous l\'avez écouté : +'+K.plan[r.niv+1]+' % sur le terrain.');
    else if(r.suivi&&!r.fiable)L.push('Vous avez suivi votre stratège, mais il s\'était trompé'+(bon?'':' : ils ont joué '+r.reel+' et non '+r.prediction)+'. Aucun bonus.');
    else if(!r.suivi&&r.fiable)L.push('Votre stratège conseillait de jouer '+r.conseil+' et il avait raison. Vous avez laissé un petit bonus sur la table.');
    else L.push('Vous avez ignoré votre stratège, et vous avez bien fait : son rapport était à côté de la plaque.');
  }
  tag('strat');
  // marquage
  res.marques.forEach(m=>{if(m.relais)return; /* 29/12 : les relais sont dits dans « vos choix » */
    if(m.c===i)L.push(m.b?m.nom+' a échappé à votre marquage : '+pl(m.b,'but')+' quand même.':choisir(S,'marqOk',["Le marquage de {n} a tenu : pas un but de sa part.","{n} a passé le match avec un de vos joueurs collé à ses basques. Muet.","Bien vu : {n}, marqué de près, n'a rien pu faire."]).replace('{n}',m.nom));
    else L.push(typeof GZV!=='undefined'&&GZV.marqueSubi?remplir(choisir(S,m.b?'anmarqB':'anmarq',m.b?GZV.marqueSubiB:GZV.marqueSubi),{n:m.nom}):m.nom+' était marqué de près par l\'adversaire'+(m.b?', mais a marqué quand même.':' et n\'a rien pu faire.'));
  });
  tag('marque');
  // arbitre
  if(st.scandale)L.push('Votre pot-de-vin a été découvert : arbitre remplacé, amende, et argent perdu.');
  else if(res.pot[i])L.push(st.aveugle?'L\'arbitre acheté vous a rendu service '+pl(st.aveugle,'fois','fois')+(st.penalty?', pénalité comprise.':'.'):'Pot-de-vin perdu : l\'arbitre n\'a rien eu à ignorer.');
  if(res.pot[o]&&so.aveugle&&!so.scandale)L.push('Méfiance : l\'arbitre semblait très ami avec vos adversaires.');
  tag('arbitre');L.k=KL;L.sens={att:kA,def:kD}; /* 22/12 : le sens des lignes d'attaque et de défense (g.analyseSens), vérifié par test_gazette_sens */ /* LABO 10/10 (t5) : la nature de chaque ligne (g.analyseK), pour ne pas répéter dans « Pourquoi ? » ce qui y est déjà dit */
  return L;
}
const COMMENTS={10:['Monstrueux','Intenable','Légendaire'],8.5:['Le patron','Tout bon','Héroïque','Impérial'],7:['Solide','Précieux','Efficace','Utile'],5.5:['Correct','Discret','Appliqué','Honnête','Sans plus'],4:['Transparent','Dans le dur','Fébrile','Hors du coup'],0:['Naufrage','Catastrophique','À oublier','Coupable']};
function commentaire(j){const x=j.perf||{};if(x.mort)return'Paix à son âme';if(x.cr)return'Expulsé';if(x.bl)return'Sorti sur civière';if(x.b>=2)return pl(x.b,'but')+', '+pick(['un régal','quel finisseur','insatiable']);if(x.sort>=2)return pl(x.sort,'victime')+', '+pick(['terrifiant','un vrai boucher','sans pitié']);if((x.prot||0)+(x.protP||0)>=2)return pl((x.prot||0)+(x.protP||0),'protection')+', '+pick(['un rempart','un mur','une armoire']);
  const n=j.note;const k=n>=9.5?10:n>=8.5?8.5:n>=7?7:n>=5.5?5.5:n>=4?4:0;return pick(COMMENTS[k])}
function resume(S,res){
  const A=S.teams[res.dom],B=S.teams[res.ext];const f=faitsDuMatch(res);let t=A.court+' '+res.score[0]+' – '+res.score[1]+' '+B.court+'.';
  const W=f.W===0?A:B;
  /* 18/12 : beaucoup plus de tournures (GZV, gazette2.js), et le dernier but raconté selon l'écart au score */
  const V=typeof GZV!=='undefined'?GZV:null;
  if(f.mort)t+=' '+choisir(S,'rmort',V?V.rmort:['{v} y a laissé la vie.']).replace('{v}',f.mort.v);
  else if(f.triple)t+=' '+choisir(S,'rtriple',V?V.rtriple:['Triplé de {j}.']).replace('{j}',f.triple.nom);
  else if(f.remontada)t+=' '+choisir(S,'rremo',V?V.rremo:['{c} revient de loin.']).replace('{c}',W.court);
  else if(f.rouges>=2)t+=' '+choisir(S,'rrouge',V?V.rrouge:['{n}.']).replace('{n}',pl(f.rouges,'carton rouge','cartons rouges').replace(/^./,x=>x.toUpperCase()));
  else{const g=res.ev.find(e=>e.k==='grave');const b=res.ev.filter(e=>e.s).pop();const bW=res.ev.filter(e=>e.s&&e.c===f.W).pop()||b; /* 22/12 : le dernier but du VAINQUEUR pour « a fait la différence » */const ec=Math.abs(res.score[0]-res.score[1]);
    if(g)t+=' '+choisir(S,'rgrave',V?V.rgrave:['{v} gravement blessé.']).replace('{v}',g.v);
    else if(b&&V){const k=ec>=3?'rbutLarge':ec===1?'rbutSerre':ec===0?'rbutNul':null;
      t+=' '+(k&&R()<.5?choisir(S,k,V[k]).replace('{w}',W.court).replace('{j}',(k==='rbutNul'?b:bW).j):choisir(S,'rbutA',V.rbutA).replace('{j}',b.j)+choisir(S,'rbutB',V.rbutB))}
    else if(b)t+=' But décisif de '+b.j+'.';else t+=' '+choisir(S,'rzero',V?V.rzero:['Pas un but.'])}
  return elide(t);
}
/* LABO : les moments des signatures, racontés */
/* LABO : le tournant du match, une phrase sur ce qui a fait la différence (choix de l'entraîneur d'abord, puis signatures) */
const TOURNANT_CHOIX=['duel','plan','consigne','forme','marque','etats','strat','bonus','effectif','philo','styles'];
function tournantDe(S,res,i,pq){if(!pq)return null;
  const poids=f=>Math.abs(f.pts)*(f.c==='etats'?.6:1);const best=(pq.fac||[]).filter(f=>TOURNANT_CHOIX.includes(f.c)).sort((a,b)=>poids(b)-poids(a))[0];
  const SG=(res.sig||[]).filter(x=>!['gadgets','bombeRate','chamaille'].includes(x.k)),mien=SG.filter(x=>x.c===i),leur=SG.filter(x=>x.c!==i);
  const ph=x=>{const R0=R,M0=S.memo?JSON.stringify(S.memo):null,MC0=S.memoC?JSON.stringify(S.memoC):null;R=graine((res.score[0]*31+res.score[1]*7+(x.m||0)*13+S.jour*101+S.saison*1009)>>>0);try{return phraseSig(S,res,x)}catch(e){return''}finally{R=R0;if(M0!==null)S.memo=JSON.parse(M0);else delete S.memo;if(MC0!==null)S.memoC=JSON.parse(MC0);else delete S.memoC}};
  let t,tag,pour;
  if(best&&poids(best)>=8){t=best.t;pour=best.pts>0;tag=(pour?'+':'−')+Math.abs(best.pts)+' chances de victoire sur 100 · '+best.nom.toLowerCase()}
  else if(mien.length&&ph(mien[mien.length-1])){t=ph(mien[mien.length-1]);pour=true;tag='Votre signature'}
  else if(leur.length&&ph(leur[leur.length-1])){t=ph(leur[leur.length-1]);pour=false;tag='Leur signature'}
  else if(best||(pq.fac||[]).length){ /* LABO 10/10 (t5) : faute de choix qui pèse, le fait le plus lourd (un « −3 » ne fait pas un tournant quand le talent pèse −12) */
    const top=(pq.fac||[]).slice().sort((a,b)=>Math.abs(b.pts)-Math.abs(a.pts))[0],f=best&&(!top||Math.abs(best.pts)>=Math.abs(top.pts)/2)?best:top;
    t=f.t;pour=f.pts>0;tag=(pour?'+':'−')+Math.abs(f.pts)+' chances de victoire sur 100 · '+f.nom.toLowerCase()}
  else return{t:pq.verdict,tag:'Le verdict',pour:pq.r!=='d',verdict:null,lecon:pq.r==='d'&&pq.lecon&&!/^L'écart de talent/.test(pq.lecon)?pq.lecon:null};
  const lec=pq.r==='d'&&pq.lecon&&!/^L'écart de talent/.test(pq.lecon)?pq.lecon:null;return{t,tag,pour,verdict:pq.verdict,lecon:lec}}
/* LABO 10/10 (t2) : en ligue, les moments de signature d'un club ami se racontent sans nommer son plan */
const MASQUE_SIG=[[/Le Chaos de /g,'La folie de '],[/[Ll]e grand bazar de /g,m=>m[0]==='L'?'La folie de ':'la folie de '],[/le bazar de /g,'la folie de '],[/Le Bélier de /g,'La charge de '],[/charge du Bélier de /g,'charge de '],
  [/Le verrou de /g,'La défense de '],[/le verrou tient/g,'la défense tient'],[/le commando de /g,'l\'équipe de '],[/le blitz est lancé/g,'la riposte est lancée'],[/le septième homme (est entré en jeu|fait des siennes)/g,'le public $1'],
  [/Les danseurs de /g,'Les joueurs de '],[/Le ballet reprend\./g,'Le jeu reprend.'],[/meute de /g,'bande de ']];
function phraseSig(S,res,x){const T=S.teams[x.c===0?res.dom:res.ext],U=S.teams[x.c===0?res.ext:res.dom];
  if(x.k==='balletLu'&&planCache(S,U))x=Object.assign({},x,{t:'plan adverse'});
  let t=phraseSig0(S,res,x);if(typeof t==='string'&&S.multi&&planCache(S,T))MASQUE_SIG.forEach(([a,b])=>{t=t.replace(a,b)});return t}
function phraseSig0(S,res,x){const T=S.teams[x.c===0?res.dom:res.ext],c=T.court,j=x.j||'',v=x.v||'';
  switch(x.k){
    case'gadgets':return choisir(S,'sgad',['{c} ouvre sa boîte à malices : {t}.','Dans le sac de {c}, ce soir : {t}.','{c} a apporté ses jouets : {t}.']).replace('{c}',c).replace('{t}',x.t.toLowerCase());
    case'chaos':return x.v>=5?choisir(S,'schaos+',['Le Chaos de {c} tourne bien : tout leur réussit (+{v} %).','Jour de chance pour le grand bazar de {c} (+{v} %).']).replace('{c}',c).replace('{v}',x.v):x.v<0?choisir(S,'schaos-',['Le Chaos de {c} tourne mal : rien ne va ({v} %).','Le grand bazar de {c} part dans tous les sens ({v} %).']).replace('{c}',c).replace('{v}',x.v):'Le Chaos de '+c+' reste sage, pour une fois.';
    case'marqColle':return choisir(S,'smcolle',['{j} colle {v} comme son ombre, ce soir.','{v} a trouvé {j} dans ses pattes toute la soirée.','Mission du jour pour {j} : ne pas lâcher {v} d\'une semelle.']).replace('{j}',j).replace('{v}',v);
    case'marqCogne':return choisir(S,'smcogne',['{j} est chargé de {v}. Pas pour lui faire des guillis.','{j} marque {v} à sa façon : avec les coudes.','Consigne simple pour {j} : {v}, et cogner.']).replace('{j}',j).replace('{v}',v);
    case'marqCogneBless':return x.mort?choisir(S,'smcm',['{j} avait {v} pour mission. Il l\'a remplie jusqu\'au bout, et au-delà.']).replace('{j}',j).replace('{v}',v):choisir(S,'smcb',['{j} finit par avoir {v} : la star sort sur une civière.','À force de cogner, {j} envoie {v} à l\'infirmerie.','{v} ne se relève pas du marquage de {j}.']).replace('{j}',j).replace('{v}',v);
    case'intimide':return choisir(S,'sintim',['{j} a fixé {v} droit dans les yeux au coup d\'envoi. {v} ne s\'en est jamais remis.','Un regard de {j}, et {v} a joué tout le match en tremblant.','{v} a passé la soirée à surveiller {j} du coin de l\'œil, et à oublier le reste.']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'marqRelais':return choisir(S,x.deb?'smrel0':'smrel',x.deb?['{w} ne débute pas ? Peu importe : {j} s\'occupe de {v}.','Pas de {w} au coup d\'envoi. {j} se rabat sur {v}.']:['Plus de {w} à surveiller : {j} change de client et colle {v}.','{w} n\'est plus là. {j} cherche du regard, et trouve {v}.']).replace('{w}',x.w).replace('{j}',j).replace('{v}',v);
    case'marqLibre':return choisir(S,'smlib',['Plus personne à marquer : {j} retourne au jeu.','Sa cible partie, {j} est libre de jouer.']).replace('{j}',j);
    case'insaisissable':return choisir(S,'sinsai',['{j} glisse entre les doigts de son marqueur : impossible à suivre.','Le marquage sur {j} ? Il n\'a jamais tenu.']).replace('{j}',j);
    /* 17/12 (étape 2) : les six nouvelles signatures (sans jamais nommer le plan : en ligue, celui d'un ami reste secret) */
    case'pelote':return choisir(S,'spel',['{c} fait tourner le ballon comme une pelote de laine : l\'adversaire court après.','Passe, passe, repasse : {c} garde le cuir et fait tirer la langue à l\'adversaire.','Chez {c}, ce soir, le ballon ne touche presque jamais l\'herbe.','{c} tricote au milieu du terrain. L\'adversaire, lui, s\'essouffle.','On attend toujours le premier tir de {c}, mais quel joli mouvement de passes !','{c} se fait des passes comme au mini-golf : courtes, précises, interminables.','Le ballon fait le tour de toute l\'équipe de {c} avant de repartir. L\'adversaire a le tournis.','{c} joue à « passe-moi le sel » avec le ballon. L\'adversaire n\'est jamais invité à table.','Chez {c}, on se passe le cuir comme une patate chaude, mais personne ne se brûle.','{c} confisque le ballon. L\'adversaire envisage de porter plainte.']).replace(/\{c\}/g,c);
    case'feinte':return choisir(S,'sfei',['À la pause, {c} retire le masque : fini de reculer, les coureurs sont lâchés.','Une mi-temps à jouer les murs, et soudain {c} attaque de partout. L\'adversaire n\'y avait vu que du feu.','{c} a fait semblant de défendre pendant quarante minutes. Maintenant, ça court.','Surprise au retour des vestiaires : {c} n\'avait jamais eu l\'intention de défendre.']).replace(/\{c\}/g,c);
    case'capBrassard':return choisir(S,'scapb',['{j} enfile le brassard et rassemble les siens au rond central.','Le plus ancien du vestiaire, {j}, porte le brassard ce soir.','{j} a le brassard au bras et le regard des grands soirs.','Avant le coup d\'envoi, {j} serre la main de chacun : capitaine.']).replace(/\{j\}/g,j);
    case'capCri':return choisir(S,'scapc',['Menés, les joueurs baissent la tête… {j} les rassemble d\'un cri : on y retourne !','{j} frappe dans ses mains : « Ce n\'est pas fini ! » Tout le monde se remet à courir.','Le capitaine {j} hurle quelque chose d\'irrépétable. Ça a l\'air de marcher.','{j} remonte les manches de toute l\'équipe, à la voix.']).replace(/\{j\}/g,j);
    case'capRouge':return choisir(S,'scapr',['Le capitaine {j} prend le rouge : {c} perd sa boussole en même temps que son brassard.','{j}, capitaine, file au vestiaire avant tout le monde. Ses coéquipiers se regardent : qui crie, maintenant ?','Expulsé, le capitaine {j} ! Le brassard reste sur le banc, orphelin.','Carton rouge pour {j} : {c} vient de perdre sa voix.']).replace(/\{j\}/g,j).replace(/\{c\}/g,c); /* 21/12 */
    case'capSorti':return choisir(S,'scaps',['Le capitaine {j} sort sur civière : le brassard passe de main en main, personne n\'en veut.','Sans {j}, son capitaine, {c} a l\'air d\'un troupeau sans berger.','{j} quitte le terrain, et toute la confiance de {c} s\'en va avec.','Coup dur pour {c} : son capitaine {j} est à l\'infirmerie.']).replace(/\{j\}/g,j).replace(/\{c\}/g,c);
    case'bancChante':return choisir(S,'sbanc',['Sur le banc de {c}, les remplaçants ont sorti les tambours : ça chante dès l\'échauffement.','Le banc de {c} entonne « Allez les petits ! » : les titulaires pressent comme des fous.','On n\'entend que lui : le banc de {c} chante, frappe et encourage.','Les remplaçants de {c} donnent de la voix. Pourvu qu\'on les fasse entrer…','{c} a la meilleure chorale du championnat : ses remplaçants.','Le banc de {c} a apporté des casseroles : ça tape en rythme et ça déconcentre.','Les remplaçants de {c} chantent faux, mais fort. Très fort.','Ambiance de taverne sur le banc de {c} : on chante, on trinque à l\'eau, on encourage.','Le banc de {c} lance un chant de guerre en trois couplets. L\'adversaire n\'en connaissait aucun.','Chorale improvisée sur le banc de {c} : les titulaires courent plus vite pour ne plus l\'entendre.','Le banc de {c} entonne la complainte du pilier. Les titulaires redoublent d\'efforts.']).replace(/\{c\}/g,c);
    case'catapulteBut':return choisir(S,'scatb',['{j} attrape {v} par la ceinture : un lancer par-dessus la mêlée, et but ! Le public n\'en croit pas ses yeux.','Décollage ! {v}, lancé par {j}, survole trois défenseurs et marque.','{j} fait tourner {v} comme une fronde… et {v} atterrit dans l\'en-but. Le règlement ne dit rien contre.','{v} a pris l\'avion {j} : aller simple pour l\'en-but.','{j} empoigne {v} comme un sac d\'avoine et l\'expédie dans l\'en-but : but ! Les arbitres consultent le règlement, en vain.','Vol plané de {v}, propulsé par {j} : atterrissage parfait, ballon aplati, but.','{j} prend son élan, {v} prend l\'air, l\'adversaire prend un but.','Lancer de {v} par {j} : trajectoire parfaite, réception dans l\'en-but. Les juges donnent 9,5.','{v} vole au-dessus de la mêlée, le ballon bien serré : {j} vient de marquer par procuration.','Pas de passe, pas de course : {j} jette {v} directement dans l\'en-but. But.','{j} a visé, {v} a volé, la tribune a hurlé : but !']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'catapulteRate':return choisir(S,'scatr',['{j} lance {v} un peu trop loin : atterrissage dans la buvette, ballon en main.','Lancer raté : {v}, propulsé par {j}, retombe dans les bras d\'un défenseur.','{v} vole, vole… et rate l\'en-but d\'un mètre. {j} hausse les épaules.','{j} lance {v} avec conviction… dans la mauvaise direction.','{v} décolle, plane, et se pose délicatement sur un arbitre. Pas de but.','Le lancer de {j} manque de puissance : {v} retombe au milieu de la mêlée.','{v} atterrit pile sur la ligne… du mauvais côté. {j} reprend ses calculs.','Envol de {v}, lancé par {j} : un défenseur l\'attrape au vol comme un melon.']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'catapulteSonne':return choisir(S,'scats',['{v} a mal atterri, et demande à {j} quel jour on est.','Après son vol plané, {v} voit des étoiles. {j} promet de viser mieux la prochaine fois.','{v} se relève en titubant : l\'atterrissage, ça s\'apprend.','{v} se relève, compte ses doigts deux fois et trouve un résultat différent. {j} s\'excuse.','Atterrissage sur la tête pour {v}, qui chante une berceuse naine. {j} regarde ailleurs.','{v} a vu le ciel de près et le sol de très près. Sonné.','Après le vol, {v} appelle {j} « maman ». Il faudra un moment.']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'catapulteBlesse':return choisir(S,'scatbl',['Atterrissage catastrophe : {v}, lancé par {j}, sort sur civière. On demandera un casque, la prochaine fois.','{j} a lancé {v} trop fort : direction l\'infirmerie, en ligne droite.','{v} s\'écrase comme un sac de patates. {j} n\'ose plus regarder.','{j} a mal dosé son lancer : {v} part en civière, en vol plané pour la dernière fois du match.','{v} atterrit dans le poteau. Le poteau tient, {v} non.','L\'atterrissage de {v} fait trembler la tribune. Une civière d\'un côté, des remords pour {j} de l\'autre.']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'bouclierPare':return choisir(S,'sboucl',['Le coup était pour {v}, mais {j} s\'est mis en travers. On ne touche pas aux copains.','{j} se plante devant {v} : l\'adversaire en est pour ses frais.','Contrat sur {v} ? {j} l\'a déchiré sous le nez des tueurs.','{j} et l\'autre pilier font la haie : impossible d\'approcher {v}.']).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'penaltyOffert':return'L\'arbitre semble avoir reçu des consignes concernant '+c+'…';
    case'lecture':return x.retourne?choisir(S,'slec2',['{c} a lu le plan adverse dès le coup d\'envoi, et le retourne contre lui.','Les devins de {c} avaient tout vu venir : le piège se referme sur l\'adversaire.']).replace('{c}',c):choisir(S,'slec1',['{c} a lu le plan adverse : il ne mord pas.','Le plan adverse ? {c} l\'avait vu venir.']).replace('{c}',c);
    case'troupeauCharge':return choisir(S,'stroup',['La charge d\'ouverture de {j} piétine {v}.','{j} lance la harde : {v} reste au sol.']).replace('{j}',j).replace('{v}',v);
    /* LABO (08/12) : les magiciens et les légendes halfelines et sorcières */
    case'sortArbitre':return choisir(S,'ssarb',["Sur le banc de {c}, {j} marmonne une incantation… l'arbitre l'a vu ! Grimoire confisqué, et une action perdue pour {c}.","L'arbitre fonce vers le banc de {c} et arrache le grimoire des mains de {j}. Pas de magie ce soir."]).replace(/\{c\}/g,c).replace('{j}',j);
    case'sortContre':return choisir(S,'sscontre',["{j} lève les bras… mais le vieil archimage d'en face, {v}, claque des doigts : le sort s'éteint comme une bougie. Duel de mages !","Duel de mages : le sort de {j} se heurte au contre-sort de {v}. Une gerbe d'étincelles, et rien d'autre."]).replace('{j}',j).replace('{v}',v);
    case'sortCrapaud':return choisir(S,'sscrap',["Catastrophe dans le camp de {c} : {j} se trompe de formule et se change en crapaud. Il croasse jusqu'à la fin du match.","{j} rate son incantation et coasse. On l'a ramassé dans une boîte à chaussures."]).replace('{c}',c).replace('{j}',j);
    case'feu':return choisir(S,'sfeu',["Boule de feu ! {j} vise {v}, qui finit fumant sur la pelouse.","{j} lance une boule de feu : {v} est touché de plein fouet. Ça sent le cochon grillé."]).replace('{j}',j).replace('{v}',v);
    /* LABO (12/12) : le Chaos */
    case'instableHaut':return choisir(S,'sinsth',["Au coup d'envoi, {j} a deux bras de plus et l'air content. Son corps instable est dans un bon jour.","{j} s'est réveillé avec des muscles qu'il n'avait pas hier. Mauvaise nouvelle pour l'adversaire."]).replace(/\{j\}/g,j);
    case'instableBas':return choisir(S,'sinstb',["{j} est arrivé au stade en forme de flan. Son corps instable a choisi le mauvais jour.","Coup d'envoi : {j} cherche ses jambes. Il en a trois, mais aucune ne marche."]).replace(/\{j\}/g,j);
    case'metamorphose':return choisir(S,'smeta',["Le Grand Muté entre sur le terrain… en {v}. Personne n'est surpris, tout le monde a peur.","{j} a encore changé de forme : aujourd'hui, c'est {v}. Et il a l'air ravi."]).replace(/\{j\}/g,j).replace(/\{v\}/g,String(v||'').toLowerCase());
    case'troisiemeOeil':return choisir(S,'soeil',["Le troisième œil de {j} s'ouvre une seconde avant le coup de {v}. Esquivé, sans même se retourner.","{v} charge, mais {j} l'avait vu venir. Littéralement : avec l'œil du milieu."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'tentacule':return choisir(S,'stent',["{v} arme sa frappe… et un tentacule de {j} lui arrache le ballon. Le public ne sait pas s'il doit applaudir ou vomir.","But tout fait pour {v} ? Pas avec {j} dans les parages : un tentacule, un « slurp », plus de ballon."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'bouc':return choisir(S,'sbouc',["{j} baisse la tête et fonce. {v} n'a pas eu le temps de comprendre : direction l'infirmerie.","Charge de bouc ! {j} encorne {v}, qui sort sur civière. L'arbitre cherche encore dans quel règlement c'est interdit."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'boucSonne':return choisir(S,'sbouc2',["{j} fonce tête baissée dans {v}, qui reste assis un moment à compter les étoiles. Toute son équipe en est désorganisée.","Coup de tête de bouc de {j} sur {v}. Pas de blessure, mais un drôle de silence dans le camp adverse."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'mutationDon':return choisir(S,'smutd',["Après le match, {j} a encore muté. Résultat : une nouvelle capacité, « {v} ». Le Chaos donne, parfois.","Dans les vestiaires, {j} s'est découvert un nouveau talent en même temps qu'une nouvelle verrue : « {v} »."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'mutationTrait':return choisir(S,'smutt',["Mutation d'après-match pour {j}, qui en ressort « {v} ». On n'a pas demandé son avis.","{j} a muté sous la douche. Il est désormais « {v} ». Le kiné refuse d'en parler."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'mutationStat':return (x.n>0?choisir(S,'smuts1',["Après le match, {j} a muté : +{n} en {v}. Le Chaos récompense les siens.","{j} s'est réveillé avec quelque chose en plus : +{n} en {v}."]):choisir(S,'smuts2',["Après le match, {j} a muté dans le mauvais sens : {n} en {v}.","Le Chaos reprend ce qu'il donne : {j} perd {m} points en {v}."])).replace(/\{j\}/g,j).replace(/\{v\}/g,v).replace('{n}',(x.n>0?'':'')+x.n).replace('{m}',Math.abs(x.n));
    case'feuEsquive':return choisir(S,'sfeuesq',["La boule de feu de {j} file droit sur {v}… qui l'évite d'un pas de danse. Elle finit dans la buvette.","{v} esquive la boule de feu de {j} d'une pirouette. Le public applaudit, la buvette brûle."]).replace('{j}',j).replace('{v}',v);
    case'feuRoussi':return choisir(S,'sfeurou',["La boule de feu de {j} ne fait que roussir les sourcils de {v}.","{j} lance sa boule de feu, un peu molle : {v} en sort avec une coupe de cheveux originale."]).replace('{j}',j).replace('{v}',v);
    case'feuRate':return choisir(S,'sfeurat',["Fiasco ! La boule de feu de {j} lui éclate au nez. On le retrouve fumant, la barbe en moins.","{j} prépare sa boule de feu… qui lui explose dans les mains. Il sort, noirci comme une saucisse."]).replace('{j}',j);
    case'feuAmi':return choisir(S,'sfeuami',["Fiasco ! La boule de feu de {j} part de travers et brûle son propre coéquipier, {v}.","{j} vise l'adversaire, touche {v}, de son camp. Le vestiaire de {c} va être tendu."]).replace('{j}',j).replace('{v}',v).replace('{c}',c);
    case'rage':return choisir(S,'srage',["{j} pousse le cri de guerre des ancêtres : les cogneurs de {c} entrent en furie !","Tambours et hurlements : la chamane {j} déchaîne les cogneurs de {c}."]).replace('{j}',j).replace('{c}',c);
    case'rageFiasco':return choisir(S,'sragef',["Fiasco ! Le cri de guerre de {j} rend fou son propre camp : {f} plaque {v}, son coéquipier.","La furie lancée par {j} se trompe de camp : {f} s'en prend à {v}."]).replace('{j}',j).replace('{f}',x.f||'').replace('{v}',v);
    case'rune':return choisir(S,'srune',["{j} grave une rune de bouclier dans l'air : la défense de {c} devient un mur de pierre.","Une rune dorée flotte au-dessus de {c} : {j} protège les siens."]).replace('{j}',j).replace('{c}',c);
    case'runeFiasco':return choisir(S,'srunef',["Fiasco ! La rune de {j} explose : la défense de {c} titube un moment.","{j} grave sa rune à l'envers. Elle claque comme un pétard : {c} recule."]).replace('{j}',j).replace('{c}',c);
    case'vent':return choisir(S,'svent',["Bourrasque ! {j} lève le vent, et le ballon file vers {v}.","Un coup de vent porté par {j} : {v} s'envole vers l'en-but."]).replace('{j}',j).replace('{v}',v);
    case'ventFiasco':return choisir(S,'sventf',["Fiasco ! Le vent de {j} tourne : c'est {v}, en face, qui file au but.","La bourrasque de {j} change de sens. Le ballon atterrit chez {v}."]).replace('{j}',j).replace('{v}',v);
    case'male':return choisir(S,'smale',["{j} maudit {v} d'un regard : le meilleur joueur adverse ne sait plus où il habite.","Malédiction ! {v} se met à trébucher sur ses lacets. Merci {j}."]).replace('{j}',j).replace('{v}',v);
    case'maleFiasco':return choisir(S,'smalef',["Fiasco ! La malédiction de {j} rebondit sur {c} : tout le monde trébuche.","{j} maudit le mauvais camp. Chez {c}, on se signe."]).replace('{j}',j).replace('{c}',c);
    case'potionCrapaud':return choisir(S,'spotc',["{j} lance une fiole : {v} se change en crapaud ! Il reprendra forme… plus tard.","Une potion verte éclabousse {v}, qui coasse. Merci {j}."]).replace('{j}',j).replace('{v}',v);
    case'potionVite':return choisir(S,'spotv',["{j} fait boire une potion fumante à ses coéquipiers : {c} court deux fois plus vite.","La potion de {j} donne des ailes aux joueurs de {c}. Et le hoquet."]).replace('{j}',j).replace('{c}',c);
    case'potionBoum':return choisir(S,'spotb',["Fiasco ! La potion de {j} lui explose au visage. Le bricoleur part à l'infirmerie en fumant.","BOUM. La fiole de {j} n'était pas la bonne. Il en a encore les oreilles qui sifflent."]).replace('{j}',j);
    case'deferlante':return choisir(S,'sdef',["{j} siffle dans les égouts : une déferlante de rats submerge la défense adverse.","Les bouches d'égout débordent : la Déferlante de {j} noie l'adversaire sous les moustaches.","« Ils sont combien, là ? » La Déferlante de {j} fait sortir des rats de partout."]).replace('{j}',j);
    case'deferlanteFiasco':return choisir(S,'sdeffi',["Fiasco ! La Déferlante de {j} remonte par le mauvais tuyau : c'est son propre camp qui se retrouve les pieds dans l'eau.","{j} a ouvert la mauvaise vanne : ses rats passent le temps fort à se sécher."]).replace('{j}',j);
    case'tisane':return choisir(S,'stis',["{j} fait boire sa tisane miracle à {v}, qui se relève comme neuf.","Une gorgée de la tisane de {j}, et {v} n'a plus mal nulle part."]).replace('{j}',j).replace('{v}',v);
    case'tisaneForme':return choisir(S,'stisf',["{j} passe la tisane à tout le monde : {c} retrouve des jambes.","Tisane pour tout le monde, offerte par {j} : {c} repart de plus belle."]).replace('{j}',j).replace('{c}',c);
    case'tisaneFiasco':return choisir(S,'stisfi',["Fiasco ! La tisane de {j} était un peu forte : {v} file aux toilettes.","{j} s'est trompé de pot : {v} court… vers les toilettes."]).replace('{j}',j).replace('{v}',v);
    case'gouter':return choisir(S,'sgout',["Pause goûter : {j} sert ses tartes aux joueurs de {c}. Ils reviennent ragaillardis.","{j} ouvre son panier à la pause : {c} reprend des forces (et des miettes)."]).replace('{j}',j).replace('{c}',c);
    case'cuisine':return choisir(S,x.n>1?'scuis2':'scuis',x.n>1?["À la pause, {j} sortent les tourtes du banc : {c} repart le ventre plein et les jambes neuves.","Goûter à la mi-temps : {j} ont épluché les patates toute la première période. {c} revient ragaillardi.","{j} servent la soupe au vestiaire {dc}. On n'a jamais vu une deuxième mi-temps aussi bien nourrie."]:["À la pause, {j} sort son panier du banc : {c} repart avec des forces neuves (et des miettes).","{j} a épluché les patates toute la première mi-temps. À la pause, la soupe est prête : {c} revient ragaillardi.","Du banc, {j} fait passer des tartines. {c} attaque la deuxième mi-temps la bouche pleine."]).replace('{j}',j).replace('{c}',c).replace('{dc}',deN(c));
    case'gouterLourd':return choisir(S,'sgoutl',["Les tartes de {j} étaient trop lourdes : {c} rentre au vestiaire en se tenant le ventre.","Trop de crème au goûter de {j} : {c} digère au lieu de courir."]).replace('{j}',j).replace('{c}',c);
    case'filou':return choisir(S,'sfil',["{j} file entre les jambes d'un géant et marque ! Personne n'a rien vu.","Le petit {j} passe sous les bras, entre les jambes… et dans l'en-but."]).replace('{j}',j);
    case'filouChute':return choisir(S,'sfilc',["Pour une fois, {j} n'est pas passé : un gros lui a marché dessus.","{j} tente de passer entre les jambes… qui se referment. Aïe."]).replace('{j}',j);
    case'loup':return choisir(S,'sloup',["Le loup de {j} bondit sur {v}, coupable d'avoir blessé un des siens. {c} hurle avec lui.","{j} siffle : son loup se jette sur {v}. Chez {c}, la vengeance est un plat qui se mange tout de suite."]).replace('{j}',j).replace('{v}',v).replace('{c}',c);
    case'loupChasse':return choisir(S,'sloupc',["{j} pousse un hurlement : son loup fond sur {v}, le joueur le plus dangereux d'en face. {c} suit la meute.","Grand-mère {j} lâche son loup. Il a choisi {v}, et {v} le regrette déjà."]).replace('{j}',j).replace(/\{v\}/g,v).replace('{c}',c);
    case'loupAmi':return choisir(S,'sloupa',["Le loup de {j} se trompe de cible et mord {v}, de son propre camp.","Mauvais flair : le loup de {j} croque {v}, son coéquipier."]).replace('{j}',j).replace('{v}',v);
    case'bombe':return choisir(S,'sbombe',['{j} allume sa bombe : {v} est soufflé.','Boum ! La bombe de {j} envoie {v} à l\'infirmerie.']).replace('{j}',j).replace('{v}',v);
    case'bombeRate':return choisir(S,'sbombe0',['La bombe de {j} fait pschitt.','{j} allume sa bombe… qui s\'éteint toute seule.']).replace('{j}',j);
    case'belier':return choisir(S,'sbel',['Le Bélier de {c} a enfoncé la porte : l\'adversaire s\'effondre.','{c} mène après vingt minutes, et l\'adversaire ne s\'en remet pas.']).replace('{c}',c);
    case'cureePeur':return choisir(S,'speur',['Deux civières déjà : la meute de {c} fait peur, l\'adversaire recule.','L\'odeur du sang : face à {c}, plus personne n\'ose charger.']).replace('{c}',c);
    case'contrat':{const v=x.v||x.j||'sa victime';return x.mort?'Contrat rempli, définitivement : '+v+' ne se relèvera pas. Les Ombres de '+c+' ont tenu parole.':choisir(S,'scontr',['Contrat rempli : {v} sort sur une civière, et les Ombres de {c} disparaissent comme elles sont venues.','Les Ombres de {c} ont tenu parole : {v} est hors de combat.']).replace('{v}',v).replace('{c}',c);}
    case'filet':return choisir(S,'sfilet',['Le filet de {c} ! Le but de {j} n\'est pas accordé.','{j} croit marquer, mais un filet gobelin s\'abat sur le ballon.']).replace('{c}',c).replace('{j}',j);
    case'chaosBut':return x.pour?choisir(S,'scb+',['Coup de folie du Chaos : le ballon rebondit n\'importe comment et {j} le pousse au fond !','Personne ne comprend rien, mais {j} marque.']).replace('{j}',j):choisir(S,'scb-',['Le Chaos se retourne contre {c} : le ballon fou finit dans le mauvais but.','Le grand bazar de {c} offre un but à l\'adversaire.']).replace('{c}',c);
    case'chaosMelee':return choisir(S,'scm',['Mêlée générale provoquée par le grand bazar de {c} : {v} en sort sur une civière.','Tout le monde se tape dessus, sans savoir pourquoi : {v} reste au sol.']).replace('{c}',c).replace('{v}',v);
    case'kromDieu':return choisir(S,'skd',["Les runes s'embrasent autour de {j}. Le Dieu du Wood Bowl foule à nouveau la pelouse, et {c} joue comme jamais.","Un silence de tombeau, puis le cercle de runes s'allume : {j} est là. Toute l'équipe de {c} grandit d'une tête.","Les yeux de {j} flambent de vert. L'adversaire recule d'un pas sans savoir pourquoi."]).replace('{j}',j).replace('{c}',c);
    case'kromBoude':return choisir(S,'skb',["Pas d'offrande, pas de miracle : {j} croise les bras et boude au milieu du terrain.","La caisse de {c} est vide. {j} regarde ses os d'un air vexé et joue sans conviction."]).replace('{j}',j).replace('{c}',c);
    case'kromFoudre':return choisir(S,'skf',["Les runes s'embrasent : {j} lève un doigt d'os, et la foudre verte s'abat sur {v}. Sonné, il quitte le terrain.","Jugement de Krom ! Un éclair vert, une odeur de tombe : {v} s'effondre, les yeux dans le vague. Fin de match pour lui.","{j} désigne {v}. Le ciel répond. {v} sort, sonné, sous les sifflets terrifiés de la tribune."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'kromResu':if(x.squelette)return choisir(S,'skrs',["Les runes s'embrasent… {v} était tombé pour de bon, mais {j} tend une main d'os. {v} se relève, os et rage : un squelette de plus sur le terrain.","{v} ne respirait plus. {j} murmure un mot oublié : la chair tombe, les os se redressent, et {v} reprend sa place, mort-vivant pour toujours."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);return choisir(S,'skr',["{v} était tombé pour de bon… mais {j} pose une main d'os sur sa poitrine. {v} se relève, pâle et vivant. Grièvement blessé, mais vivant.","La mort venait chercher {v}. {j} l'a renvoyée d'un regard. {v} s'en tire avec une blessure grave."]).replace(/\{j\}/g,j).replace(/\{v\}/g,v);
    case'avatarBut':return choisir(S,'avb',['Le Grand Dessein s\'accomplit : {j} lève une main, le ballon change d\'avis et finit au fond.','Personne n\'a vu le ballon partir. {j} sourit, et le score change.','Une odeur de soufre, un éclair violet : {j} marque sans toucher le ballon.']).replace('{j}',j);
    case'chaosTour':return x.pour?'Retournement : le bazar de '+c+' déboussole l\'adversaire.':'Retournement : le bazar de '+c+' se retourne contre lui.';
    case'balletLu':return choisir(S,'sball',['Les elfes de {c} ont compris le jeu adverse : ils changent de pas et dansent autour du {t}.','Un regard entre elfes, et {c} passe au plan qui contre le {t}. Le ballet reprend.','Les danseurs de {c} ont lu le {t} : ils s\'y glissent comme dans un rêve.']).replace('{c}',c).replace('{t}',(x.t||'plan adverse').toLowerCase());
    case'riposte':return choisir(S,'srip',['À peine le but encaissé, le commando de {c} repart à l\'assaut, furieux.','Riposte éclair de {c} : ils ont pris un but, ils en veulent deux.','{c} ne digère pas ce but : le blitz est lancé.']).replace(/\{c\}/g,c);
    case'septieme':return x.n===1?choisir(S,'sept1',['Le stade de {c} se lève d\'un bloc : le septième homme est entré en jeu.','Premier but, et les tribunes de {c} grondent : l\'adversaire tremble.']).replace('{c}',c):choisir(S,'sept2',['Les tribunes de {c} chantent si fort que l\'adversaire ne s\'entend plus.','Le public de {c} pousse à chaque ballon : le septième homme fait des siennes.','Les tambours de {c} résonnent : l\'adversaire perd ses passes.']).replace('{c}',c);
    case'cousinsE':return choisir(S,'scouE',['But de {j} ! Les elfes noirs de {c} grincent des dents : ils vont montrer qu\'ils valent mieux.','{j} marque, et chez {c}, les cousins noirs aiguisent leurs lames pour ne pas être en reste.']).replace('{j}',j).replace('{c}',c);
    case'cousinsN':return choisir(S,'scouN',['{j} sort un adversaire, et les elfes de {c} accélèrent : pas question de se faire voler la vedette.','Victime pour {j}. Les cousins elfes de {c} répondent en courant deux fois plus vite.']).replace('{j}',j).replace('{c}',c);
    case'chamaille':return choisir(S,'scham',['Dispute au vestiaire de {c} : elfes et elfes noirs ne se parlent plus au coup d\'envoi.','Les cousins de {c} se chamaillent avant même le premier ballon.']).replace(/\{c\}/g,c);
    case'charge':return choisir(S,'scharge',['Première charge du Bélier de {c} : {j} fonce droit sur {v}.','{v} était prévenu. Ça n\'a pas suffi : {j} lui arrive dessus comme un bélier.']).replace('{c}',c).replace('{j}',j).replace('{v}',v);
    case'pacteRouge':return choisir(S,'spr',['{j} craque sous les provocations des canailles de {c} : carton rouge direct.','Les gobelins de {c} ricanent, {j} explose : l\'arbitre le renvoie au vestiaire.']).replace('{j}',j).replace('{c}',c);
    case'verrouTient':return choisir(S,'sverr',['{j} est touché, mais le verrou tient : rien de grave.','Le verrou de {c} protège {j} : plus de peur que de mal.']).replace('{j}',j).replace('{c}',c);
    default:return''}}
/* l'homme (ou la femme) du match, avec de quoi afficher son portrait */
/* 27/12 (Juju) : ce qu'un joueur a fait de marquant, en quelques mots (joueur du match, héros du bref) : d'abord buts, passes, sorties, puis le travail de l'ombre des
   cogneurs et des piliers (note du match, NOTE_K). Trois faits au plus, jamais « 0 but » ; rien d'inventé : tout est compté pendant le match (perf). */
function faitsPerf(p,court){p=p||{};const L=[],n=(x,a,b)=>{if(x>0&&L.length<3)L.push(pl(x,a,b))};
  n(p.b,'but');n(p.pd,court?'passe déc.':'passe décisive',court?'passes déc.':'passes décisives');n(p.sort,court?'sorti':'adversaire sorti',court?'sortis':'adversaires sortis');
  n((p.prot||0)+(p.protP||0),'protection');n(p.sonne,court?'sonné':'adversaire sonné',court?'sonnés':'adversaires sonnés');
  if(L.length<3)n(Math.round(p.rep||0),court?'attaque stoppée':'attaque repoussée',court?'attaques stoppées':'attaques repoussées');
  if(L.length<3&&p.marqOk)L.push('marquage réussi');if(L.length<3&&p.zero)L.push('aucun but encaissé');return L}
function hommeDe(S,res,moi){
  const tous=res.joueurs[0].concat(res.joueurs[1]);const h=tous.slice().sort((a,b)=>b.note-a.note)[0];if(!h)return null;
  const T=S.teams[res.joueurs[0].includes(h)?res.dom:res.ext];
  return{nom:h.nom,f:h.sexe?h.sexe==='f':(S._sexe&&S._sexe[h.nom])==='f',note:h.note,club:T.court,couleur:T.couleur,race:h.race,tete:h.tete,poste:h.poste,leg:h.leg,perf:['b','pd','sort','prot','protP','sonne','marqOk','zero'].reduce((o,k)=>{if(h.perf[k]||k==='b'||k==='pd'||k==='sort')o[k]=h.perf[k]||0;return o},h.perf.rep>=.5?{rep:Math.round(h.perf.rep)}:{}),moi:T.id===(moi||0)};
}
/* l'article d'un match : écrit une seule fois par journée en ligue (x.cache), pour que tous les amis lisent le même récit */
/* 18/12 : le récit d'un match, son titre et son résumé sont partagés (les deux clubs, l'édition commune) : ils puisent dans une mémoire commune à la ligue */
const gzPartage=(f,lecteurs)=>function(S,res){const L0=GZ_LEC,X0=GZ_LECT;if(S&&S.multi){GZ_LEC='art';GZ_LECT=lecteurs&&res&&typeof estH==='function'?[res.dom,res.ext].filter(id=>S.teams[id]&&estH(S.teams[id])):null}
  try{return f.apply(this,arguments)}finally{GZ_LEC=L0;GZ_LECT=X0}};
/* 27/12 (Juju : « une gazette où il y a eu 5 ou 6 remarques concernant La Jambe ») : JAMBE_MAX remarques au plus par récit sur ses esquives et ses airs.
   On garde d'abord le coup qui l'a touché (il n'est pas intouchable), puis sa dernière esquive, puis le plan éventé, puis la première. Ses buts, blessures et cartons sont toujours racontés.
   Le match ne change pas : seul le récit est allégé. Rend les événements à taire. */
const JAMBE_MAX=2;
function jambeTaire(ev){const L=ev.filter(e=>e.jambe||e.k==='jambeRate'||e.k==='coupAvance');if(L.length<=JAMBE_MAX)return new Set();
  const esq=L.filter(e=>e.jambe),ordre=[L.find(e=>e.k==='jambeRate'),esq[esq.length-1],L.find(e=>e.k==='coupAvance'),esq[0]].filter((e,i,T)=>e&&T.indexOf(e)===i).slice(0,JAMBE_MAX);
  return new Set(L.filter(e=>!ordre.includes(e)))}
function articleDe(S,res,C){
  const k='a'+res.dom;if(C&&C[k])return C[k];
  const A=S.teams[res.dom],B=S.teams[res.ext];
  const paras=[];let prev={nous:0,eux:0};
  res.pre.forEach(e=>paras.push({m:'Avant-match',t:phraseEvt(S,res,e,prev)}));
  /* LABO : les signatures entrent en scène */
  /* match amical : on ne dévoile ni les plans ni les signatures */
  if(!S.amicalMasque)[0,1].forEach(k=>{const t=(res.tac0||[])[k];if(!t||!SCHEMAS[t])return;const T=k===0?A:B,n=(res.sigN||[])[k]||0;if(planCache(S,T))return;
    paras.push({m:'Avant-match',sig:true,c:k,t:n>=3?SCHEMAS[t].surnom.charAt(0).toUpperCase()+SCHEMAS[t].surnom.slice(1)+' de '+T.court+' sont de sortie : « '+SCHEMAS[t].nom+' », leur signature.':remplir(choisir(S,'sigJoue'+(n>=2?'M':''),n>=2?['{c} joue « {s} », une signature maîtrisée.','{c} sort « {s} », une signature qu\'il connaît par cœur.','« {s} » au programme de {c} : une signature bien rodée.','{c} déroule « {s} », signature maison maîtrisée.','Signature maîtrisée pour {c} : « {s} ».']:['{c} joue « {s} ».','{c} tente « {s} ».','Au tableau noir de {c}, ce soir : « {s} ».','{c} sort « {s} » de son carnet.','« {s} » pour {c}, ce soir.','{c} essaie « {s} ».','Ce soir, {c} mise sur « {s} ».','{c} a dessiné « {s} » à la craie.']),{c:T.court,s:SCHEMAS[t].nom})})});
  const SG=S.amicalMasque?[]:(res.sig||[]).slice();(SG.filter(x=>(x.m||0)<=1)).forEach(x=>paras.push({m:'Avant-match',sig:true,c:x.c,t:phraseSig(S,res,x)}));
  let sc=[0,0];const restes=SG.filter(x=>(x.m||0)>1);const taire=jambeTaire(res.ev);
  /* 28/12 : « le capitaine sort » se dit juste APRÈS sa blessure (le même fait à la même minute passait avant elle) */
  const direSig=x=>{restes.splice(restes.indexOf(x),1);paras.push({m:Math.min(80,x.m)+'e',sig:true,c:x.c,t:phraseSig(S,res,x)})},attend=(x,i)=>x.k==='capSorti'&&res.ev.some((z,q)=>q>=i&&z.v===x.j&&!taire.has(z));
  res.ev.forEach((e,i)=>{restes.filter(x=>x.m<=e.m&&!attend(x,i)).forEach(direSig);
    if(taire.has(e))return;
    const pv={nous:sc[e.c],eux:sc[1-e.c]};paras.push({m:e.m<=1?'1re':Math.min(80,e.m)+'e',t:phraseEvt(S,res,e,pv),but:!!e.s,c:e.c,bl:['blesse','grave','mort','armeOk'].includes(e.k)?(e.k==='mort'?2:1):0,v:e.v||null,j:e.j||null,ek:e.k,k:['jaune','rouge','rouge2'].includes(e.k)?e.k:undefined});if(e.s)sc=[e.s[0],e.s[1]];restes.filter(x=>x.k==='capSorti'&&x.j===e.v).forEach(direSig)});
  restes.forEach(x=>paras.push({m:Math.min(80,x.m)+'e',sig:true,c:x.c,t:phraseSig(S,res,x)}));
  if(!res.ev.length)paras.push({m:'',t:"Il ne s'est rien passé. Vraiment rien. Notre envoyé spécial s'est endormi."});
  const chapo=remplir(choisir(S,'chapo',CHAPOS),{n:res.public.toLocaleString('fr-FR'),A:A.court,B:B.court});
  const art={paras,chapo};if(C)C[k]=art;return art;
}
articleDe=gzPartage(articleDe,true);titreDe=gzPartage(titreDe);resume=gzPartage(resume);
function gazette(S,res,ailleurs,x){
  const moi=x.moi||0,C=x.cache||null;
  const A=S.teams[res.dom],B=S.teams[res.ext];const i=res.dom===moi?0:1;
  const f=faitsDuMatch(res);
  const art=articleDe(S,res,C);const chapo=art.chapo;
  const paras=art.paras.map(p=>{const q={m:p.m,t:p.t};if(p.bl){q.bl=p.bl;if(p.v){q.v=p.v;q.vNous=p.c!==i}}if(p.sig){q.sig=true;q.nous=p.c===i}if(p.but!==undefined){q.but=p.but;q.nous=p.c===i}if(p.k){q.k=p.k;q.nous=p.c===i}if(p.j)q.j=p.j;if(p.ek)q.ek=p.ek;return q});
  let an0=null;const memo=(k,fn)=>C?(C[k]!==undefined?C[k]:(C[k]=fn())):fn();
  const notes=res.joueurs[i].slice().sort((a,b)=>b.note-a.note).map(j=>({nom:j.nom,poste:j.poste,note:j.note,com:commentaire(j)}));
  const cl=classement(S);
  const mini=cl.map((T,k)=>({rang:k+1,nom:T.court,pts:T.pts,moi:T.id===moi})).filter((t,k)=>k<3||t.moi);
  const cpS=coupeEnsuite(S),prochain=cpS?(()=>{const k=cpS.paires.indexOf(moi);if(k<0)return'Journée blanche : les autres jouent la coupe.';const A2=equipeCoupe(S,cpS.paires[k%2?k-1:k+1]);return cpS.tour+' de la coupe. '+(k%2?'Vous vous déplacez chez ':'Vous recevez ')+A2.nom+'.'})():S.jour+1<S.calendrier.length?(()=>{const m=S.calendrier[S.jour+1].find(([h,a])=>h===moi||a===moi);return(m[0]===moi?'Vous recevez ':'Vous vous déplacez chez ')+S.teams[m[0]===moi?m[1]:m[0]].nom+'.'})():null;
  const titreM=r=>memo('t'+r.dom,()=>titreDe(S,r,faitsDuMatch(r)));
  const resumeM=r=>memo('r'+r.dom,()=>resume(S,r));
  const pq0=typeof expliquerMatch==='function'?expliquerMatch(S,res,i):null;
  return{feuille:typeof feuilleDirect==='function'?feuilleDirect(res,i):null,saison:S.saison,jour:x.jour,article:{titre:C?titreM(res):titreDe(S,res,f),score:A.court+' '+res.score[0]+' – '+res.score[1]+' '+B.court,chapo,paras,bilan:bilanCasse(res),choix:choixComptes(S,res,i),histo:histoDuel(S,A,B)},
    analyse:(an0=analyse(S,res,x)),analyseK:an0.k,analyseSens:an0.sens,pourquoi:pq0,tournant:tournantDe(S,res,i,pq0),coulisses:typeof coulisses==='function'?coulisses(S,res,x,i):null,rubriques:(typeof rubriquesGazette==='function')?(()=>{try{return rubriquesGazette(S,res,x,i)}catch(e){return null}})():null,notes,homme:hommeDe(S,res,moi),
    ailleurs:ailleurs.map(r=>resumeM(r)),
    matchs:ailleurs.map(r=>({titre:titreM(r),dom:S.teams[r.dom].court,ext:S.teams[r.ext].court,cd:S.teams[r.dom].couleur,ce:S.teams[r.ext].couleur,score:r.score,texte:resumeM(r).slice((S.teams[r.dom].court+' '+r.score[0]+' – '+r.score[1]+' '+S.teams[r.ext].court+'.').length).trim(),homme:hommeDe(S,r,moi)})),mini,prochain,infirmerie:x.infirmerie,comptes:x.comptes,solde:x.solde,pop:x.pop,vente:x.vente,
    breve:(b=>S.annonceEchelle?BREVE_ECHELLE:b)(choisir(S,'breve',BREVES)) /* 18/12 : la nouvelle échelle des cadres, une fois */,victoire:res.score[i]>res.score[1-i]?1:res.score[i]<res.score[1-i]?-1:0,
    recits:typeof recitsGazette==='function'?(()=>{try{return recitsGazette(S,moi,x.jour)}catch(e){return null}})():null,
    tableau:typeof tableauNoir==='function'?(()=>{try{return tableauNoir(S,res,x,i)}catch(e){return null}})():null}; /* 18/12 (étape 4) : le tableau noir */
}
/* ligue entre amis : l'édition commune, avec le récit complet de tous les matchs de la journée */
function editionCommune(S,resultats,C,jour){
  const cl=classement(S);
  return{saison:S.saison,jour,
    matchs:resultats.map(r=>{const a=articleDe(S,r,C);const A=S.teams[r.dom],B=S.teams[r.ext];
      return{dom:r.dom,ext:r.ext,nomDom:A.court,nomExt:B.court,cd:A.couleur,ce:B.couleur,score:r.score,titre:C['t'+r.dom]!==undefined?C['t'+r.dom]:(C['t'+r.dom]=titreDe(S,r,faitsDuMatch(r))),chapo:a.chapo,
        paras:a.paras.map(p=>{const q={m:p.m,t:p.t};if(p.bl)q.bl=p.bl;if(p.but!==undefined){q.but=p.but;q.c=p.c}return q}),homme:hommeDe(S,r,-1),public:r.public}}),
    classement:cl.map((T,k)=>({rang:k+1,id:T.id,nom:T.court,couleur:T.couleur,j:T.j,g:T.g,n:T.n,p:T.p,bp:T.bp,bc:T.bc,pts:T.pts})),
    breve:(b=>S.annonceEchelle?BREVE_ECHELLE:b)(choisir(S,'breve',BREVES)),
    recits:typeof recitsGazette==='function'?(()=>{try{return recitsGazette(S,-1,jour)}catch(e){return null}})():null,
    tableau:typeof tableauLigue==='function'?(()=>{try{return tableauLigue(S,resultats)}catch(e){return[]}})():[]}; /* 18/12 (étape 4) */
}
/* LABO : phrases des pouvoirs des légendes des amis (sans jamais nommer le pouvoir secret de La Jambe) */
Object.assign(GAB,{
  jambe:["{f} fonce sur {j}… et ne trouve que du vent. {j} éclate de rire.","Encore raté ! {f} se retrouve dans le vide, sous l'œil amusé de {j}.","{f} croyait tenir {j}. {j} était déjà ailleurs, les mains dans les poches.","{j} laisse passer {f} d'un pas de côté, sans même le regarder. Les tribunes jasent.","{j} esquive {f} en riant, puis lui tapote l'épaule. On a vu {f} devenir rouge.","{f} plonge sur {j}, qui s'écarte en sifflotant. « Tu cherches quelque chose ? »","{j} évite {f} et salue la tribune adverse d'un petit geste de la main. Elle n'a pas apprécié.","{f} charge {j} de toutes ses forces. {j} recule d'un demi-pas et regarde {f} s'étaler. « Pas aujourd'hui. »","Toute l'équipe de {a} semble n'avoir qu'un but : attraper {j}. Elle n'y arrive pas, et {j} le lui fait savoir.","{j} esquive {f} et lui fait un clin d'œil. Les supporters de {a} hurlent au scandale."],
  jambeFeu:["{f} rate encore {j}. {j} bâille ostensiblement et fait signe à {a} d'envoyer quelqu'un de plus costaud.","{j} esquive {f} et mime un petit pas de danse devant le banc de {a}. Le banc a failli envahir le terrain.","« C'est le meilleur que vous ayez ? », lance {j} à {f}, qui vient de mordre la poussière. Les joueurs de {a} serrent les poings.","{f} se jette sur {j}, qui s'écarte et lui ébouriffe les cheveux au passage. Chez {a}, on jure qu'on l'aura au prochain match.","{j} esquive {f} et fait semblant de chercher quelqu'un dans la tribune de {a}. « Il n'y a personne pour m'attraper, ici ? »","Encore un raté sur {j}, qui envoie un baiser à {f}. Il paraît que {a} a affiché sa photo dans le vestiaire. Avec des fléchettes plantées dedans.","{j} évite {f} les yeux fermés. Ou presque. Les supporters de {a} sont au bord de l'émeute."],
  jambeRate:["{j} est touché, mais se relève en souriant. « C'est tout ? »","{f} touche enfin {j}… qui se relève aussitôt, époussette son maillot et réclame la balle.","{j} encaisse le coup de {f}, puis lui demande l'heure. Personne ne sait s'il plaisante."],
  coupAvance:["{j} avait tout vu venir : le plan adverse, taillé pour contrer {e}, tombe à moitié à plat.","Ils croyaient piéger {e}. {j} a juste haussé les épaules et replacé deux coéquipiers.","« Je savais qu'ils joueraient ça », sourit {j}. Le piège adverse ne mord qu'à moitié."],
  carapace:["{f} vise un coéquipier, mais {j} se met en travers. La charge rebondit sur la carapace.","{j} s'interpose. {f} a l'impression d'avoir chargé une montagne.","Le coup de {f} s'écrase sur la carapace de {j}, qui ne bronche même pas."],
  miTemps:["À la pause, {e} change de plan : ce sera {t}.","{e} revient des vestiaires avec un nouveau plan : {t}.","Mi-temps : l'entraîneur de {e} griffonne au charbon sur le mur du vestiaire. Ce sera {t}."],
  ballet:["À la pause, les elfes de {e} échangent un regard. Sans un mot, ils choisissent {t}.","{e} a lu le jeu de {a} pendant quarante minutes. Ils reviennent avec {t}, comme une évidence.","À la reprise, {e} danse sur un autre air : {t}."],
  marionnette:["Avant le coup d'envoi, {j} murmure deux mots à son entraîneur. {e} change de plan au dernier moment.","{j} a lu dans le jeu d'en face comme dans un livre ouvert. Le plan de {e} change juste avant le match."]
});

/* ================= 15/12 : la langue des noms de clubs =================
   Les gabarits de la gazette insèrent les noms de clubs tels quels. Quand un nom commence par un article
   (« Les Pigeons fringants », « Le Mur », « La Horde », « L'Ordre ») ou par une voyelle, il faut contracter
   (« de Les » → « des », « à Le » → « au », « de Orques » → « d'Orques »), et un nom pluriel veut un verbe au pluriel
   (« Les Pigeons fringants prennent l'avantage »). Corrigé après coup, sur les textes déjà écrits : le hasard n'est pas touché. */
const VERBES_PL={a:'ont',est:'sont',va:'vont',fait:'font',prend:'prennent',reprend:'reprennent',surprend:'surprennent',tient:'tiennent',obtient:'obtiennent',vient:'viennent',revient:'reviennent',devient:'deviennent',doit:'doivent',peut:'peuvent',reçoit:'reçoivent',
  bat:'battent',abat:'abattent',combat:'combattent',finit:'finissent',perd:'perdent',attend:'attendent',rend:'rendent',répond:'répondent',repart:'repartent',part:'partent',sort:'sortent',ressort:'ressortent',met:'mettent',remet:'remettent',permet:'permettent',
  dit:'disent',voit:'voient',revoit:'revoient',sait:'savent',veut:'veulent',suit:'suivent',poursuit:'poursuivent',vit:'vivent',survit:'survivent',court:'courent',réduit:'réduisent',conduit:'conduisent',construit:'construisent',détruit:'détruisent',
  rétablit:'rétablissent',établit:'établissent',saisit:'saisissent',choisit:'choisissent',réussit:'réussissent',subit:'subissent',agit:'agissent',bâtit:'bâtissent',surgit:'surgissent',envahit:'envahissent',rugit:'rugissent',frémit:'frémissent',franchit:'franchissent',ralentit:'ralentissent',anéantit:'anéantissent',
  renaît:'renaissent',naît:'naissent',craint:'craignent',rejoint:'rejoignent',atteint:'atteignent',éteint:'éteignent',conquiert:'conquièrent',acquiert:'acquièrent',boit:'boivent',croit:'croient',fuit:'fuient',plaît:'plaisent',
  /* 22/12 (relecture) */sent:'sentent',ressent:'ressentent',refait:'refont',défait:'défont',promet:'promettent',admet:'admettent',vainc:'vainquent',descend:'descendent',défend:'défendent',entend:'entendent',mord:'mordent',dort:'dorment',sert:'servent',écrit:'écrivent',inscrit:'inscrivent',lit:'lisent',rit:'rient',sourit:'sourient',détient:'détiennent',retient:'retiennent',maintient:'maintiennent',soutient:'soutiennent',apprend:'apprennent',comprend:'comprennent',vaut:'valent',connaît:'connaissent',reconnaît:'reconnaissent',disparaît:'disparaissent',apparaît:'apparaissent',réfléchit:'réfléchissent',grandit:'grandissent',punit:'punissent',remplit:'remplissent',démolit:'démolissent',rebondit:'rebondissent',bondit:'bondissent',applaudit:'applaudissent',faiblit:'faiblissent',fléchit:'fléchissent',ouvre:'ouvrent',offre:'offrent',
  'était-il':'étaient-ils','a-t-il':'ont-ils','est-il':'sont-ils','fait-il':'font-ils'};
const NON_VERBES=new Set(['aucune','une','face','contre','comme','même','entre','encore','seule','toute','cette','quelle','grande','petite','belle','large','pire','simple','rare','propre','autre','chaque','presque','juste','douce']);
const pluriel=n=>/^Les\s/.test(n)||/^[A-ZÀ-Ý][a-zà-ÿ]{2,}[sx]\s+\S/.test(n); /* « Les Gros Bras », ou un nom de plusieurs mots dont le premier est au pluriel (« Pigeons fringants », « Chiens d'la Casse ») ; « Grignoux » seul reste au singulier */
const echapRe=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function verbePl(v){if(VERBES_PL[v])return VERBES_PL[v];
  if(/ait$/.test(v))return v.replace(/ait$/,'aient');
  const m=v.match(/^((?:[snlmtd]'|qu')?)([a-zàâçéèêëîïôûùüÿœ-]+)$/);if(!m)return null;const base=m[2];
  if(m[1]&&VERBES_PL[base]){const p=VERBES_PL[base];return base==='est'?(m[1]==="n'"?'ne sont':m[1]==="s'"?'se sont':m[1]+p):m[1]+p}
  if(base.length<3||NON_VERBES.has(base))return null;
  if(/e$/.test(base))return m[1]+base+'nt';
  return null}
function corrigerClubs(S,t){if(typeof t!=='string'||!t)return t;
  /* 22/12 (relecture) : devant un duel, le nom perd son article AVANT les contractions (« ont assisté à Guiboles – Groslard », pas « aux Guiboles – Groslard ») */
  (S&&S.teams||[]).forEach(T=>{[T.nom,T.court].forEach(n=>{const m=n&&n.match(/^(Les |Le |La |L')(.+)$/);if(m)t=t.replace(new RegExp('(?<=[a-zà-ÿ0-9,;)] )'+echapRe(n)+'(?=\\s+(\\d+\\s+)?[–-]\\s)','g'),m[2])})});
  /* contractions et élisions (les noms et prénoms commencent par une majuscule) */
  t=t.replace(/\bd'Les\b/g,'des').replace(/\bd'Le /g,'du ').replace(/\bqu'Les\b/g,'que Les').replace(/\bqu'Le /g,'que Le ')
    .replace(/\bde Les\b/g,'des').replace(/\bDe Les\b/g,'Des').replace(/(^|[^\wÀ-ÿ])à Les\b/g,'$1aux').replace(/(^|[^\wÀ-ÿ])À Les\b/g,'$1Aux')
    .replace(/\bde Le /g,'du ').replace(/\bDe Le /g,'Du ').replace(/(^|[^\wÀ-ÿ])à Le /g,'$1au ').replace(/(^|[^\wÀ-ÿ])À Le /g,'$1Au ')
    .replace(/\b(les|des|aux) Les\b/g,'$1').replace(/\b(le|du|au) Le /g,'$1 ').replace(/\b(la) La /g,'$1 ')
    .replace(/\b([Dd]e|[Qq]ue|[Jj]usque|[Ll]orsque|[Pp]uisque) ([AEIOUÉÈÊÂÎÔÛ])/g,(m,a,b)=>a.slice(0,-1)+"'"+b);
  /* accord du verbe après un nom de club pluriel */
  const N=new Set();(S&&S.teams||[]).forEach(T=>{[T.nom,T.court].forEach(n=>{if(n&&pluriel(n))N.add(n)})});
  N.forEach(n=>{const re=new RegExp('(^|[^\\wÀ-ÿ])('+echapRe(n)+')((?:\\s+(?:ne|se|y|en|lui|leur|qui|n\'y|n\'en|s\'y|s\'en))*)\\s+([a-zàâçéèêëîïôûùüÿœ\'-]+)','g');
    t=t.replace(re,(m,av,nom,cl,v,off,tout)=>{if(/(?:^|[^\wÀ-ÿ])(?:de|des|du|à|au|aux|et|entre|contre|chez|pour|sur|par|avec|face à|devant|derrière|sans|vers|un|le|la|les|battre|bat|reçoit|recevez|affronte|affronter)\s*$/i.test(tout.slice(Math.max(0,off-14),off+av.length)))return m;if(/(?:^|[^\wÀ-ÿ])(?:d|qu|jusqu|lorsqu|puisqu)['’]$/i.test(tout.slice(Math.max(0,off-10),off+av.length)))return m; /* 22/12 : « un défenseur d'Enclumes de Fer sort » */ /* LABO 10/10 (t2) : le nom n'est pas le sujet */
      const cl2=(cl||'').replace(/\bqui\b/,'qui');const p=verbePl(v);if(!p)return m;return av+nom+cl2+' '+p})});
  /* 22/12 (relecture) : un club au pluriel sujet après « , et » ou « : » (« 2-0, et Les Gros Bras accusent le coup ») */
  N.forEach(n=>{const re=new RegExp('(, et |, mais |; |: )('+echapRe(n).replace(/^L/,'[Ll]')+')((?:\\s+(?:ne|se|y|en|lui|leur|n\'y|n\'en|s\'y|s\'en))*)\\s+([a-zàâçéèêëîïôûùüÿœ\'-]+)','g');
    t=t.replace(re,(m,av,nom,cl,v)=>{const p=verbePl(v);return p?av+nom+(cl||'')+' '+p:m})});
  /* 22/12 (relecture) : « Mené, Les Gros Bras renversent tout » → « Menés, … » */
  N.forEach(n=>{t=t.replace(new RegExp('(^|[^\\wÀ-ÿ])(Mené|Battu|Contré)((?: au score)?, '+echapRe(n)+')(?![\\wÀ-ÿ])','g'),'$1$2s$3')});
  /* participe en fin de groupe (« Les Gros Bras humilié » → « humiliés », « La Horde humilié » → « humiliée ») */
  (S&&S.teams||[]).forEach(T=>{[T.nom,T.court].forEach(n=>{if(!n)return;const pl=pluriel(n),fe=/^La\s/.test(n);if(!pl&&!fe)return;
    const re=new RegExp('(^|[^\\wÀ-ÿ])('+echapRe(n)+')\\s+([a-zàâçéèêëîïôûùüÿœ-]+é)(?=$|[\\s]*[,.;:!?»"])','g');
    t=t.replace(re,(m,av,nom,p)=>av+nom+' '+p+(fe?'e':'')+(pl?'s':''))})});
  /* LABO 10/10 (t2) : article en minuscule au milieu d'une phrase (« chez les Tanneurs de Groslard »), et rien devant un duel (« un Gourdins Fous – Trouvase ») */
  t=t.replace(/\bde les (?=[A-ZÀ-Ý])/g,'des ').replace(/\bDe les (?=[A-ZÀ-Ý])/g,'Des ').replace(/(^|[^\wÀ-ÿ])à les (?=[A-ZÀ-Ý])/g,'$1aux ').replace(/(^|[^\wÀ-ÿ])À les (?=[A-ZÀ-Ý])/g,'$1Aux ')
    .replace(/\bde le (?=[A-ZÀ-Ý])/g,'du ').replace(/(^|[^\wÀ-ÿ])à le (?=[A-ZÀ-Ý])/g,'$1au ');
  (S&&S.teams||[]).forEach(T=>{[T.nom,T.court].forEach(n=>{const m=n&&n.match(/^(Les |Le |La |L')(.+)$/);if(!m)return;
    t=t.replace(new RegExp('(?<=[a-zà-ÿ0-9,;)] )'+echapRe(n)+'(?=\\s+(\\d+\\s+)?[–-]\\s)','g'),m[2]).replace(new RegExp('(?<=(?:^|[^\\wÀ-ÿ])(?:un|le|choc|rencontre|duel|derby) )'+echapRe(n),'g'),m[2])
     .replace(new RegExp('(?<=[a-zà-ÿ0-9,;:)] )'+echapRe(n)+'(?![\\wÀ-ÿ])','g'),m[1].toLowerCase()+m[2])})});
  if(typeof accordsFem==='function')t=accordsFem(S,t);
  /* LABO 10/10 (t5) : « un stagiaire » sert de nom : élisions (« le but d'un stagiaire »), majuscule en début de phrase, toujours au masculin */
  if(t.indexOf('n stagiaire')>=0)t=t.replace(/^un stagiaire/,'Un stagiaire').replace(/\b([Dd])e (un stagiaire)/g,"$1'$2").replace(/\b([Qq])ue (un stagiaire)/g,"$1u'$2")
    .replace(/(\b[Uu]n stagiaire (?:est|a été|sort|reste) [a-zàâçéèêëîïôûùü]+é)e\b/g,'$1');
  t=t.replace(/((?:^|[^.…])[.!?] )([a-zàâçéèêîôû])(?=[a-zàâçéèêëîïôûùü' ])/g,(m,a,c)=>a+c.toUpperCase()); /* majuscule en début de phrase (pas après « … ») */
  return t}
function corrigerObjet(S,o,vus){if(!o||typeof o!=='object')return o;vus=vus||new Set();if(vus.has(o))return o;vus.add(o);
  if(Array.isArray(o)){for(let k=0;k<o.length;k++){if(typeof o[k]==='string')o[k]=corrigerClubs(S,o[k]);else corrigerObjet(S,o[k],vus)}return o}
  for(const k of Object.keys(o)){if(k==='nom'||k==='court'||k==='club'||k==='nomDom'||k==='nomExt'||k==='dom'||k==='ext')continue;const v=o[k];if(typeof v==='string')o[k]=corrigerClubs(S,v);else if(v&&typeof v==='object')corrigerObjet(S,v,vus)}
  return o}
{const g0=gazette,e0=editionCommune;gazette=function(S,...a){return corrigerObjet(S,g0(S,...a))};editionCommune=function(S,...a){return corrigerObjet(S,e0(S,...a))}}
