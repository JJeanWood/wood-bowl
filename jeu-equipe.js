'use strict';
/* LABO : mode simple (pour débuter) ou expert (tous les réglages). Réglage de l'appareil, valable pour toutes les parties. */
/* LABO : la saison découverte (solo, saison 1) : les règles arrivent au fil des journées */
const DEC_PALIERS=[{n:2,j:4,k:'sig',titre:'Les signatures',texte:"Trois orques, trois nains, deux mastodontes… Certaines compositions débloquent un <b>plan de jeu spécial</b>. Il apparaît dans les plans avec son emblème et l'étiquette <b>Nouveau</b>, et il progresse à chaque match joué."},
 {n:3,j:6,k:'ordres',titre:'Les ordres',texte:"Vos cogneurs peuvent maintenant <b>viser</b> un adversaire ou <b>protéger</b> un coéquipier. Vous pouvez aussi <b>marquer</b> leur meilleur joueur, prévoir la <b>mi-temps</b> ou envoyer quelqu'un en <b>stage</b>. Sur le terrain, choisissez « Viser », « Protéger » ou « Marquer » sur la ligne du milieu, puis touchez votre joueur et sa cible : une flèche les relie. Un joueur n'a qu'<b>une mission</b> à la fois. Si la cible n'est pas sur le terrain, la mission passe à leur <b>meilleur joueur du même poste</b>. La petite flèche au bord de leur banc montre leur <b>réserve</b>. La mi-temps est rangée dans « Réglages ». On peut très bien s'en passer."},
 {n:4,j:8,k:'coups',titre:'Les coups bas',texte:"Bienvenue dans le vrai Wood Bowl. <b>Payer l'arbitre</b>, mettre une <b>tête à prix</b> (depuis la fiche d'un adversaire), piocher dans le <b>sac de bonus</b>… Et les <b>rancunes</b> entre clubs s'affichent avant chaque match."}];
/* 28/12 (audit, prise en main) : les TROIS PREMIERS MATCHS d'un débutant (solo, saison découverte) : une équipe, un plan, un bouton. Rien de nouveau à lire, pas de réglages.
   Ensuite une seule nouveauté à la fois sur l'écran du match (palier, sinon notion) ; celles de NVX attendent la saison 2. */
const DEBUT_MATCHS=3;
function debutant(){return decSolo()&&(S.jour||0)<DEBUT_MATCHS}
function decouv(){if(!S||S.multi||S.enLigue||!S.decouverte)return 9;if(S.saison>1)return 9;const j=S.jour||0;let n=1;DEC_PALIERS.forEach(p=>{if(j>=p.j)n=p.n});return n}
function ouvert(k){if(k==='sig'&&decLigue())return ouvertL('sig');const p=DEC_PALIERS.find(x=>x.k===k);return!p||decouv()>=p.n}
function blocNouveau(){if(!S||!S.decouverte||S.multi||S.enLigue)return'';const n=decouv(),vu=S.decAnn||1;
  if(n===9&&(vu<9||(AIDES_COUR.fin&&AIDES_COUR.fin.ici===ecranAide()&&AIDES_COUR.fin.k))&&aideCourante('fin',()=>vu<9?9:null,()=>{if(S){S.decAnn=9;sauver()}}))return'<section class="bloc"><div class="panneau nouveau-palier fin"><span class="np-tag">Saison découverte terminée</span><h3>Tout le jeu est à vous</h3><p>Ordres, signatures, coups bas, staff : plus rien n\'est caché. Bonne deuxième saison !</p><button class="discret or" data-act="decOk" data-v="9">En avant</button></div></section>';
  const pn=aideCourante('palier',()=>{const p=DEC_PALIERS.filter(x=>x.n<=n&&x.n>vu&&x.k!=='ordres').pop();return p?p.n:null},m=>{if(S&&(S.decAnn||1)<m){S.decAnn=m;sauver()}}),p=DEC_PALIERS.find(x=>x.n===pn);if(!p)return'';
  /* 28/12 (audit) : une ligne qui s'ouvre, au lieu d'une bulle qui chassait le terrain */
  return'<section class="bloc"><details class="notion-l"><summary><img src="img/guide_barnabus.jpg" alt="" width="34" height="34"><span>Nouveau : <b>'+minus1(p.titre)+'</b></span><i>?</i></summary><div class="notion-c"><p>'+p.texte+'</p><div class="ligne-boutons"><button class="discret or" data-act="decOk" data-v="'+p.n+'">Compris</button><button class="lien petit" data-act="toutAfficher">Je connais : tout afficher</button></div></div></details></section>'}
function prochainPalier(){if(decouv()>=9)return null;return DEC_PALIERS.find(p=>p.n>decouv())||null}
/* ---------- LABO 10/10 : les notions se dévoilent quand elles deviennent utiles (solo, saison découverte) ----------
   Saison 1 d'un débutant : une douzaine de notions à l'écran (titulaires, poste, note, forme, blessures, plan, consigne,
   adversaire, chances, entraînement conseillé, caisse, classement). Les autres règles JOUENT DÉJÀ dans le moteur :
   seul l'affichage attend. Chaque notion arrive à sa journée, ou plus tôt si elle vient de peser dans un match
   (« Pourquoi ? » de la gazette) ; Barnabus la présente alors en deux phrases, une seule fois.
   « Tout afficher » (ou le mode expert) lève tout d'un geste. En ligue et dès la saison 2 : tout est visible. */
const NOTIONS={
  etats:{j:4,titre:'Les bonus d\'équipe',fac:'etats',t:'Mettez trois orques ensemble et ils se mettent à chanter. Certaines <b>compositions</b> donnent un bonus (ou un malus) à toute l\'équipe : il s\'affiche sous la liste de l\'onglet Équipe.',declic:'Samedi, la composition a pesé sur le match sans que vous le sachiez.'},
  traits:{j:5,titre:'Les caractères',fac:'atouts',t:'Chaque joueur a son petit caractère (Coriace, Vedette, Verni…) et son peuple a un savoir-faire. Les pastilles sous les noms les montrent ; touchez-en une pour savoir ce qu\'elle fait.',declic:'Samedi, un savoir-faire de peuple a fait la différence.'},
  notes:{j:3,titre:'Les quatre notes',t:'Derrière la note de chaque joueur se cachent <b>Force</b>, <b>Vitesse</b>, <b>Adresse</b> et <b>Spécialité</b>. Barnabus les entraîne très bien tout seul ; à l\'entraînement, glissez un joueur vers un atelier pour choisir vous-même. Le détail est sur la fiche, ou d\'un geste avec « Notes détaillées ».'},
  marche:{j:3,titre:'Le marché',t:'Le marché ouvre ses étals. Une recrue qui comble un poste vide change une saison ; une vedette qui se dispute avec tout le monde, un peu moins.'},
  coupe:{j:2,titre:'La Coupe du Gourdin',t:'À côté du championnat, une <b>coupe</b> à élimination directe : chaque tour est une <b>journée à part</b>. Éliminés, vos gars ont une <b>journée blanche</b> et récupèrent. Aller au bout rapporte gros : 20 po en demi-finale, 60 en finale, 120 pour le vainqueur.'},
  stade:{j:5,titre:'Le stade et le public',t:'Vos tribunes sont un talus en terre battue. Les <b>travaux</b> (Club › Le club) rapportent chaque match, et la <b>ferveur</b> du public monte avec les victoires.'},
  legendes:{j:6,titre:'Les légendes',t:'Certains joueurs sortent de l\'ordinaire : chacun a un <b>pouvoir</b> qui peut retourner un match. Ligue › Légendes les présente. Si vous en croisez un, saluez-le poliment.'},
  prime:{j:4,titre:'La prime de match',t:'Une bourse avant le coup d\'envoi, et vos gars courent comme si leur mère était en tribune : la <b>prime de match</b> (onglet Match, sous la consigne) se <b>promet</b> : +'+(typeof PRIME!=='undefined'?PRIME.forme:15)+' de forme aux titulaires et +'+(typeof PRIME!=='undefined'?Math.round((PRIME.plan-1)*100):5)+' % de préparation. Elle n\'est versée qu\'en cas de victoire, et son prix monte de '+(typeof PRIME!=='undefined'?PRIME.hausse:10)+' po à chaque prime promise : gardez-la pour les matchs qui comptent.'},
  staff:{j:4,titre:'L\'encadrement',fac:'strat',t:'Un <b>stratège</b> espionne l\'adversaire, un <b>préparateur</b> soigne vos jambes, un <b>chineur</b> déniche les bonnes affaires. Onglet Club, « Encadrement ».',declic:'Samedi, le stratège adverse vous a joué un tour.'}
};
/* ---------- 21/12 (audit de lisibilité, proposition 3 validée par Juju : « une nouveauté par match, tout avant la moitié de la saison ») ----------
   LES NOUVEAUTÉS DE LA SAISON 2, UNE PAR MATCH, pour chaque club (solo, ligue, vraie ligue après la mise à jour). Le moteur les joue déjà toutes :
   seul l'AFFICHAGE attend (comme les notions de la saison découverte). Compté en matchs (journées) depuis que ce club a vu la mise à jour : le match n° 0
   ouvre la 1re, puis une par match, dans l'ordre ; les évolutions attendent qu'une stratégie soit Rodée, les variantes qu'une famille soit Maîtrisée,
   mais au plus tard leur date butoir (« fin ») : 7 nouveautés → tout est ouvert au 7e match (match n° 6), avant la mi-saison (14 journées).
   Rien n'est bloqué pour qui y a déjà accès : à la première ouverture, ce que le club utilise déjà (joueurs en réserve, capitaine choisi, évolution choisie,
   variante jouée ou famille déjà Maîtrisée, joueur en vente) est ouvert d'office. « Tout montrer d'un coup » (ou « Tout afficher ») lève tout.
   Solo : S.nvx (sauvegarde) ; ligue : sur l'appareil (localStorage, comme les notions), la ligue étant reconstruite à chaque ouverture. */
const NVX=[
  {k:'maitrise',ico:'🎓',titre:'La maîtrise des plans',court:'la maîtrise',t:'Chaque plan progresse à force d\'être joué : <b>Brouillon</b>, <b>Rodée</b>, <b>Maîtrisée</b>, <b>Parfaite</b>. La jauge est sous votre plan, au centre du plan de jeu'+(EVOLUTIONS_EN_PAUSE?'':' ; chaque palier ouvre quelque chose')+'. Mieux vaut 2 ou 3 plans bien maîtrisés que changer à chaque match.',v:'vestiaire:match'},
  {k:'reserve',ico:'🪑',titre:'La réserve',court:'la réserve',t:'L\'effectif passe à <b>'+(typeof MAX_EFFECTIF!=='undefined'?MAX_EFFECTIF:14)+' joueurs</b> : 6 titulaires, un banc de 4, et une <b>réserve</b> de 4 qui s\'entraîne et touche son salaire, mais ne joue pas. Glissez un joueur dans la rangée « Réserve » de la composition.',v:'vestiaire:equipe',deja:T=>T.joueurs.some(p=>p.reserve&&!p.mort)||T.joueurs.filter(p=>!p.mort&&!p.temp).length>10},
  {k:'capitaine',ico:'©️',titre:'Le capitaine',court:'le capitaine',t:'Le joueur en tête des titulaires porte le <b>brassard</b> (pastille C). Un capitaine ancien au club, solide dans sa tête, tire toute l\'équipe ; en changer trop souvent agace le vestiaire. « Donner le brassard » sur sa fiche.',v:'vestiaire:equipe',deja:T=>!!T.brasChoisi},
  {k:'styles',ico:'🎨',titre:'Les évolutions',court:'les évolutions',t:'Une stratégie au palier <b>Rodée</b> peut <b>évoluer</b> : trois façons de la jouer, une à choisir (gratuit ; en changer plus tard coûte un stage tactique). Au palier <b>Parfaite</b>, une seconde évolution. Le choix se fait sur le plan de jeu.',v:'vestiaire:match',cond:T=>typeof spePendantes==='function'&&spePendantes(T).length>0,fin:5,deja:T=>Object.keys((T.strat&&T.strat.spe)||{}).length>0},
  {k:'vente',ico:'💰',titre:'Vendre et échanger',court:'la vente',t:'Un joueur en trop ? Sur sa fiche, <b>« Mettre en vente »</b> à votre prix'+'. En ligue : il part aux enchères à l\'aveugle et vous touchez le prix moins 10 % ; les <b>échanges entre amis</b> se proposent dans Recruter, « Le mercato ».',v:'vestiaire:equipe',deja:T=>T.joueurs.some(p=>p.enVente)},
  {k:'automatismes',ico:'🤝',titre:'Le collectif',court:'le collectif',t:'Une équipe qui garde ses titulaires et rejoue ses plans devient plus forte : c\'est <b>le collectif</b>. Rien à régler : un seul indicateur, au pied du plan de jeu, et la gazette en parle.',v:'vestiaire:match'},
  {k:'variantes',ico:'🧩',titre:'Les variantes',court:'les variantes',t:'Au palier <b>Maîtrisée</b>, une famille de plans ouvre ses <b>variantes</b> (le Verrou pour le Mur, la Curée pour le Pressing…), si votre composition les permet. Jouer une variante fait progresser sa famille.',v:'vestiaire:match',cond:T=>Object.keys(FAMILLE_V||{}).some(k=>varianteOuverte(T,k)),fin:6,deja:T=>((T.strat&&T.strat.varLib)||[]).length>0||Object.keys(FAMILLE_V||{}).some(k=>varianteOuverte(T,k))}].filter(x=>x.k!=='styles'||!EVOLUTIONS_EN_PAUSE); /* 25/12 : évolutions en pause */
const NVX_K={min:{styles:2,variantes:2}}; /* pas avant le 3e match, même si la condition est déjà remplie */
function nvxCle(){return'wb-nvx:'+((typeof cleNotL==='function'&&cleNotL())||'?')}
function nvxLire(){if(!S)return null;if(!S.enLigue)return S.nvx||null;try{return JSON.parse(localStorage.getItem(nvxCle())||'null')}catch(e){return null}}
function nvxEcrire(o){if(!S)return;if(!S.enLigue){S.nvx=o;return}try{localStorage.setItem(nvxCle(),JSON.stringify(o))}catch(e){}}
/* le numéro du match : journées écoulées depuis la première ouverture (une intersaison compte comme le début de la saison suivante) */
const nvxPos=()=>{if(!S)return[1,0];return S.phase==='inter'?[(S.saison||1)+1,0]:[S.saison||1,S.jour||0]};
function nvxEtat(){if(!S||typeof moiT!=='function')return null;const T=moiT();if(!T)return null;let o=nvxLire();const[s,j]=nvxPos();
  if(!o){o={s,j,ouv:{},vu:0,tout:false};NVX.forEach(N=>{if(N.k==='maitrise'||(N.deja&&N.deja(T)))o.ouv[N.k]=0});o.d=Object.keys(o.ouv).filter(k=>k!=='maitrise');nvxEcrire(o);return o}
  const L=(S.calendrier&&S.calendrier.length)||14,n=Math.max(0,(s-o.s)*L+j-o.j);if(n<=(o.vu||0)&&o.vuS===s)return o;
  let chg=false;NVX.forEach(N=>{if(o.ouv[N.k]==null&&N.deja&&N.deja(T)&&!(N.cond&&n<(NVX_K.min[N.k]||0))){o.ouv[N.k]=n;chg=true}}); /* déjà utilisé entre-temps (ex. un joueur mis en réserve par le coach) */
  for(let m=(o.vu||0)+1;m<=n;m++){if(Object.values(o.ouv).some(x=>x===m))continue;const N=NVX.find(N=>o.ouv[N.k]==null&&m>=(NVX_K.min[N.k]||0)&&(!N.cond||N.cond(T)||m>=(N.fin||0)));if(N){o.ouv[N.k]=m;chg=true}}
  o.vu=n;o.vuS=s;nvxEcrire(o);return o}
function nvxOuvert(k){if(S&&!toutAfficher()&&decSolo())return k==='reserve'||k==='vente'||k==='capitaine';if(!S||toutAfficher())return true;const o=nvxEtat();return!o||o.tout||o.ouv[k]!=null}
function nvxToutOuvrir(){const o=nvxEtat();if(!o)return;o.tout=true;NVX.forEach(N=>{if(o.ouv[N.k]==null)o.ouv[N.k]=o.vu||0});nvxEcrire(o)}
/* les lignes du courrier : la nouveauté du jour (et celles ouvertes d'office à la mise à jour, en une ligne) */
function nvxCourrier(add){if(decSolo()||S.enLigue&&(S.saison||1)>1)return; /* 01/01 : en ligue, plus rien de « nouveau » après la première saison */const o=nvxEtat();if(!o||o.tout)return;const n=o.vu||0,T=moiT();
  NVX.filter(N=>o.ouv[N.k]===n&&!(n===0&&(o.d||[]).includes(N.k))).forEach(N=>add('nvx:'+N.k,'Nouveau',N.t,{zone:'semaine',court:'nouveau : '+N.court,ico:'nvx',det:true,
    ligne:'<b>Nouveau : '+esc(N.titre.charAt(0).toLowerCase()+N.titre.slice(1))+'</b>',html:'<p class="cr-p">'+N.t+'</p><div class="ligne-boutons">'+(N.v?'<button class="discret or" data-act="'+(N.v.startsWith('club:')?'vue-club':'sous-vue')+'" data-v="'+(N.v.startsWith('club:')?N.v.slice(5):N.v)+'">Voir</button>':'')+'<button class="lien petit" data-act="nvxTout">Tout montrer d\'un coup</button></div>'}));
  if(n===0&&(o.d||[]).length){const D=NVX.filter(N=>(o.d||[]).includes(N.k));add('nvx:deja','Nouveau','-',{zone:'aussi',ico:'nvx',ligne:'Déjà là pour vous : '+D.map(N=>esc(N.court)).join(', '),html:D.map(N=>'<p class="cr-p"><b>'+esc(N.titre)+'</b> : '+N.t+'</p>').join(''),det:true})}
  const reste=NVX.filter(N=>o.ouv[N.k]==null).length;if(reste)add('nvx:bientot','Bientôt','-',{zone:'aussi',ico:'nvx',ligne:'Encore '+pl(reste,'nouveauté','nouveautés')+' à venir, une par match',html:'<p class="cr-p">Une nouveauté par match : '+NVX.filter(N=>o.ouv[N.k]==null).map(N=>esc(N.court)).join(', ')+'. <button class="lien" data-act="nvxTout">Tout montrer d\'un coup</button></p>',det:true})}
const NOTIONS_BASE=['Titulaires et banc','Postes','Note au poste','Forme','Blessures','Plan de jeu','Consigne','Adversaire et terrain','Vos chances','Entraînement conseillé','Caisse','Classement'];
const minus1=t=>t.charAt(0).toLowerCase()+t.slice(1);
function toutAfficher(){try{return localStorage.getItem('wb-tout')==='1'}catch(e){return false}}
function decSolo(){return!!S&&!!S.decouverte&&!S.multi&&!S.enLigue&&(S.saison||1)===1&&!toutAfficher()}
/* LABO 10/10 (t2) : le même dévoilement en ligue entre amis (première saison, sur cet appareil : l'état de ligue est reconstruit à chaque ouverture,
   donc ce qui est vu est gardé dans le navigateur). Une ligue déjà avancée (7e journée passée, ou saison 2 et plus) voit tout : la vraie ligue n'est pas touchée. */
function cleNotL(){let id='';try{id=(typeof LG!=='undefined'&&LG.L&&(LG.L.id||LG.L.code))||''}catch(e){}return'wb-notionsL:'+(id||(S&&S.nom)||'?')}
function notL(){try{return JSON.parse(localStorage.getItem(cleNotL())||'{}')||{}}catch(e){return{}}}
function ecrireNotL(o){try{localStorage.setItem(cleNotL(),JSON.stringify(o))}catch(e){}}
function decLigueN(){return!!S&&!!S.enLigue&&(S.saison||1)===1&&(S.jour||0)<7&&!toutAfficher()&&!notL().tout}
function decNot(){return decSolo()||decLigueN()}
const notionsDe=()=>S.enLigue?(notL().dec||{}):(S.notions||{}),notionsVuesDe=()=>S.enLigue?(notL().vues||[]):(S.notionsVues||[]);
const NOT_DEC_L={marche:1,staff:1}; /* en ligue « découverte » (réglage du commissaire), ces deux-là sont déjà annoncées par DEC_L */
function notionVue(k){if(!decNot())return true;const N=NOTIONS[k];if(!N)return ouvert(k);if(S.enLigue&&(NOT_DEC_L[k]||k==='marche'))return true;return(S.jour||0)>=N.j||!!notionsDe()[k]}
/* après un match : une règle cachée qui a pesé (≥ 4 points de chances dans « Pourquoi ? ») se dévoile tout de suite */
function declicsNotions(){if(!decSolo())return;const g=S.gazettes&&S.gazettes[S.gazettes.length-1],F=g&&g.pourquoi&&g.pourquoi.fac;if(!F)return;
  Object.keys(NOTIONS).forEach(k=>{const N=NOTIONS[k];if(!N.fac||notionVue(k))return;const f=F.find(x=>x.c===N.fac);if(f&&Math.abs(f.pts||0)>=4){S.notions=S.notions||{};S.notions[k]='declic'}})}
/* la présentation par Barnabus : une notion à la fois, une seule fois */
function notionAPresenter(){if(!decNot())return null;const vus=notionsVuesDe();return Object.keys(NOTIONS).find(k=>notionVue(k)&&!vus.includes(k)&&!(decSolo()&&LEC_NOTIONS.includes(k)))||null}
const LEC_NOTIONS=['marche','staff','stade','notes']; /* 01/01 : apprises en les faisant (LECONS) */
/* LABO 10/10 : l'emplacement du rapport d'éclaireur (tendances de l'adversaire) et du « pourquoi votre plan a marché » ;
   s'affichent seulement si le moteur fournit rapportEclaireur(S,moi,adv) / explicationPlan(S,moi) (texte, HTML ou liste de lignes) */
function lignesDe(x){if(!x)return'';if(Array.isArray(x))return x.length?'<ul class="raisons">'+x.map(l=>'<li>'+(typeof l==='string'?l:esc(l.t||l.texte||''))+'</li>').join('')+'</ul>':'';if(typeof x==='object')return lignesDe(x.lignes||x.L||[x.t||x.texte||'']);return'<p>'+x+'</p>'}
/* LABO 10/10 (t3) : « Régler comme le coach ».
   Consigne et plan viennent de reglagesConseilles (moteur : le stratège d'abord, sinon l'éclaireur) ; avec un stratège, le plan est celui
   de sa ligne « Pour les contrer » (planStratege, la même fonction que l'affichage) : le bouton, le rapport et la roue disent la même chose. */
function planStratege(moi,r){const rp=S.rapport,n0=niv(moi,'strat'), /* 27/12 : un Médiocre ne connaît que leur dernier plan (S.rapport.dernier) : pas de tendances */lu=rp&&rp.tacPrediction&&rp.tacPrediction!=='?'&&!rp.inconnue&&TACTIQUES[rp.tacPrediction]?rp.tacPrediction:null;
  const T0=n0>=1&&r&&r.tendances||{},tri=Object.keys(T0).sort((a,b)=>T0[b]-T0[a]),pred=lu||tri[0]||null,pc=pred&&!lu?T0[pred]:null;
  /* 17/12 : le graphe complet. Le plan de base disponible qui le bat le plus fort ; à égalité, celui du tour (contreDe), puis l'Équilibré */
  const D=tacDispo(),rg=k=>(k===contreDe(pred)?0:k==='equilibre'?1:2),cs=pred?TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret&&D.includes(k)&&forceBat(k,pred)>0).sort((a,b)=>forceBat(b,pred)-forceBat(a,pred)||rg(a)-rg(b)):[];
  const c=cs[0]||'equilibre';
  return{pred,lu,pc,c}}
const COURT_CONS=[[/^Ils cognent fort/,'ils cognent fort'],[/^Leurs joueurs sont frêles/,'leurs joueurs sont frêles'],[/^Des durs à cuire/,'des durs à cuire en face'],[/^Sur le papier, vous êtes favoris/,'vous êtes favoris']];
function conseilCoach(){const moi=moiT();let rc=null;try{rc=typeof reglagesConseilles==='function'?reglagesConseilles(S,moi):null}catch(e){rc=null}
  rc=rc||{tactique:'equilibre',consigne:'normal'};let t=rc.tactique||'equilibre',pqT='';
  try{if(niv(moi,'strat')>=0){const ps=planStratege(moi,rapportEclaireur(S,moi));if(ps.c){t=ps.c;pqT=ps.c==='equilibre'?'rien ne contre leur plan sans risque':niv(moi,'strat')?'il contre leur plan probable':'il contre leur dernier plan'}}else pqT=t==='equilibre'?'sans stratège, on ne connaît pas leur plan':'c\'est celui que vos joueurs jouent le mieux'}catch(e){}
  if(!tacDispo().includes(t)||(TACTIQUES[t]&&TACTIQUES[t].secret&&!connaitTac(moi,t)))t='equilibre';
  let pqC='';if(rc.consSource==='strat')pqC='conseil du stratège';else if(rc.pourquoiCourt)pqC=rc.pourquoiCourt; /* LABO 10/10 (t4) : le libellé court vient du moteur */else if(rc.pourquoi){const m=COURT_CONS.find(([re])=>re.test(rc.pourquoi));pqC=m?m[1]:''}
  return{tactique:t,consigne:rc.consigne||'normal',pqT,pqC,src:rc.consSource||null}}
/* la ligne sous la consigne : le conseil du coach (le même que le bouton), s'il diffère du réglage en cours */
function ligneConseilConsigne(c){try{const cc=conseilCoach();if(!cc.src||cc.consigne===c.consigne)return'';
  return' <span class="m-conseil">'+(cc.src==='strat'?'Votre stratège conseille : ':'Barnabus conseille : ')+cc.consigne+(cc.pqC&&cc.src!=='strat'?' ('+esc(cc.pqC)+')':'')+'. <button class="lien petit" data-act="consigne" data-v="'+cc.consigne+'">Appliquer</button></span>'}catch(e){return''}}
/* un débutant (club neuf) : tant qu'il ne touche ni au plan ni à la consigne, le coach les règle à chaque journée (solo seulement) */
const cleCoach=()=>(S.saison||1)+'-'+(S.jour||0)+(jcS()?'c':'');
function coachDefaut(){try{if(!S||!S.coachAuto||S.enLigue||S.multi||S.phase!=='saison'||S.fini||S.coachJ===cleCoach())return;
  const cc=conseilCoach();S.choix.consigne=cc.consigne;S.choix.tactique=cc.tactique;S.coachJ=cleCoach()}catch(e){}}
/* 27/12 (Juju : « le rapport d'éclaireur devrait être le rapport du stratège, relié au stratège qu'on a ») : UN SEUL RAPPORT, signé du stratège (nom, niveau).
   Il réunit ce que disaient « l'éclaireur » (rapportEclaireur : tendances, équipe d'en face) et « le rapport de votre stratège » (S.rapport), sans doublon :
   le plan attendu et le plan conseillé viennent de planStratege (comme le terrain et la roue), la consigne, le joueur à surveiller et la confiance de S.rapport.
   Sans stratège : seulement ce que tout le monde sait (leurs derniers plans, leurs absents). Ni plan probable, ni verdict, ni conseil. Aucun calcul du moteur n'a changé. */
const RAP_PROBA=/^(Le plus probable|Difficile de dire|Conseil :)/,RAP_RODAGE=/semble chez eux|^À force de répéter|paraît au palier|^S'ils sortent|^Ils n'ont presque jamais joué/,RAP_CONTRE=/n'est qu'au Brouillon|n'est encore qu'au Brouillon/;
function rapportStratege(moi,adv){const st=moi.staff&&moi.staff.strat,niv0=niv(moi,'strat');
  if(!st||niv0<0){const abs=adv.joueurs.filter(p=>!p.temp&&!p.mort&&(p.blesse>0||p.suspendu>0)),der=derniersPlansHTML(adv);
    return'<div class="panneau m-rap sans"><p class="rap-t">Vous n\'avez pas de stratège</p><p class="note">Voici ce que tout le monde sait d\'eux. Un stratège vous dirait en plus ce qu\'ils préparent, et comment les contrer.</p>'
      +(der||'<p class="note"><b>Leurs derniers matchs :</b> aucun plan connu pour l\'instant.</p>')
      +'<p class="note"><b>Leurs absents :</b> '+(abs.length?abs.map(p=>esc(p.nom)+' <small>('+p.poste.toLowerCase()+', '+(p.blesse>0?(p.sexe==='f'?'blessée':'blessé'):(p.sexe==='f'?'suspendue':'suspendu'))+')</small>').join(', '):'personne, ils sont au complet')+'.</p>'
      +'<div class="ligne-boutons"><button class="discret or" data-act="vue-club" data-v="staff">Voir l\'encadrement</button></div></div>'}
  const E=rapportEclaireur(S,moi,adv),r=S.rapport&&S.rapport.adv===adv.id?S.rapport:null,ps=planStratege(moi,E),{pred,lu,pc,c}=ps,li=x=>'<li>'+x+'</li>',nomE=k=>connaitTac(moi,k)?nomTacPour(moi,k).toLowerCase():'une formation inconnue';
  /* 27/12 (Juju) : chaque niveau garde ce que donnent les précédents (STRAT_DIT, moteur.js) */
  const N=st.niv,nomS=k=>connaitTac(moi,k)?nomTacPour(moi,k).toLowerCase():'une formation inconnue',P=id=>moi.joueurs.find(p=>p.id===id),pn=p=>esc(p.nom.split(' ')[0]);
  const der=r&&r.dernier?r.dernier:dernierPlanDe(S,adv),men=r&&adv.joueurs.find(p=>p.id===r.menace),top=E&&Object.keys(E.tendances||{}).sort((a,b)=>E.tendances[b]-E.tendances[a])[0];
  /* Médiocre : leur dernier plan joué. Correct : + leur plan probable, avec sa confiance */
  const A=[li('Leur dernier plan : '+(der?'<b>'+esc(nomS(der.t))+'</b>, contre '+esc(der.contre)+' ('+der.sc[0]+' – '+der.sc[1]+')':'<b>aucun match joué</b>')+'.')];
  if(N>=1){A.push(li(r&&r.inconnue?'Leur plan probable : <b>une formation inconnue</b>'+(r.genre?', plutôt '+r.genre:'')+'.':pred?'Leur plan probable : <b>'+esc(nomE(pred))+'</b>'+(r&&lu?', sûr à <b>'+Math.round((r.conf||0)*100)+' %</b>':pc?' ('+pc+' chances sur 100)':'')+(r&&r.devine?' : un schéma secret, il l\'a reconnu':'')+(r&&r.maitAdv?'. C\'est leur signature, ils la jouent les yeux fermés':'')+'.':'Leur plan probable reste flou.'));
    if(r)A.push(li('Leur consigne probable : <b>'+NOM_CONSIGNE[r.prediction]+'</b>'+(r.pot?' ; ils pourraient payer l\'arbitre':'')+'.'))}
  /* Bon : qui ils visent, et qui est menacé chez vous */
  let V='';if(N>=2&&r&&r.vises){const v=r.vises,q=v.moi&&P(v.moi),L=[];
    L.push(!v.n?'Il ne les a pas encore vus jouer.':!v.cible?'Ils n\'ont visé personne lors de '+(v.n>1?'leurs '+v.n+' derniers matchs':'leur dernier match')+'.':'Ils visent surtout <b>'+(v.cible==='star'?'le meilleur joueur d\'en face':'les '+v.cible.toLowerCase()+'s')+'</b> ('+pl(v.k,'match')+' sur '+v.n+').');
    if(q)L.push('Le plus menacé chez vous : <b>'+esc(q.nom)+'</b> ('+q.poste.toLowerCase()+').');V='<p class="rap-s">Qui ils visent</p><ul>'+L.map(li).join('')+'</ul>'}
  /* Excellent : leurs habitudes face à une équipe comme la vôtre */
  let H='';if(N>=3&&r&&r.face){const f=r.face,L=[],ge=GENRES[f.genre];
    if(f.n)L.push('Face à une équipe '+ge+', ils ont joué <b>'+esc(nomS(f.plan))+'</b> '+(f.n>1?pl(f.kp,'fois')+' sur '+f.n:'la seule fois')+', le plus souvent en consigne <b>'+NOM_CONSIGNE[f.cons]+'</b>.');
    if(f.coach)L.push((f.n?'Leur':'Il ne les a pas vus face à une équipe '+ge+', mais leur')+' entraîneur aime alors <b>'+esc(nomS(f.coach))+'</b>.');
    if(!L.length)L.push('Il ne les a pas encore vus face à une équipe '+ge+'.');H='<p class="rap-s">Face à une équipe comme la vôtre</p><ul>'+L.map(li).join('')+'</ul>'}
  /* son conseil */
  const rien=c==='equilibre'&&!(pred&&forceBat('equilibre',pred)>0),con=r?r.conseil:E&&E.consigne?E.consigne.k:null;
  const nC=esc(nomTacPour(moi,c).toLowerCase()),C='<p class="ecl-strat"><b>Son conseil :</b> '+(r&&r.inconnue?'le plan <b>'+nC+'</b>, faute de mieux':!pred?'il n\'en sait pas assez pour choisir votre plan':rien?'l\'<b>Équilibré</b>, aucun de vos plans ne contre le leur sans risque':(N?'':'s\'ils recommencent, ')+'le plan <b>'+nC+'</b>, qui contre '+(N?'le leur':'celui-là')+' (+'+pctFace(c,pred)+' %)')
    +(con?'&nbsp;; consigne <b>'+NOM_CONSIGNE[con]+'</b>':'')+'.</p>';
  /* Légendaire : le meilleur réglage complet, à suivre en un geste */
  let X='';if(N>=4&&typeof conseilComplet==='function'){const k=conseilLeg();
    X='<div class="rap-leg"><p class="rap-s">Son réglage complet</p>'+(!k?'<p class="note">Il rejoue le match dans sa tête…</p>':(()=>{const q=id=>adv.joueurs.find(p=>p.id===id);
      return'<ul>'+[li('Plan : <b>'+esc(nomTacPour(moi,k.tactique).toLowerCase())+'</b> ; consigne <b>'+NOM_CONSIGNE[k.consigne]+'</b>.'),
        ouvert('ordres')?li(k.vise&&P(k.vise.par)&&q(k.vise.id)?'Viser : <b>'+pn(P(k.vise.par))+'</b> sur <b>'+esc(q(k.vise.id).nom)+'</b>.':'Viser : personne, chacun joue son jeu.'):'',
        ouvert('ordres')?li(k.garde&&P(k.garde.par)&&P(k.garde.id)?'Protéger : <b>'+pn(P(k.garde.par))+'</b> couvre <b>'+esc(P(k.garde.id).nom)+'</b>.':'Protéger : personne.'):''].join('')+'</ul>'
        +(suitConseil(k)?'<p class="note rap-ok">✓ Vos réglages suivent ses conseils.</p>':'<div class="ligne-boutons"><button class="discret or" data-act="suivreStrat">Suivre ses conseils</button></div>')})())+'</div>'}
  /* leur équipe : ce qui se voit (composition, joueur à surveiller), puis leur style (Correct et plus) */
  const niveauDe=t=>/^Composition probable/.test(t)?0:/^Leur entraîneur a sa réputation|dernière rencontre|qui ressemblent|équipes comme la vôtre/.test(t)?3:1;
  const B=((E&&E.lignes)||[]).filter(t=>niveauDe(t)<=N&&!RAP_PROBA.test(t)&&!/^Leur entraîneur a sa réputation/.test(t)&&!/presque jamais joué/.test(t)&&!(RAP_RODAGE.test(t)&&(top!==pred||r&&r.inconnue))&&!(RAP_CONTRE.test(t)&&E.conseil!==c)&&!(men&&/^Le joueur à surveiller/.test(t))&&!(r&&E.consigne&&t===E.consigne.t)).map(t=>li(esc(t.replace(/(\d+(?:,\d+)?) carton\(s\)/,(m,n)=>n+' carton'+(parseFloat(n.replace(',','.'))>=2?'s':''))).replace(/ ;/g,'&nbsp;;')));
  if(men)B.splice(1,0,li('Le joueur à surveiller : <b>'+esc(men.nom)+'</b> ('+men.poste.toLowerCase()+', '+nbTxt(men.sb,'but')+' cette saison).'));
  const fr=((r&&r.froids)||[]).map(P).filter(Boolean);
  if(fr.length)B.push(li('Chez vous : <b>'+listeEt(fr.map(p=>esc(p.nom)))+'</b> '+(fr.length>1?'ne s\'entendent':'ne s\'entend')+' avec personne ; trop de joueurs comme ça parmi les titulaires, et c\'est le vestiaire glacial.'));
  const cur=S.choix.tactique||'equilibre',cit=CITATIONS[st.niv]||[''];
  return'<details class="panneau m-rap" open><summary><span class="rap-t">Rapport '+deNom(esc(st.nom))+'</span> <small>stratège '+NIV[st.niv].toLowerCase()+'</small></summary><div class="rapport">'
    +'<p class="note rap-cit">'+cit[((S.saison||1)*3+(S.jour||0))%cit.length]+'</p><p class="rap-s">'+(N?'Ce qu\'ils préparent':'Ce qu\'ils ont joué')+'</p><ul>'+A.join('')+'</ul>'+V+H+(X||C
    +(c!==cur&&pred&&tacDispo().includes(c)?'<div class="ligne-boutons"><button class="discret or" data-act="tactique" data-v="'+esc(c)+'">Jouer '+esc(nomTacPour(moi,c).toLowerCase())+'</button></div>':''))
    +(B.length?'<p class="rap-s">Leur équipe</p><ul>'+B.join('')+'</ul>':'')
    +(r&&N?raisonsHTML(r)+'<div class="confiance"><div class="barre-conf"><i style="width:'+Math.round((r.conf||0)*100)+'%"></i></div><span>Confiance : <b>'+Math.round((r.conf||0)*100)+' %</b> <small>(au mieux '+Math.round(K.fiab[st.niv+1]*100)+' % pour ce stratège)</small></span></div>':'')
    +(r?'<p class="note" style="margin-top:4px">S\'il a vu juste sur leur consigne et que vous suivez la sienne : +'+K.plan[st.niv+1]+' % sur le terrain.</p>':'')+'</div></details>'}
/* 27/12 : le réglage complet du stratège légendaire. Calculé après l'affichage (il rejoue le match un bon millier de fois), gardé tant que rien n'a changé dans les deux équipes. */
let legC={cle:'',r:null,calcul:false};
function cleLeg(){const moi=moiT(),pm=prochainMatch(S);return pm?[S.saison,S.jour,jcS()?'c':'',pm.adv.id,onzeDe(moi).tit.map(p=>p.id+':'+Math.round(p.forme)).join(),onzeDe(pm.adv).tit.map(p=>p.id).join()].join('|'):''}
function conseilLeg(){const c=cleLeg();if(legC.cle===c)return legC.r;if(!legC.calcul){legC.calcul=true;setTimeout(()=>{legC.calcul=false;if(!S||cleLeg()!==c)return;let r=null;try{r=conseilComplet(S,moiT(),100)}catch(e){r=null}legC={cle:c,r,calcul:false};if(vue==='vestiaire'&&sous.vestiaire==='match')rendre()},60)}return null}
function suitConseil(k){const c=S.choix,O=ordresValides(S),A=JSON.stringify(Object.keys(k.ordres).sort().map(i=>[i,k.ordres[i].k,k.ordres[i].id])),B=JSON.stringify(Object.keys(O).sort().map(i=>[i,O[i].k,O[i].id]));return(c.tactique||'equilibre')===k.tactique&&c.consigne===k.consigne&&(!ouvert('ordres')||A===B)}
/* le bouton « Suivre ses conseils » : plan, consigne, qui viser, qui protéger (une mission par joueur ; le marquage en place reste s'il ne gêne pas) */
function suivreStratege(){const k=conseilLeg();if(!k)return;const c=S.choix;c.tactique=k.tactique;c.consigne=k.consigne;if(ouvert('ordres')){c.ordres={};Object.keys(k.ordres).forEach(i=>donnerMission(c,+i,k.ordres[i].k,k.ordres[i].id))}Son.jouer('bascule')}
function blocEclaireur(moi,adv){let h='';try{h+=rapportStratege(moi,adv)}catch(e){}
  try{const mu=murmureHTML(adv);if(mu)h+='<div class="panneau m-ecl murmure-p">'+mu+'</div>'}catch(e){} /* 19/12 : le don du Casque */
  /* après un match : « votre plan, la semaine dernière » (le bilan privé du moteur, s'il existe) */
  try{const g=(S.gazettes||[])[S.gazettes.length-1],b=g&&g.pourquoi&&g.pourquoi.plan;
    const f=!b&&(typeof explicationPlan==='function'?explicationPlan:null),x=b?'<p><b>'+esc(b.verdict||'')+'</b></p>'+lignesDe(b.lignes||[])+(b.conseil?'<p class="note">'+esc(b.conseil)+'</p>':''):f?lignesDe(f(S,moi)):'';
    if(x&&(S.jour||0)>0)h+='<details class="panneau m-ecl"><summary><span class="t">Votre plan, la semaine dernière</span>'+(b&&b.verdict?' <small>'+esc(b.verdict.toLowerCase().replace(/\.$/,''))+'</small>':'')+'</summary>'+x+'</details>'}catch(e){}
  return h?'<section class="bloc m-eclaireur">'+h+'</section>':''}
/* LABO 10/10 : ce qui est réglé, en une ligne, sous « Jouer la journée » (plan · consigne · titulaires · entraînement) */
function resumePret(){try{const moi=moiT(),c=S.choix||{},T=TACTIQUES[c.tactique||'equilibre'];const n=fmtPlaces(places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp)));
  const m=modeEntr(),aj=aCompleter(moi);return'<small class="pret-res">'+esc(T?nomTacPour(moi,c.tactique||'equilibre'):'Plan')+' · '+(c.consigne||'normal')+' · '+(aj?'<span class="fp-r">'+n+'/'+NB_TIT+(aj.L.length?', le coach complète':'')+'</span>':n+'/'+NB_TIT)+' · entraînement '+(m==='conseil'?'conseillé':m==='repos'?'repos':m==='prog'?'mon programme':'à la carte')+'</small>'}catch(e){return''}}
function marquerNotionVue(v){if(!S)return;if(S.enLigue){const o=notL();if(!(o.vues||[]).includes(v)){o.vues=(o.vues||[]).concat(v);ecrireNotL(o)}return}if(!(S.notionsVues||[]).includes(v)){S.notionsVues=(S.notionsVues||[]).concat(v);sauver()}}
function blocNotion(){const k=aideCourante('notion',()=>notionAPresenter(),k=>marquerNotionVue(k));if(!k||!NOTIONS[k])return'';const N=NOTIONS[k],dec=S.notions&&S.notions[k]==='declic'&&N.declic;
  return'<section class="bloc"><details class="notion-l"><summary><img src="img/guide_barnabus.jpg" alt="" width="34" height="34"><span>Nouveau : <b>'+minus1(N.titre)+'</b></span><i>?</i></summary><div class="notion-c"><p>'+(dec?'<i>'+N.declic+'</i> ':'')+N.t+'</p><div class="ligne-boutons"><button class="discret or" data-act="notionOk" data-v="'+k+'">Compris</button><button class="lien petit" data-act="toutAfficher">Je connais : tout afficher</button></div></div></details></section>'}
/* ce qui reste caché, en une ligne (pour la carte « Bientôt ») */
function notionsCachees(){if(!decNot())return[];return Object.keys(NOTIONS).filter(k=>!notionVue(k)).map(k=>NOTIONS[k]).concat(DEC_PALIERS.filter(p=>decouv()<p.n).map(p=>({titre:p.titre,j:p.j})))}
/* les chiffres de la liste d'équipe : note, forme, état (par défaut) ou toutes les notes (au choix, sur cet appareil) */
function notesDetaillees(){try{return localStorage.getItem('wb-chiffres')==='tous'}catch(e){return false}}
/* l'indicateur d'état d'un joueur, un seul symbole : la chose la plus urgente */
function etatJ(p){
  if(p.blesse>0)return{c:'bl',s:'✚',t:'Blessé'+(p.sexe==='f'?'e':'')+' : encore '+pl(p.blesse,'match')+' sans jouer.'};
  if(p.suspendu>0)return{c:'bl',s:'⛔',t:'Suspendu'+(p.sexe==='f'?'e':'')+' : encore '+pl(p.suspendu,'match')+'.'};
  if(p.conge>0)return{c:'bl',s:'✈',t:(p.enStage?'En stage':'Absent')+' : encore '+pl(p.conge,'match')+'.'};
  if(p.forme<40)return{c:'f',s:'!',t:'Épuisé'+(p.sexe==='f'?'e':'')+' (forme '+Math.round(p.forme)+') : '+(p.sexe==='f'?'elle':'il')+' joue nettement moins bien et se blesse plus. Repos, ou un remplaçant frais.'};
  if(p.forme<55)return{c:'m',s:'▾',t:'Fatigué'+(p.sexe==='f'?'e':'')+' (forme '+Math.round(p.forme)+') : le repos à l\'entraînement '+(p.sexe==='f'?'la':'le')+' remettra d\'aplomb.'};
  if(p.sj%3===2)return{c:'m',s:'🟨',t:'Deux cartons jaunes : au prochain, '+(p.sexe==='f'?'elle est suspendue':'il est suspendu')+'.'};
  return{c:'b',s:'●',t:'En état de jouer.'}}
/* LABO : en ligue, les amis qui n'ont jamais choisi se voient proposer une fois le mode simple (rien ne change tant qu'ils ne répondent pas) */
function proposerModeSimple(){return'';if(!S||!(S.enLigue||S.multi)||modeSimple())return'';try{if(localStorage.getItem('wb-mode')||localStorage.getItem('wb-astuce-modeSimple'))return''}catch(e){return''}
  return'<section class="bloc"><div class="astuce" role="note"><span><b>Trop de boutons ?</b> Le mode simple ne garde que l\'essentiel : titulaires, entraînement, consigne et plan de jeu. Vous pourrez revenir au mode expert à tout moment.</span><span class="ligne-boutons"><button class="discret or" data-act="modeJeu" data-v="simple">Passer en simple</button><button class="discret" data-act="astuceOk" data-v="modeSimple">Garder tout</button></span></div></section>'}
function modeSimple(){return false; /* LABO (15/12) : un seul mode, l'écran du match replie lui-même les ordres avancés */if(S&&S.decouverte&&!S.multi&&!S.enLigue&&S.saison===1)return!ouvert('ordres');try{return localStorage.getItem('wb-mode')==='simple'}catch(e){return false}}
function choisirMode(m){try{localStorage.setItem('wb-mode',m)}catch(e){}}
function blocModeSimple(c,r){const moi=moiT(),L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  return'<section class="bloc"><div class="panneau choix mode-simple"><div><span class="t">Plan de jeu <button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button></span><div class="seg tactiques">'+L.map(k=>'<button data-act="tactique" data-v="'+k+'" aria-pressed="'+(cur===k)+'"'+(TACTIQUES[k].secret?' class="secret"':'')+'>'+TACTIQUES[k].court+(r&&r.tacConseil===k?' ★':'')+'</button>').join('')+'</div><p class="effet">'+esc(TACTIQUES[cur].desc)+'</p></div>'
    +'<p class="note" style="margin:8px 0">Mode simple : le marquage, les ordres aux joueurs, le pot-de-vin et le plan de mi-temps sont cachés, votre équipe joue sans.</p>'
    +(moi.strat&&moi.strat.carnet&&moi.strat.carnet.length?'<p style="margin:0 0 8px"><button class="discret or" data-act="carnet">Album des signatures ('+compteAlbum(moi)+')</button></p>':'')
    +(S.decouverte&&prochainPalier()?'<p class="note prochain-palier" style="margin:0 0 8px"><b>Bientôt :</b> '+minus1(prochainPalier().titre)+', après la '+prochainPalier().j+'e journée.</p><button class="discret" data-act="modeJeu" data-v="expert">Je connais : tout débloquer</button>'
      :((S.saison>1||S.jour>=6)?'<p class="note" style="margin:0 0 8px"><b>Vous maîtrisez les bases.</b> Le mode expert ajoute de quoi viser un joueur adverse, prévoir la mi-temps et choisir une signature.</p>':'')+'<button class="discret or" data-act="modeJeu" data-v="expert">Passer en mode expert</button>')+'</div></section>'}
/* LABO : taille du texte (accessibilité) */
function texteActuel(){try{return localStorage.getItem('wb-texte')||'normal'}catch(e){return'normal'}}
function appliquerTexte(k){const c=document.documentElement.classList;c.remove('texte-grand','texte-tresgrand');if(k==='grand')c.add('texte-grand');if(k==='tresgrand')c.add('texte-tresgrand')}
function blocTexte(){const t=texteActuel();return'<div class="seg"><button data-act="texte" data-v="normal" aria-pressed="'+(t==='normal')+'">Normal</button><button data-act="texte" data-v="grand" aria-pressed="'+(t==='grand')+'">Grand</button><button data-act="texte" data-v="tresgrand" aria-pressed="'+(t==='tresgrand')+'">Très grand</button></div>'}
function blocChoixMode(){const s=modeSimple();return'<div class="seg mode-jeu"><button data-act="modeJeu" data-v="simple" aria-pressed="'+s+'">Simple</button><button data-act="modeJeu" data-v="expert" aria-pressed="'+!s+'">Expert</button></div><p class="note" style="margin:4px 0 0">'+(s?'Simple : l\'essentiel seulement (titulaires, entraînement, consigne, plan de jeu). Idéal pour débuter.':'Expert : tous les réglages (marquage, ordres, pot-de-vin, plan de mi-temps, stages, carnet des schémas).')+'</p>'}
/* LABO 10/10 (t4) : une aide se replie seule une fois vue. Elle reste à l'écran où on l'a découverte (le temps de la lire, ou de toucher « Compris »),
   et ne revient plus dès qu'on change d'écran ou de page. marquer() la note comme vue tout de suite (après l'affichage). */
const AIDES_VUES={};
let visiteCle='',visiteN=0;
function ecranAide(){const c=vue+':'+(sous[vue]||'')+(vue==='gazette'?':'+pageG+':'+(numero<0&&S?(S.gazettes||[]).length:numero):'');if(c!==visiteCle){visiteCle=c;visiteN++}return c+'#'+visiteN}
function aideUneFois(cle,dejaVue,marquer){const ici=ecranAide();if(AIDES_VUES[cle]!==undefined)return AIDES_VUES[cle]===ici;if(dejaVue)return false;AIDES_VUES[cle]=ici;setTimeout(()=>{try{marquer()}catch(e){}},0);return true}
/* une carte de Barnabus à la fois : celle qu'on a sous les yeux reste jusqu'au changement d'écran, puis la suivante (s'il y en a) */
const AIDES_COUR={};
function aideCourante(type,choisir,marquer){const ici=ecranAide(),c=AIDES_COUR[type];if(c&&c.ici===ici)return c.k;const k=choisir();if(k==null){delete AIDES_COUR[type];return null}AIDES_COUR[type]={ici,k};setTimeout(()=>{try{marquer(k)}catch(e){}},0);return k}
/* LABO : petites astuces qui s'affichent une seule fois */
function astuce(cle,texte){let vu=false;try{vu=!!localStorage.getItem('wb-astuce-'+cle)}catch(e){return''}if(!aideUneFois('ast:'+cle,vu,()=>localStorage.setItem('wb-astuce-'+cle,'1')))return'';return'<div class="astuce" role="note"><span>'+svg('ampoule')+' '+texte+'</span><button class="discret" data-act="astuceOk" data-v="'+cle+'">Compris</button></div>'}
/* LABO : composer son équipe au toucher : un joueur, puis un autre, et ils s'échangent */
let selJ=null;
function echangerJ(T,a,b){/* a et b : deux joueurs disponibles ; on échange leurs rôles (titulaire ou place sur le banc) */
  const ia=T.joueurs.indexOf(a),ib=T.joueurs.indexOf(b);
  const ra={t:a.titulaire,b:a.auBanc,r:a.reserve},rb={t:b.titulaire,b:b.auBanc,r:b.reserve};
  a.titulaire=!!rb.t;b.titulaire=!!ra.t;if(rb.b)a.auBanc=true;else delete a.auBanc;if(ra.b)b.auBanc=true;else delete b.auBanc;
  if(rb.r)a.reserve=true;else delete a.reserve;if(ra.r)b.reserve=true;else delete b.reserve; /* 17/12 : la réserve s'échange aussi */
  if(a.titulaire)delete a.auBanc;if(b.titulaire)delete b.auBanc;
  [T.joueurs[ia],T.joueurs[ib]]=[T.joueurs[ib],T.joueurs[ia]];
  /* LABO : un joueur entier qui remplace un rat prend aussi la place d'un second rat (le plus faible sort) */
  const tit=T.joueurs.filter(x=>dispo(x)&&x.titulaire),entre=a.titulaire?a:b;
  while(places(tit)>NB_TIT+EPS_PL){const r=tit.filter(x=>x!==entre&&x.race==='rat').sort((x,y)=>puissance(x)-puissance(y))[0]||tit.filter(x=>x!==entre).sort((x,y)=>puissance(x)-puissance(y))[0];if(!r)break;r.titulaire=false;r.auBanc=true;tit.splice(tit.indexOf(r),1);compoMsg=r.nom+' sort aussi : un joueur entier prend la place de deux rats.'}}
function choisirJ(id){const moi=moiT(),p=moi.joueurs.find(x=>x.id===id);if(!p)return;
  if(selJ===null||selJ===id){selJ=selJ===id?null:id;Son.jouer('bascule');return}
  const a=moi.joueurs.find(x=>x.id===selJ);if(!a){selJ=id;return}
  if(!dispo(a)||!dispo(p)){selJ=id;return}
  const{tit}=onzeDe(moi);const surT=x=>tit.includes(x);
  if(surT(a)&&surT(p)&&a.titulaire&&p.titulaire){selJ=id;return}/* deux titulaires : rien à échanger, on change juste de joueur */
  /* un remplaçant automatique (en pointillé) compte comme un joueur du banc qui entrerait */
  if(surT(a)&&!a.titulaire)a.titulaire=true;if(surT(p)&&!p.titulaire)p.titulaire=true;
  echangerJ(moi,a,p);selJ=null;Son.jouer('confirme')}
/* LABO : les offres d'autres clubs, en début de saison (carrière d'entraîneur, solo) */
function blocOffresClub(){const O=S.offresClub;if(!O||O.saison!==S.saison||S.jour>0||S.enLigue)return'';
  return'<section class="bloc"><div class="panneau offres-club"><span class="t">Le téléphone sonne</span><p class="note" style="margin:4px 0 8px">D\'autres présidents veulent de vous. Vous partiriez avec votre encadrement, votre carnet de schémas, votre maîtrise et votre palmarès ; le club garde ses joueurs et sa caisse. Offres valables jusqu\'au premier match.</p>'
    +O.liste.map(o=>{const T=S.teams.find(x=>x.id===o.id);if(!T)return'';const n=T.joueurs.filter(p=>p.leg).length;
      return'<div class="offre-club" style="--c:'+T.couleur+'"><b>'+esc(T.nom)+'</b><span>'+(o.type==='ambition'?'Un club plus fort, qui vise le haut du tableau.':'Un club en détresse : mission sauvetage, prime de '+o.prime+' po à la signature.')+' Caisse : '+T.or+' po · effectif : '+T.joueurs.length+' joueurs'+(n?' dont '+pl(n,'légende'):'')+'.</span><div class="ligne-boutons"><button class="discret" data-act="club" data-id="'+T.id+'">Observer</button><button class="discret or" data-act="offreClub" data-id="'+T.id+'">Signer</button></div></div>'}).join('')
    +'<button class="discret" data-act="resterClub">Rester fidèle à mon club</button></div></section>'}
/* volumes de la musique et des bruitages */
function curseursSon(){const c=(k,l)=>'<label class="vol">'+l+' <input type="range" min="0" max="100" step="5" data-vol="'+k+'" value="'+(Son.reg[k]??100)+'" aria-label="Volume : '+l.toLowerCase()+'"><output>'+(Son.reg[k]??100)+' %</output></label>';
  return'<div class="vols">'+c('volM','Musique')+c('volS','Bruitages')+'</div>'
    +'<p class="note" style="margin:10px 0 4px">Bruit des boutons (touchez pour écouter) :</p><div class="seg clics">'+Object.entries(Son.CLICS_NOMS).map(([k,l])=>'<button data-act="clicSon" data-v="'+k+'" aria-pressed="'+((Son.reg.clic||'ancien')===k)+'">'+l+'</button>').join('')+'</div>'}
document.addEventListener('input',ev=>{const b=ev.target;if(!b||!b.dataset||!b.dataset.vol)return;Son.volume(b.dataset.vol,b.value);const o=b.nextElementSibling;if(o)o.textContent=b.value+' %'});
document.addEventListener('change',ev=>{const b=ev.target;if(b&&b.dataset&&b.dataset.vol==='volS')Son.jouer('piece')});
function ligneJ(p,mode,rang,nb){
  const moi=moiT(),out=!dispo(p),tit=p.titulaire&&!out;
  const st=(l,k)=>{const r=rangStat(p,k);return'<span class="r'+r+'"'+aide(AIDE[l]+' Pour un '+p.poste.toLowerCase()+', c\'est la note '+RANG_NOM[r]+'. Plafond : '+(p.mystere?'inconnu':p.cap[k])+'.')+'>'+l+(RANG_MARQ[r]?'<i>'+RANG_MARQ[r]+'</i>':'')+' <b>'+p[k]+'</b>'+(p[k]>=p.cap[k]?'<em>MAX</em>':'')+'</span>'};const vp='<span class="vp"'+aide(AIDE.poste)+'>POSTE <b>'+notePoste(p)+'</b></span>';
  let d='';
  if(mode==='equipe'){
    d='<button class="mini'+(tit?' on':'')+'" data-act="titulaire" data-id="'+p.id+'" aria-pressed="'+tit+'" '+(out?'disabled':'')+' title="'+esc(AIDE.titulaire)+'">'+(out?(p.blesse>0?'Soins':'Tribune'):tit?'Titulaire':rang===0?'Auto':'Banc '+rang)+'</button>';
    if(!out&&!tit&&rang>0)d+='<div class="ordre"><button data-act="monter" data-id="'+p.id+'" aria-label="Plus tôt" '+(rang<=1?'disabled':'')+'>▲</button><button data-act="descendre" data-id="'+p.id+'" aria-label="Plus tard" '+(rang>=nb?'disabled':'')+'>▼</button></div>';
  }else if(mode==='sel'){
    d=out?'<span class="note" style="margin:0">'+(p.blesse>0?'Aux soins':'En tribune')+'</span>':'<button class="mini'+(tit?' on':'')+'" data-act="titulaire" data-id="'+p.id+'" aria-pressed="'+tit+'">'+(tit?'Au banc':'Titulaire')+'</button>';
    d+='<button class="mini" data-act="fiche" data-id="'+p.id+'">Fiche</button>';
  }else if(mode==='entr'){
    d=p.blesse>0?'<span class="note" style="margin:0">Aux soins</span>':'<div class="entr-mini">'+Object.keys(ENTR).map(k=>'<button data-act="entr" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(p.entr===k)+'"'+(k===conseilEntr(p)?' class="conseil"':'')+' title="'+esc((k===conseilEntr(p)?'Conseillé. ':'')+AIDE[k]+(k!=='repos'&&p[k]>=p.cap[k]?' Plafond atteint.':''))+'"'+(k!=='repos'&&p[k]>=p.cap[k]?' disabled data-max="1"':'')+'>'+(k==='repos'?'Rep.':ENTR[k].court)+(k!=='repos'&&p[k]>=p.cap[k]?'<small>MAX</small>':'')+'</button>').join('')+'</div>';
  }
  const vign='<button class="lj-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" style="--c:'+moi.couleur+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+POSTES[p.poste].court+'</span></button>';
  /* LABO : le stage individuel, en petite case sous la vignette (onglet Entraînement, mode expert) */
  const stg=mode==='entr'&&!modeSimple()&&!p.temp&&!p.pret?(p.enStage?'<span class="stage-btn en">En stage</span>':p.stageS===S.saison?'<span class="stage-btn fait" title="Un seul stage par joueur et par saison">Stage fait</span>':'<button class="stage-btn" data-act="stageVu" data-id="'+p.id+'" title="Envoyer ce joueur en stage individuel" aria-label="Envoyer en stage">+ stage</button>'):'';
  return'<div class="lj'+(out?' out':'')+(tit&&mode==='equipe'?' tit':'')+(p.leg?' leg':'')+'">'+(stg?'<div class="lj-gauche">'+vign+stg+'</div>':vign)
    +'<div class="lj-c"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+pastillePlace(p,mode)+'<span class="age"'+aide(etapeAge(p.age||25)[1]+' : '+etapeAge(p.age||25)[2]+'.')+'>'+ageCourt(p)+'</span>'
    +'<div class="lj-s">'+vp+st('FOR','f')+st('VIT','v')+st('ADR','t')+'<span'+aide('Spécialité '+SPECIALITES[p.race].nom+' : '+effetSpe(p))+'>SPÉ <b>'+(p.sp||0)+'</b></span><span class="fo '+(p.forme>=65?'b':p.forme>=40?'m':'f')+'"'+aide(AIDE.Forme)+'>FORME <b>'+Math.round(p.forme)+'</b></span></div>'
    +'<div class="lj-f"'+aide(AIDE.Forme)+'><i class="'+(p.forme>=65?'b':p.forme>=40?'m':'f')+'" style="width:'+Math.round(p.forme)+'%"></i></div>'
    +'<div class="puces"><span class="puce peuple"'+aide((RACES[p.race]||{}).atout||'')+'>'+esc(nomPeuple(p))+'</span>'+pucesC(p)+pucesCarriere(p)+pucesCache(p)+'</div></div><div class="lj-d">'+d+'</div></div>';
}
function resumeEtats(T){
  const{tit}=onzeDe(T);const actifs=etatsDe(T,tit);const n=compterPostes(tit);
  {/* LABO (15/12) : un seul chiffre net, les deux états qui pèsent le plus ; le détail s'ouvre d'un geste */
    let A=1,D=1;actifs.forEach(e=>{A*=e.att||1;D*=e.def||1});const poids=e=>Math.abs((e.att||1)-1)+Math.abs((e.def||1)-1)+(e.style?.05:0);
    const top=actifs.slice().sort((a,b)=>poids(b)-poids(a)).slice(0,2),cl=x=>x>1.001?'fp-v':x<.999?'fp-r':'';
    return'<div class="vest-net"><span class="t">Bonus d\'équipe</span>'+(actifs.length?'<b class="'+cl(A)+'">'+pctF(A)+' en attaque</b> · <b class="'+cl(D)+'">'+pctF(D)+' en défense</b>':'<span class="note" style="margin:0">aucun bonus pour l\'instant</span>')+'</div>'
      +(top.length?'<div class="etats">'+top.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'. Condition : '+e.cond+'.')+'>'+e.nom+'</span>').join('')+(actifs.length>2?'<span class="note" style="margin:0 0 0 4px">+ '+(actifs.length-2)+'</span>':'')+'</div>':'')
      +'<details class="regles vest-det"><summary>Le détail</summary>'+resumeEtatsDetail(tit,actifs,n)+'</details>'}
  return resumeEtatsDetail(tit,actifs,n)}
function resumeEtatsDetail(tit,actifs,n){
  return famillesHTML(actifs)+schemaLiens(tit,actifs)+'<div class="equilibre"'+aide('Le nombre de titulaires à chaque poste. En rouge : un poste vide, qui coûte un malus.')+'>'+POSTE_IDS.map(po=>'<div class="'+(n[po]||po==='Pilier'||po==='Magicien'||po==='Trois-quarts'||couvertTQ(tit,po)||n.Cogneur>=5||n.Coureur>=4||n.Passeur>=4?'':'manque')+'"><b>'+n[po]+'</b><span>'+POSTES[po].pl+(po==='Trois-quarts'&&n[po]?' <small>'+rolesTQTexte(tit)+'</small>':'')+'</span></div>').join('')+'</div>'
    +'<div class="etats">'+(actifs.length?actifs.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'. Condition : '+e.cond+'.')+'>'+e.nom+'</span>').join(''):'<span class="note" style="margin:0">Aucun bonus d\'équipe actif.</span>')+'</div>';
}
/* LABO : composition en deux listes, « En jeu » et « Banc » ; chaque joueur sur une ligne avec toutes ses notes ;
   on le fait passer d'une liste à l'autre d'une touche (flèche) ou en le glissant par sa poignée ⠿ */
/* LABO : les pastilles de ce qui rend un joueur spécial (pouvoir, trait, spécialité, capacité…), en petit sous son nom */
const ICO_SPE={halfelin:'🥧',orque:'✊',gobelin:'💣',elfe:'💨',elfenoir:'🗡',nain:'⛨',humain:'⚑',mastodonte:'⛰',chaos:'✺'};
function pucesMini(p){const Q=(cl,txt,t)=>'<span class="pm '+cl+'"'+aide(t)+'>'+txt+'</span>';const D=notesDetaillees(),TR=notionVue('traits');let h=p.poste==='Magicien'?Q('mage','🪄','Magicien : lance des sorts pendant le match'):'';
  if(D&&p.blesse>0)h+=Q('al','✚ '+pl(p.blesse,'match'),'Blessé : encore '+pl(p.blesse,'match')+' sans jouer');if(D&&p.suspendu>0)h+=Q('al','Suspendu '+pl(p.suspendu,'match'),'Suspendu : encore '+pl(p.suspendu,'match'));if(D&&p.conge>0)h+=Q('al','Absent '+pl(p.conge,'match'),(p.enStage?'En stage':'Absent')+' : encore '+pl(p.conge,'match'));
  if(D&&p.age)h+=Q('age',p.age+' ans',p.age>=30?'Vétéran : il déclinera bientôt':p.age<=21?'Jeune : il progresse encore':'Âge');
  if(p.leg){const L=(legendeDe(p.leg)||legMaison(p)),v=pvVu(L.pv,p);h+=Q('leg','✦ '+esc(v.nom),'Légende. '+v.nom+' : '+v.desc)}
  else{const v=superCap(p);if(v)h+=Q('sup','⚡ '+esc(v.nom),'Super capacité. '+v.nom+' : '+v.desc);if(p.etoiles)h+=Q('et','★'.repeat(p.etoiles),'Étoiles de carrière')}
  if(TR&&p.trait&&p.trait!=='aucun'&&TRAITS[p.trait])h+=Q('tr',esc(TRAITS[p.trait].nom),TRAITS[p.trait].nom+' : '+(TRAITS[p.trait].desc||''));
  if(TR&&(p.sp||0)>=25&&SPECIALITES[p.race])h+=Q('sp',(ICO_SPE[p.race]||'◆')+' '+esc(SPECIALITES[p.race].nom),SPECIALITES[p.race].nom+' niveau '+NIV_SPE(p.sp)+' : '+SPECIALITES[p.race].desc);
  if(TR&&p.don&&DONS[p.don])h+=Q('don','✚ '+esc(DONS[p.don].nom),DONS[p.don].nom+' : '+DONS[p.don].desc);
  if(D&&p.sj%3)h+=Q('ja','🟨 '+p.sj%3,'Cartons jaunes : suspendu au troisième');
  if(p.loc)h+=Q('ga','Prêté'+(p.sexe==='f'?'e':''),'Prêté par '+esc(p.loc.nom)+(p.loc.reste>=99?' jusqu\'à la fin de la saison':', encore '+pl(p.loc.reste,'journée')));
  if(p.veteran)h+=Q('tr','Vétéran','Vétéran sorti de sa retraite');if(p.ressuscite)h+=Q('ga','Ressuscité','Ressuscité par Krom (saison '+p.ressuscite.s+') : mort au combat, relevé en squelette');if(p.mercenaire)h+=p.mythe?Q('ga','Mythique','Joueur mythique : un seul match, et personne ne meurt sous sa garde'):Q('al','Mercenaire','Ne joue qu\'un match');if(p.pret)h+=Q('al','Prêté','Prêté pour un seul match');if(p.jeune&&!p.saisons)h+=Q('ga','Recrue','Jeune recrue');
  return h?'<span class="rj-puces">'+h+'</span>':''}
function ligneCompo(p,zone,rang,B,rp){const out=!dispo(p),fo=p.forme>=65?'b':p.forme>=40?'m':'f';
  const c=(k,v)=>'<span class="rc-s r'+rangStat(p,k)+'">'+v+'</span>';
  return'<div class="rj'+(out?' out':'')+(rp?' auto':'')+(mcSel?(mcSel.id===p.id?' pris':mcPossible(mcSel,p,zone)?' offert':' muet'):'')+(flashJ.includes(p.id)?' bouge':'')+'" data-id="'+p.id+'" data-zone="'+zone+'">'
    +(p.pret||p.krom||p.mercenaire?'<span class="poignee vide"></span>':'<span class="poignee" data-id="'+p.id+'" aria-label="Glisser '+esc(p.nom)+'">⠿</span>')
    +'<button class="rj-img '+cad(p)+(brille(p)?' brille':'')+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"'+(p.blesse>0?' title="Blessé : encore '+pl(p.blesse,'match')+'"':p.suspendu>0?' title="Suspendu : encore '+pl(p.suspendu,'match')+'"':'')+'><span class="rj-clip"><img alt="" draggable="false" src="'+img(p.race,p.tete)+'">'+(out?'<span class="bandeau-bl'+(p.blesse>0?'':' susp')+'">'+(p.blesse>0?'Blessé':'Suspendu')+'</span>':'')+'</span>'+eclat(p)+'</button>'
    +'<button class="rj-nom" data-act="fiche" data-id="'+p.id+'"><b>'+badgeBras(p,B)+esc(p.nom.split(' ')[0])+'</b><small>'+(rang&&!out?'<em class="rj-rang">#'+rang+'</em> ':'')+'<span class="rj-pc">'+POSTES[p.poste].court+' · </span>'+(out?(p.blesse>0?'soins '+p.blesse+' j':'tribune'):rp?'<em class="rj-remp">'+esc(rp)+'</em>':'<span class="rj-peuple">'+esc(nomPeuple(p))+'</span>')+'</small></button>'
    +'<span class="rj-poste p-'+p.poste.toLowerCase()+'">'+p.poste+'</span><span class="rc-s rc-p"'+aide(AIDE.poste)+'>'+notePoste(p)+'</span>'+(notesDetaillees()?c('f',p.f)+c('v',p.v)+c('t',p.t)+'<span class="rc-s">'+(p.sp||0)+'</span>':'')+'<span class="rc-s rc-fo '+fo+'"'+aide(AIDE.Forme)+'>'+Math.round(p.forme)+'</span>'+(notesDetaillees()?'':(()=>{const e=etatJ(p);return'<span class="rc-s rc-et e-'+e.c+'"'+aide(e.t)+'>'+e.s+'</span>'})())
    +(out&&zone!=='reserve'?(p.pret||p.temp||p.krom||p.mercenaire||p.mort?'<span class="rj-b"></span>':'<button class="rj-b rj-res" data-act="reserveJ" data-id="'+p.id+'" aria-label="Mettre en réserve (il ne peut pas jouer : il libère sa place sur le banc)" title="Mettre en réserve">▼</button>'): /* 24/12 (Juju) : un blessé ou un suspendu peut descendre en réserve pour libérer sa place sur le banc */'<button class="rj-b" data-act="basculeJ" data-id="'+p.id+'" data-z="'+zone+'" aria-label="'+(zone==='jeu'?'Mettre au banc':zone==='reserve'?'Remonter au banc':'Faire entrer')+'">'+(zone==='jeu'?'▼':'▲')+'</button>')+pucesMini(p)+'</div>'}
const enteteCompo0='<div class="rj rj-tete" aria-hidden="true"><span></span><span></span><span></span><span class="rj-poste"></span><span class="rc-s">Poste</span><span class="rc-s">FOR</span><span class="rc-s">VIT</span><span class="rc-s">ADR</span><span class="rc-s">SPÉ</span><span class="rc-s">Forme</span><span></span></div>';
/* LABO 10/10 : par défaut, trois repères par joueur (note au poste, forme, état) ; les quatre notes sur la fiche ou d'un geste */
const enteteCompo3='<div class="rj rj-tete"><span></span><span></span><span></span><span class="rj-poste"></span><span class="rc-s"'+aide(AIDE.poste)+'>Note</span><span class="rc-s"'+aide(AIDE.Forme)+'>Forme</span><span class="rc-s"'+aide('État : ● en état de jouer · ▾ fatigué · ! épuisé · 🟨 menacé de suspension · ✚ blessé · ⛔ suspendu · ✈ absent. Touchez le symbole d\'un joueur pour le détail.')+'>État</span><span></span></div>';
function enteteCompoH(){return notesDetaillees()?enteteCompo0:enteteCompo3}
function ongletEquipe(){if(effJetons())return ueEffectif();
  const moi=moiT(),Z=zonesMini(moi),jeu=Z.jeu,banc=Z.banc,out=Z.absents,rsv=Z.reserve; /* 27/12 : la même lecture que le terrain et la fenêtre de composition (zonesMini) */
  if(mcSel&&!moi.joueurs.some(p=>p.id===mcSel.id))mcSel=null;
  let h='<section class="bloc"><div class="compo-barre"><button class="discret or" data-act="auto">Compo du coach</button>'+(annulCompo?'<button class="discret" data-act="annulCompo">↶ Annuler</button>':'')+''+(UN_ECRAN?'<button class="discret" data-act="effVue" data-v="jetons">Jetons</button>':'<button class="discret" data-act="guide" data-v="compo">Conseils</button>')+(notionVue('notes')?'<button class="discret" data-act="chiffres" data-v="'+(notesDetaillees()?'simple':'tous')+'" aria-pressed="'+notesDetaillees()+'">'+(notesDetaillees()?'Notes simples':'Notes détaillées')+'</button>':'')+'</div>';
  h+='<div class="compo-liste'+(notesDetaillees()?'':' trois')+(mcSel?' choix':'')+'">';
  if(mcSel){const p=moi.joueurs.find(x=>x.id===mcSel.id);h+='<p class="compo-pris" role="status"><span><b>'+esc(p.nom.split(' ')[0])+'</b> est '+(p.sexe==='f'?'prise':'pris')+' : touchez le joueur avec qui l\'échanger.</span><button class="discret" data-act="compoLacher">Annuler</button></p>'}
  const B=brasAffiche(moi);
  h+='<div class="zone zone-jeu"><div class="zone-t">En jeu '+((qm('Gardez le doigt appuyé sur un joueur, puis glissez-le sur un autre pour les échanger (ou tirez-le par sa poignée ⠿). Les flèches ▲ ▼ font pareil : si la place manque, touchez ensuite celui avec qui l\'échanger. Le joueur EN TÊTE de la liste porte le brassard de capitaine (C) : glissez-en un autre en haut pour le changer. Touchez son portrait pour sa fiche.')+' '))+'<b class="'+(Math.abs(places(jeu)-NB_TIT)<EPS_PL?'ok':'')+'">'+fmtPlaces(places(jeu))+' / '+NB_TIT+'</b></div>'+enteteCompoH()
    +(jeu.length?jeu.map(p=>ligneCompo(p,'jeu',0,B,txtRemp(Z,p))).join(''):'<p class="zone-vide">Personne : glissez des joueurs ici, ou touchez ▲.</p>')+'</div>';
  if(compoMsg)h+='<p class="compo-msg">'+compoMsg+'</p>';
  else if(places(jeu)<NB_TIT-EPS_PL&&S.phase!=='inter')h+='<p class="compo-msg doux">'+(NB_TIT-places(jeu)<1-EPS_PL?'Une demi-place vide (assez pour un rat)':pl(Math.round((NB_TIT-places(jeu))*2)/2,'place vide','places vides').replace('.',','))+' : des stagiaires compléteront.</p>';
  compoMsg='';
  h+='<div class="zone zone-banc"><div class="zone-t">Banc <small>dans l\'ordre d\'entrée, '+BANC_MAX+' au plus</small> <b class="'+(Z.nBanc<=BANC_MAX?'ok':'')+'">'+Z.nBanc+' / '+BANC_MAX+'</b></div>'
    +(banc.length||out.length?banc.map((p,i)=>ligneCompo(p,'banc',i+1,B)).join('')+out.map(p=>ligneCompo(p,'banc',0,B)).join(''):'<p class="zone-vide">Personne sur le banc.</p>')+'</div>';
  h+='<div class="zone zone-reserve"><div class="zone-t">Réserve '+qm('La réserve ('+RESERVE_MAX+' au plus) ne joue pas le match et n\'entre jamais en remplacement : seul le banc remplace. Elle n\'apporte aucun bonus d\'équipe, mais s\'entraîne avec tout le monde et touche son salaire. Trop longtemps sans jouer, un joueur râle.')+' <b class="ok">'+rsv.length+' / '+RESERVE_MAX+'</b></div>'
    +(rsv.length?rsv.map(p=>ligneCompo(p,'reserve',0,B)).join(''):'<p class="zone-vide">Réserve vide. Un blessé ou un suspendu peut y descendre (▼) pour libérer sa place sur le banc.</p>')+'</div>';
  h+='</div>'+blocAttente(moi)+('');
  if(S.phase==='saison'){const ae=alerteEffectif();if(ae)h+='<p class="note alerte alerte-eff">'+ae.t+' <span class="ligne-boutons">'+ae.b+'</span></p>'}
  if(notionVue('etats'))h+='<div class="panneau compact">'+resumeEtats(moi)+'</div>';
  return h+'</section>';
}
/* LABO (15/12) : la place en attente */
function blocAttente(T){const p=attenteDe(S,T);if(!p)return'';
  return'<div class="attente"><div class="zone-t">En attente <small>1 place, hors de l\'équipe</small></div><div class="att-l">'+vignette(p,'#7a6650')+'<div style="min-width:0"><button class="nom" data-act="fiche-att">'+esc(p.nom)+'</button><div class="note" style="margin:2px 0 0">'+p.poste+' · '+esc(nomPeuple(p))+' · '+notePoste(p)+' au poste</div></div></div>'
    +'<p class="note">'+(p.sexe==='f'?'Elle vous est réservée':'Il vous est réservé')+', sans salaire, aussi longtemps qu\'il le faut. Dès qu\'une place se libère dans l\'effectif (renvoi, vente, départ…), '+(p.sexe==='f'?'elle':'il')+' rejoint l\'équipe. Tant que cette place est prise, vous ne pouvez plus recruter avec un effectif complet.</p>'
    +'<button class="lien petit" data-act="attente-renoncer">Le laisser partir</button></div>'}
/* LABO : qui entrera tout seul au coup d'envoi (même poste que l'absent, jamais un rival si on peut l'éviter) */
function entrantsAuto(T){const A=onzeDe(T).tit.filter(p=>!p.titulaire&&!p.temp);if(!A.length)return'les premiers du banc compléteront.';
  const N=A.map(p=>'<b>'+esc(p.nom.split(' ')[0])+'</b>');
  return(N.length>1?N.slice(0,-1).join(', ')+' et '+N[N.length-1]+' entreront':N[0]+' entrera')+' au coup d\'envoi '+qm('Le premier du banc au même poste que l\'absent si possible, et jamais un rival de vos titulaires quand on peut l\'éviter.')}
/* LABO : l'entraînement compact. Deux lignes par joueur : portrait, nom, forme, stage ; puis cinq boutons qui montrent la note travaillée. */
let entrAide=false;
/* LABO (15/12) : l'entraînement en un seul choix (conseillé / tout au repos / au cas par cas) */
const modeEntr=()=>{const m=G(S,moiT()).entrMode||'conseil';return m==='conseil'||m==='repos'||m==='prog'?m:'libre'};
let entrProtChoix=false;
const TXT_MODE_ENTR={conseil:'Barnabus décide pour chacun, à chaque journée : rien à faire.',
  prog:'',
  repos:'Tout le monde récupère, cette journée seulement.',
  libre:'Vous choisissez pour chaque joueur ; c\'est gardé d\'une semaine à l\'autre.'};
function ongletEntr(){
  {const m=modeEntr();
    if(typeof ateliersActifs==='function'&&ateliersActifs())return ENTR_LIGNES?ongletLignes(m):ongletAteliers(m); /* 25/12 : les ateliers (jeu-terrain.js, ENTR_ATELIERS) ; « joueur par joueur » garde l'écran d'avant */
    return'<section class="bloc e-mode"><div class="seg">'+[['prog','Mon programme'],['conseil','Barnabus décide'],['repos','Tout au repos']].map(([k,l])=>'<button data-act="entrMode" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+l+'</button>').join('')+'</div></section>'
      +(m==='prog'?ongletEntrProg():m==='libre'?ongletEntrDetail(true):ongletEntrCompact(m))
      +(m==='libre'?'':'<p class="e-pied"><button class="lien petit" data-act="entrMode" data-v="libre">Régler joueur par joueur ›</button></p>')}
  return ongletEntrDetail()}
/* 25/12 (Juju) : le programme de la semaine. Un travail par poste, et un protégé qu'on fait travailler à part. */
const ENTR_LONG={f:'Force',v:'Vitesse',t:'Adresse',sp:'Spécialité',repos:'Repos'};
function ongletEntrProg(){const moi=moiT(),g=G(S,moi),q=g.entrProg||progDepart(moi),pr=g.entrProt,L=moi.joueurs.filter(p=>!p.temp&&!p.mort);
  const lignes=POSTE_IDS.filter(po=>L.some(p=>p.poste===po)).map(po=>{const n=L.filter(p=>p.poste===po).length,c=conseilPoste(moi,po);
    return'<div class="ep-l"><div class="ep-t"><b>'+POSTES[po].pl+'</b><small>'+n+'</small></div><div class="seg ep-seg">'+['f','v','t','sp','repos'].map(k=>'<button data-act="entrProg" data-v="'+po+':'+k+'" aria-pressed="'+(q[po]===k)+'"'+(k===c?' class="cons"'+aide('Le point doré : ce que Barnabus ferait travailler à ce poste.'):'')+'>'+ENTR_LONG[k]+'</button>').join('')+'</div></div>'}).join('');
  const pj=pr&&L.find(p=>p.id===pr.id);
  let prot;
  if(entrProtChoix)prot='<div class="ep-choix">'+L.filter(p=>p.blesse<=0).map(p=>'<button data-act="entrProt" data-id="'+p.id+'" aria-pressed="'+!!(pj&&pj.id===p.id)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+esc(p.nom.split(' ')[0])+'</span><small>'+POSTES[p.poste].court+'</small></button>').join('')+'</div><div class="ligne-boutons"><button class="discret" data-act="entrProtChoix">Fermer</button>'+(pj?'<button class="discret" data-act="entrProtNon">Aucun protégé</button>':'')+'</div>';
  else if(pj)prot='<div class="ep-prot"><button class="e-img '+cad(pj)+'" data-act="fiche" data-id="'+pj.id+'" aria-label="Fiche de '+esc(pj.nom)+'"><img alt="" src="'+img(pj.race,pj.tete)+'"></button><div class="ep-pn"><b>'+esc(pj.nom)+'</b><small>'+POSTES[pj.poste].court+' · forme '+Math.round(pj.forme)+'</small></div><button class="discret" data-act="entrProtChoix">Changer</button></div>'
    +'<div class="seg ep-seg">'+['f','v','t','sp'].map(k=>'<button data-act="entrProt" data-id="'+pj.id+'" data-v="'+k+'" aria-pressed="'+(pr.k===k)+'"'+(pj[k]>=pj.cap[k]?' disabled':'')+'>'+ENTR_LONG[k]+'</button>').join('')+'</div>';
  else prot='<button class="discret or ep-ajout" data-act="entrProtChoix">Choisir un protégé</button>';
  const nR=L.filter(p=>p.blesse<=0&&p.entr==='repos'&&!(pj&&pj.id===p.id)).length;
  return'<section class="bloc ep"><h3 class="ep-h">Le programme de la semaine</h3>'+lignes+'<p class="note ep-n">Un joueur sous 55 de forme se repose d\'office'+(nR?' : <b>'+pl(nR,'joueur')+'</b> cette semaine':'')+'.</p></section>'
    +'<section class="bloc ep"><h3 class="ep-h">Votre protégé</h3><p class="note ep-n">Un seul joueur, que vous faites travailler à part. Il progresse une fois et demie plus vite, mais il se fatigue davantage et ne se repose pas tout seul.</p>'+prot+'</section>'
    +'<details class="repli ep-tous"><summary>Voir ce que fait chaque joueur</summary>'+ongletEntrCompact('prog')+'</details>'}
/* LABO 10/10 : en « Conseillé » ou « Tout au repos », rien à décider : une ligne par joueur (forme et ce qu'il travaille), le détail en « Au cas par cas » */
/* 18/12 (Juju) : dans l'Entraînement, qui est prévu pour le match : titulaires (la feuille de match réelle, onzeDe), banc, réserve, aux soins ;
   la liste suit cet ordre, une étiquette sur chaque joueur, mêmes teintes que la composition */
const GRP_ENTR=[['tit','Titulaire','Sur le terrain'],['banc','Banc','Sur le banc'],['res','Réserve','En réserve'],['hors','Tribune','En tribune'],['abs','Absent','Absents ce soir'],['soins','Soins','Aux soins']];
function groupesEntr(moi,L){const o=onzeDe(moi),tit=new Set(o.tit.map(p=>p.id)),banc=new Set(o.reste.map(p=>p.id));
  const g=p=>p.blesse>0?'soins':!dispo(p)?'abs':tit.has(p.id)?'tit':p.reserve?'res':banc.has(p.id)?'banc':'hors',pos=p=>POSTE_IDS.indexOf(p.poste);
  return GRP_ENTR.map(([k,lib,titre])=>({k,lib,titre,L:L.filter(p=>g(p)===k).sort((a,b)=>pos(a)-pos(b))})).filter(x=>x.L.length)}
const etiqEntr=(k,lib)=>'<span class="e-role r-'+k+'">'+lib+'</span>';
const teteGrp=(x)=>'<div class="e-grp r-'+x.k+'"><span>'+x.titre+'</span><small>'+x.L.length+'</small></div>';
function ongletEntrCompact(m){const moi=moiT();
  const L=moi.joueurs.filter(p=>!p.temp);
  const nR=L.filter(p=>p.blesse<=0&&p.entr==='repos').length;
  return'<section class="bloc"><p class="note" style="margin:0 0 8px">'+TXT_MODE_ENTR[m]+(m==='conseil'?' Cette semaine : <b>'+pl(nR,'joueur')+' au repos</b>, les autres travaillent.':'')+'</p><div class="e-liste e-compacte">'+groupesEntr(moi,L).map(x=>teteGrp(x)+x.L.map(p=>{const out=p.blesse>0,fo=Math.round(p.forme),fc=fo>=65?'b':fo>=40?'m':'f',k=p.entr||'repos';
    return'<div class="e-j e-c1 g-'+x.k+(out?' out':'')+'"><button class="e-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"></button>'
      +'<b class="e-nom">'+esc(p.nom.split(' ')[0])+etiqEntr(x.k,x.lib)+'</b><span class="e-po"'+aide(p.poste)+'>'+POSTES[p.poste].court+'</span><span class="e-fo"'+aide(AIDE.Forme)+'><i class="'+fc+'" style="width:'+fo+'%"></i></span><span class="e-fon '+fc+'"'+aide(AIDE.Forme)+'>'+fo+'</span>'
      +'<span class="e-tr'+(out?' soins':k==='repos'?' rep':'')+(p.protege?' prot':'')+'"'+aide(out?'Aux soins encore '+pl(p.blesse,'match')+'.':AIDE[k]||'')+'>'+(out?'Soins':k==='repos'?'Repos':(ENTR[k]||{}).court||k)+'</span></div>'}).join('')).join('')+'</div></section>'}
function ongletEntrDetail(tous){
  const moi=moiT();
  return(tous?'<section class="bloc e-tete"><div class="e-tous"><span class="t">Tous</span><div class="seg">'+Object.keys(ENTR).filter(k=>k!=='repos').map(k=>'<button data-act="entr-tous" data-v="'+k+'">'+ENTR[k].court+'</button>').join('')+'</div></div></section>':'')+'<section class="bloc"><div class="e-liste">'+groupesEntr(moi,moi.joueurs).map(x=>teteGrp(x)+x.L.map(p=>ligneEntr(p,x)).join('')).join('')+'</div></section>';
  let h='<section class="bloc e-tete"><div class="e-tous"><span class="t">Tous</span><div class="seg">'+Object.keys(ENTR).map(k=>'<button data-act="entr-tous" data-v="'+k+'">'+(k==='repos'?'Repos':ENTR[k].court)+'</button>').join('')+'</div></div>'
    +'<div class="e-actions"><button class="m-et" data-act="repos-fatigues">'+picto('sablier',15)+'<span>Reposer les fatigués <b>(forme &lt; 55)</b></span></button><button class="m-et'+(entrAide?' on':'')+'" data-act="entrAide">'+picto('plume',15)+'<span>Comment ça marche</span></button></div>'
    +(entrAide?'<p class="note e-aide"><b>Repos</b> : la forme remonte. <b>FOR, VIT, ADR, SPÉ</b> : la note progresse, mais le joueur se fatigue. Règle simple : sous 55 de forme, repos. Le point doré marque le conseil du coach. Le choix est gardé d\'une semaine à l\'autre. Touchez un portrait pour la fiche du joueur.</p>':'')+'</section>';
  h+='<section class="bloc"><div class="e-liste">'+groupesEntr(moi,moi.joueurs).map(x=>teteGrp(x)+x.L.map(p=>ligneEntr(p,x)).join('')).join('')+'</div></section>';
  return h}
function ligneEntr(p,grp){const out=p.blesse>0,fo=Math.round(p.forme),fc=fo>=65?'b':fo>=40?'m':'f',cons=conseilEntr(p);
  const stg=!modeSimple()&&ouvert('ordres')&&!p.temp&&!p.pret?(p.enStage?'<span class="stage-btn en">En stage</span>':p.stageS===S.saison?'<span class="stage-btn fait">Stage fait</span>':'<button class="stage-btn" data-act="stageVu" data-id="'+p.id+'" aria-label="Envoyer en stage">+ stage</button>'):'';
  const btn=k=>{const max=k!=='repos'&&p[k]>=p.cap[k],val=k==='repos'?'':(k==='sp'?(p.sp||0):p[k]);
    return'<button data-act="entr" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(p.entr===k)+'"'+(max?' disabled':'')+' title="'+esc((k===cons?'Conseillé. ':'')+AIDE[k]+(max?' Plafond atteint.':''))+'">'+(k===cons?'<i class="e-cons" aria-label="conseillé"></i>':'')+'<span>'+(k==='repos'?'Repos':ENTR[k].court)+'</span>'+(k==='repos'?'':'<b>'+(max?'MAX':val)+'</b>')+'</button>'};
  return'<div class="e-j'+(grp?' g-'+grp.k:'')+(out?' out':'')+'"><button class="e-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"></button>'
    +'<div class="e-c"><div class="e-l1"><b class="e-nom">'+esc(p.nom.split(' ')[0])+'</b>'+(grp?etiqEntr(grp.k,grp.lib):'')+'<span class="e-po"'+aide(p.poste)+'>'+POSTES[p.poste].court+'</span><span class="e-fo"><i class="'+fc+'" style="width:'+fo+'%"></i></span><span class="e-fon '+fc+'">'+fo+'</span>'+stg+'</div>'
    +(out?'<div class="e-out">Aux soins encore '+pl(p.blesse,'match')+'</div>':'<div class="seg e-btns">'+Object.keys(ENTR).map(btn).join('')+'</div>')+'</div></div>'}
/* En ligue : le carnet de Barnabus, quand il a géré le club pendant votre absence. « Merci Barnabus » le range (sur cet appareil). */
function signCarnet(){const B=S.barnabus||[];return B.length+':'+(B[B.length-1]||'').length}
function carnetBarnabusHTML(){const B=S.enLigue&&S.barnabus;if(!B||!B.length)return'';
  try{if(localStorage.getItem('wb-carnet')===signCarnet())return''}catch(e){}
  return'<section class="bloc"><div class="panneau carnet-barnabus"><div class="tuto-qui"><img src="img/guide_barnabus.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>intendant du club, ancien pilier</small></div></div>'
    +'<p>Content de vous revoir, patron ! Vous n\'étiez pas là, alors je me suis occupé du club :</p><ul class="raisons">'+B.slice(-12).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
    +'<p class="note">Reprenez la main quand vous voulez : dès que vous préparez un match vous-même, je retourne à mes fûts.</p>'
    +'<div class="ligne-boutons"><button class="discret or" data-act="carnetLu">Merci Barnabus</button></div></div></section>'}
