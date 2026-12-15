'use strict';
/* ================= LABO (10/12/2026) : FEUILLETONS DE SAISON ET RIVALITÉS =================
   1. Les feuilletons : deux ou trois fils narratifs par saison, repérés tout seuls dans les vrais faits
      (chasse au record, série noire, série d'invincibilité, retour de blessure d'une vedette,
      transfert qui fâche, arbitre soupçonné). Chaque journée, la gazette donne la suite, puis le dénouement.
   2. Les rivalités qui naissent toutes seules : une vedette blessée, deux défaites contre le même club,
      un match perdu d'un rien… Le prochain match entre les deux clubs devient un « match de revanche »,
      avec un petit enjeu (une prime modeste et un peu de ferveur), sans toucher au moteur de match.
   Tout est tiré avec un hasard à graine propre (hasardDe) : le moteur ne consomme aucun tirage de plus,
   les matchs restent identiques. Les vieilles sauvegardes sans ces données démarrent simplement à vide. */

const FEUIL={maxSaison:3,maxOuverts:2,duree:4,recDefaut:{n:12,nom:'Grobul Mâche-Fer',club:'les Brise-Tibias',s:0}};
const REV={venge:{po:6,pop:2},tient:{po:3,pop:1},maxEnCours:6,points:2};

/* ---------- petits outils ---------- */
const rcR=function(){return hasardDe.apply(null,['recits'].concat(Array.prototype.slice.call(arguments)))};
const rcPk=(r,a)=>a[Math.floor(r()*a.length)];
/* [singulier|pluriel@clé] : accord du verbe avec le nom du club (« Les Testeurs récidivent », « Trouvase récidive ») */
const rcAcc=(t,o)=>t.replace(/\[([^|\]]*)\|([^@\]]*)@(\w+)\]/g,(_,a,b,k)=>/^(Les|Des) /.test(String(o[k]||''))?b:a);
const rcMaj=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const rcArt=t=>t.replace(/([a-zàâçéèêëîïôûùüÿœ,]) (Les|La|Le) (?=[A-ZÀ-Ý])/g,(m,a,b)=>a+' '+b.toLowerCase()+' ').replace(/\bde Les /g,'des ').replace(/\bà Les /g,'aux ').replace(/\bde Le /g,'du ').replace(/\bà Le /g,'au ');
const rcF=(t,o)=>rcMaj(rcArt(elide(remplir(rcAcc(t,o),o))));
const rcA=n=>rcMaj(aN(n));
const rcAR=S=>{try{return typeof divDe==='function'?divDe(S).argent||1:1}catch(e){return 1}};
const rcCourt=T=>T?(T.court||T.nom):'?';
function rcEtat(S){
  let X=S.recits;
  if(!X||typeof X!=='object')X=S.recits={};
  if(!Array.isArray(X.fils))X.fils=[];
  if(!X.rec)X.rec=Object.assign({},FEUIL.recDefaut);
  if(!X.rev||typeof X.rev!=='object')X.rev={};
  if(!X.rivVus||typeof X.rivVus!=='object'){X.rivVus={};Object.keys(S.rivalites||{}).forEach(k=>{X.rivVus[k]=(S.rivalites[k]&&S.rivalites[k].niv)||0})}
  if(X.s!==S.saison){X.s=S.saison;X.n=0;X.fils=[];X.eff=null;X.der=null;X.cles=[]}
  if(!Array.isArray(X.cles))X.cles=[];
  return X}
function rcJoueur(S,pid){for(const T of S.teams){const p=(T.joueurs||[]).find(q=>q.id===pid);if(p)return{p,T}}return null}
function rcGenre(p){const f=p&&p.sexe==='f';return{e:f?'e':'',il:f?'elle':'il',Il:f?'Elle':'Il',le:f?'la':'le',eux:f?'euse':'eur'}}
/* résultats de la saison d'un club, du plus ancien au plus récent : 'v', 'n' ou 'd' */
function rcForme(S,id){return(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===id||h.e===id)).map(h=>{const k=h.d===id?0:1;return h.sc[k]>h.sc[1-k]?'v':h.sc[k]<h.sc[1-k]?'d':'n'})}
function rcSerie(F,test){let n=0;for(let k=F.length-1;k>=0&&test(F[k]);k--)n++;return n}
function rcScore(res,id){const k=res.dom===id?0:1;return res.score[k]+' – '+res.score[1-k]}
function rcResDe(resultats,id){return resultats.find(r=>r.dom===id||r.ext===id)||null}
function rcAdv(S,res,id){return S.teams[res.dom===id?res.ext:res.dom]}
function rcIssue(res,id){const k=res.dom===id?0:1;return res.score[k]>res.score[1-k]?'v':res.score[k]<res.score[1-k]?'d':'n'}
function rcJoue(res,T,pid){if(!res)return null;const k=res.dom===T.id?0:1;return(res.joueurs[k]||[]).find(j=>j.id===pid)||null}
/* une vedette : légende, buteur en vue, ou l'un des deux meilleurs joueurs de son club */
function rcVedette(T,p){if(!T||!p||p.temp||p.mercenaire||p.pret)return false;if(p.leg||(p.sb||0)>=3)return true;
  const top=(T.joueurs||[]).filter(q=>!q.temp&&!q.mort).sort((a,b)=>puissance(b)-puissance(a)).slice(0,2);return top.includes(p)}

/* ================= 1. LES FEUILLETONS ================= */
const RC_ARBITRES=['Maître Gondulphe Siffle-Court','l\'arbitre Anselme Œil-de-Taupe','Dame Hildegarde Carton-Facile','Maître Rufus Poche-Pleine','l\'arbitre Gontran Deux-Bourses','Messire Aldebert Lunettes-Sales','l\'arbitre Ermeline Sourde-Oreille'];
const RC_TXT={
  record:{
    titre:['{j} à l\'assaut du record','La chasse au record de {j}','{j} et la plaque de {det}'],
    annonce:['{j} ({c}) en est déjà à {n} buts cette saison. Le record de la ligue, {rec} buts, détenu par {det}, commence à transpirer.','Avec {n} buts au compteur, {j} ({c}) lorgne le record de {rec} buts de {det}. Le graveur de la ligue affûte déjà son burin, au cas où.','{n} buts pour {j} ({c}) : le record de {det} ({rec} buts) n\'est plus très loin. Dans les tavernes, on ressort les vieux registres.'],
    but:['{j} marque encore ({k}) et monte à {n} buts. Plus que {r} pour rejoindre {det}.','Et de {n} pour {j} ! Il en manque {r}. Dans les tavernes, on parie des cochons entiers.','{j} ajoute {k} à sa collection : {n} au total. Le record n\'est plus qu\'à {r}. {det} a fait savoir qu\'il dormait mal.'],
    egal:['{j} égale le record : {n} buts ! Un de plus, et son nom remplace celui de {det} sur la plaque.','{n} buts : {j} rejoint {det} au sommet. La plaque de la ligue n\'a de place que pour un seul nom.'],
    muet:['Journée blanche pour {j}, toujours bloqué{e} à {n} buts. {Il} jure avoir visé les poteaux exprès, pour ménager le suspense.','Pas de but pour {j} cette fois. Son entraîneur lui a confisqué la gazette, à cause de la pression.','{j} reste à {n} buts : les défenses adverses se relaient pour {le} marquer, à trois s\'il le faut.','Rien pour {j} cette journée. On {le} dit nerveu{x}. {Il} dit que c\'est la soupe.'],
    absent:['{j} n\'a pas joué cette journée. Le record attend, {det} respire.','Sans {j} sur le terrain, la chasse au record fait une pause. Le graveur range son burin.'],
    bat:['C\'est fait ! {j} ({c}) passe à {n} buts et efface {det} des tablettes. On a dû réveiller le graveur.','Record battu ! {j} monte à {n} buts. {det} a fait savoir qu\'il contestait, depuis sa retraite, au fond d\'une chope.','{n} buts : {j} entre dans l\'histoire de la ligue. La plaque de {det} servira de dessous-de-plat à la buvette.'],
    fin:['Rideau : {j} termine à {n} buts. Le record de {det} ({rec}) tient bon, pour cette fois.','La saison s\'achève et {j} reste à {n} buts. Le record de {det} a eu chaud : on l\'a vu s\'éponger le front.'],
    parti:['{j} n\'est plus là pour poursuivre la chasse. Le record de {det} respire, mais personne n\'a envie de fêter ça.']},
  noire:{
    titre:['La malédiction {dc}','{c} au fond du puits','{c}, la chute sans fin'],
    annonce:['{c} [vient|viennent@c] d\'enchaîner {n} défaites. Au club, on cherche un coupable : le cuisinier, la lune ou le gazon, qui pousse de travers.','{n} défaites de suite pour {c}. Le président a fait venir un rebouteux. Pour l\'équipe entière.','{c} [a|ont@c] perdu [ses|leurs@c] {n} derniers matchs. Les supporters ont ressorti les cierges, et les navets.'],
    encore:['Et de {n} : {c} [perd|perdent@c] encore, contre {adv} ({s}). On a vu le capitaine parler aux poteaux, pour leur demander conseil.','{n}e défaite d\'affilée ({s} contre {adv}). {c} [a|ont@c] fait bénir les crampons par un ermite. L\'ermite a demandé à être payé d\'avance.','Toujours rien pour {c}, battu[|s@c] par {adv} ({s}). Les supporters ont troqué leurs chants contre une complainte en dix-huit couplets.','{c} [s\'incline|s\'inclinent@c] encore ({s}). L\'entraîneur dort désormais au stade, « pour réfléchir ». Ou pour ne pas rentrer.','Défaite n° {n}, contre {adv} ({s}). Une chèvre porte-bonheur a été achetée. Elle a mangé le tableau d\'affichage.'],
    nul:['Un nul ! {c} [arrache|arrachent@c] un point contre {adv} ({s}). Larmes de joie en tribune : la série noire est rompue, à moitié.','{c} [tient|tiennent@c] {adv} en échec ({s}). Ce n\'est pas une victoire, mais le rebouteux réclame déjà une prime.'],
    gagne:['Délivrance ! {c} [bat|battent@c] {adv} ({s}) et [brise|brisent@c] la malédiction. La chèvre a été promue mascotte officielle.','{c} [gagne|gagnent@c] enfin, contre {adv} ({s}) ! Fin de la série noire. Le rebouteux exige sa part de la prime de match.','Victoire de {c} contre {adv} ({s}) : la malédiction est levée. Le capitaine a remercié les poteaux, qui n\'ont rien dit.'],
    lasse:['La gazette renonce à compter : {c} [est|sont@c] toujours en crise, mais nos lecteurs réclament d\'autres nouvelles. On vous préviendra s\'ils gagnent un jour.'],
    fin:['La saison s\'achève sans délivrance pour {c}. L\'été servira à brûler de l\'encens dans le vestiaire.']},
  invaincu:{
    titre:['Qui arrêtera {c} ?','{c}, l\'invincible armada','La série {dc}'],
    annonce:['{c} [reste|restent@c] sur {n} matchs sans défaite. Dans la ligue, on cherche la recette ; le cuisinier {dc} refuse de la donner.','{n} matchs sans perdre pour {c}. Les autres clubs commencent à envoyer des espions, déguisés en vendeurs de saucisses.'],
    encore:['{n} matchs sans défaite pour {c}, cette fois contre {adv} ({s}). Les joueurs refusent de changer de chaussettes. L\'odeur fait partie de la tactique.','La série continue : {c} [n\'a|n\'ont@c] plus perdu depuis {n} matchs ({s} contre {adv}). Un barde a commencé la ballade ; il lui manque la fin.','{c} [tient|tiennent@c] toujours ({s} contre {adv}) : {n} matchs sans défaite. Les bookmakers ont fermé boutique.'],
    perd:['Fin de l\'invincibilité ! {adv} [fait|font@adv] tomber {c} ({s}) après {n} matchs sans défaite. Les chaussettes vont enfin pouvoir être lavées.','{adv} l\'[a|ont@adv] fait : {c} [perd|perdent@c] ({s}), et la série s\'arrête à {n}. Le barde a trouvé la fin de sa ballade ; elle est triste.'],
    lasse:['La gazette s\'est lassée de compter : {n} matchs sans défaite. À ce stade, c\'est {c} qui [devrait|devraient@c] écrire le journal.'],
    fin:['La saison se termine et {c} [n\'a|n\'ont@c] toujours pas rompu : {n} matchs sans défaite. La ballade aura une suite.']},
  retour:{
    titre:['Le retour de {j}','{j}, la longue convalescence','{j} et le plâtre'],
    annonce:['Coup de tonnerre : {j}, la vedette {dc}, est à l\'infirmerie pour {b}, après un choc avec {f} ({fc}). Le club retient son souffle, et les bandages.','{j} ({c}) sort sur civière, victime de {f} ({fc}). Diagnostic du guérisseur : {b} d\'absence, et une soupe d\'ortie matin et soir.'],
    soins:['Nouvelles de l\'infirmerie : {j} a remué un orteil. Tout le vestiaire a applaudi. Encore {b}.','{j} suit une rééducation de pointe : soulever des tonneaux, puis les vider. Encore {b}.','Le guérisseur {dc} prescrit à {j} des chansons et du bouillon. Retour prévu dans {b}.','On a vu {j} trottiner autour du stade. Trois pas, puis une sieste. Encore {b}.'],
    banc:['{j} est guéri{e}, mais n\'a pas joué. Les supporters grondent, l\'entraîneur parle de « prudence ».','Toujours pas de {j} sur la feuille de match. Officiellement : « une gêne ». Officieusement : le kiné a perdu ses bandages.'],
    lasse:['La gazette referme le dossier médical : on reparlera de {j} le jour où {il} remettra les crampons.'],
    top:['{j} est de retour, et quel retour : {note} sur 10 contre {adv}{buts}. L\'infirmerie a fait encadrer le plâtre.','Retour triomphal de {j} contre {adv} : {note} sur 10{buts}. Le public a chanté son nom jusqu\'à la buvette.'],
    moyen:['{j} a rejoué contre {adv} ({note} sur 10). Pas encore sa meilleure forme, mais le public a chanté son nom pendant tout l\'échauffement.'],
    bof:['Retour difficile pour {j} ({note} sur 10 contre {adv}). Les jambes sont revenues ; la tête est encore à l\'infirmerie.'],
    fin:['La saison se termine sans le retour de {j}. Rendez-vous à la reprise, avec des genoux neufs.'],
    parti:['Triste épilogue : {j} ne reviendra pas sous le maillot {dc}.']},
  transfert:{
    titre:['L\'affaire {j}','{j}, le transfert qui fâche','{j} change de crèmerie'],
    annonce:['{j} a quitté {anc} pour {nouv}. Chez {anc}, on brûle les maillots à son nom ; chez {nouv}, on les vend deux fois plus cher.','Transfert polémique : {j} passe de {anc} à {nouv}. Les supporters {danc} parlent de trahison ; ceux {dnouv}, d\'affaire du siècle.'],
    but:['{j} marque pour {nouv} ({k}). Chez {anc}, on fait semblant de ne pas avoir lu la gazette.','Premier coup d\'éclat de {j} sous ses nouvelles couleurs : {k} contre {adv}. {aanc}, le silence est assourdissant.'],
    joue:['{j} a joué pour {nouv} ({note} sur 10 contre {adv}). Les sifflets {danc} se sont entendus jusqu\'ici.','{j} découvre le vestiaire {dnouv} : {note} sur 10 contre {adv}. On attend mieux, pour le prix.'],
    absent:['{j} n\'a pas encore joué pour {nouv}. Ses anciens supporters ricanent, ses nouveaux s\'impatientent.'],
    retrouve:['Retrouvailles explosives : {j} affrontait {anc} ({s}). Bilan : {note} sur 10{buts}. {sif}','Le grand soir : {j} face à son ancien club, {anc} ({s}). {note} sur 10{buts}. {sif}'],
    bilanBon:['Bilan de l\'affaire : {k} avec {nouv}. Les critiques se sont tues ; {anc} a rangé les allumettes.'],
    bilanBof:['Bilan de l\'affaire : pas grand-chose sous le maillot {dnouv}. {aanc}, on rit sous cape.'],
    parti:['L\'affaire {j} s\'arrête là : {il} n\'est plus à {nouv}.']},
  arbitre:{
    titre:['L\'affaire {a}','{A} dans la tourmente','Le sifflet de la discorde'],
    annonce:['Pendant {dom} – {ext} ({s}), {a} n\'a pas vu {av} de {c}. Une enquête est ouverte ; {a} jure avoir eu une poussière dans l\'œil. Dans chaque œil.','{c} [a|ont@c] gagné {dom} – {ext} ({s}) avec un arbitre très compréhensif : {a} a manqué {av}. La ligue ouvre une enquête, et ses registres.'],
    scandale:['Scandale ! Une bourse a été découverte dans la chaussette de {a} pendant {dom} – {ext}. {c} [nie|nient@c] tout, même ce qu\'on ne lui reproche pas.'],
    enquete:['La commission d\'éthique s\'est réunie, à la taverne. Elle a commandé trois tournées et ajourné la séance.','Rebondissement : on a vu {a} au marché avec un manteau neuf et un cheval neuf. « Un héritage. » De qui ? « D\'un oncle. » Lequel ? « Le riche. »','Un témoin affirme avoir vu quelqu\'un {dc} remettre une tourte à {a}. Une tourte pleine de pièces, précise le témoin, qui s\'est cassé une dent dessus.','{a} a été entendu par la commission. Il a répondu à toutes les questions par « Pardon ? ». Sa défense plaide la surdité.'],
    blanchi:['Verdict : {a} est blanchi, faute de preuves. Il a offert une tournée à la commission. Personne n\'y voit malice.','Fin de l\'enquête : rien de prouvé contre {a}, qui repart avec son sifflet et un deuxième cheval.'],
    suspendu:['Verdict : {a} est suspendu et condamné à arbitrer les matchs de poussins jusqu\'à l\'été. Les poussins ont fait appel.','{a} est rayé des feuilles de match pour le reste de la saison. Il ouvre une auberge. Les prix y sont, paraît-il, négociables.']}
};

/* --- la détection : qui mérite un feuilleton ce jour-là ? --- */
function rcCandidats(S,X,resultats,jour,nbJ){
  const C=[],H=new Set(S.teams.filter(estH).map(T=>T.id)),bonusH=ids=>ids.some(i=>H.has(i))?.6:0;
  /* la chasse au record */
  S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(p.temp||p.mort)return;const n=p.sb||0,rec=X.rec.n;
    if(n>=Math.max(4,rec-4)&&n<=rec&&jour<nbJ-1)C.push({type:'record',cle:'record:'+p.id,score:1+n/rec+bonusH([T.id]),clubs:[T.id],pid:p.id,d:{n0:n}})}));
  /* séries noires et séries d'invincibilité */
  S.teams.forEach(T=>{const F=rcForme(S,T.id);const d=rcSerie(F,x=>x==='d'),u=rcSerie(F,x=>x!=='d');
    if(d>=3)C.push({type:'noire',cle:'noire:'+T.id+':'+(F.length-d),score:.9+d*.12+bonusH([T.id]),clubs:[T.id],d:{n:d}});
    if(u>=4&&F.length>=4)C.push({type:'invaincu',cle:'invaincu:'+T.id+':'+(F.length-u),score:.8+u*.1+bonusH([T.id]),clubs:[T.id],d:{n:u}})});
  /* la vedette blessée */
  resultats.forEach(res=>res.ev.forEach(e=>{if(!['blesse','grave'].includes(e.k)||e.vid==null)return;
    const TV=S.teams[e.c===0?res.ext:res.dom],TA=S.teams[e.c===0?res.dom:res.ext];const p=TV&&(TV.joueurs||[]).find(q=>q.id===e.vid);
    if(!p||p.mort||!(p.blesse>=2)||!rcVedette(TV,p))return;
    C.push({type:'retour',cle:'retour:'+p.id,score:1.1+(p.leg?.3:0)+Math.min(.4,p.blesse*.08)+bonusH([TV.id]),clubs:[TV.id],pid:p.id,d:{f:e.j||'un adversaire',fc:rcCourt(TA),b0:p.blesse}})}));
  /* le transfert qui fâche (dans la saison : on compare avec l'effectif de la journée précédente) */
  if(X.eff)S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(p.temp||p.mercenaire||p.pret)return;const av=X.eff[p.id];
    if(av==null||av===T.nom)return;const A=S.teams.find(t=>t.nom===av);if(!A)return;
    if(!(p.leg||(p.sb||0)>=2||(p.buts||0)>=8||rcVedette(T,p)))return;
    C.push({type:'transfert',cle:'transfert:'+p.id,score:1.2+bonusH([T.id,A.id]),clubs:[T.id,A.id],pid:p.id,d:{anc:A.nom,ancId:A.id,sb0:p.sb||0}})}));
  /* l'arbitre soupçonné */
  resultats.forEach(res=>[0,1].forEach(k=>{const st=res.st[k];if(!res.pot||!res.pot[k])return;const T=S.teams[k?res.ext:res.dom];
    const gagne=res.score[k]>res.score[1-k];if(!(st.scandale||(gagne&&(st.aveugle||0)>=2)))return;
    C.push({type:'arbitre',cle:'arbitre:'+res.dom+':'+res.ext+':'+jour,score:.95+(st.scandale?.3:0)+bonusH([res.dom,res.ext]),clubs:[T.id],d:{dom:rcCourt(S.teams[res.dom]),ext:rcCourt(S.teams[res.ext]),s:res.score[0]+' – '+res.score[1],av:st.aveugle||0,scandale:!!st.scandale}})}));
  return C}

function rcVars(S,fil){
  const v={};const X=S.recits;
  if(fil.pid!=null){const o=rcJoueur(S,fil.pid);const p=o?o.p:null;v.j=p?p.nom:fil.d.nom||'?';Object.assign(v,rcGenre(p||{sexe:fil.d.sexe}));v.x=p&&p.sexe==='f'?'se':'x';
    if(o){v.c=rcCourt(o.T);v.dc=deN(rcCourt(o.T))}}
  const T=S.teams[fil.clubs[0]];if(T&&!v.c){v.c=rcCourt(T);v.dc=deN(rcCourt(T))}
  v.rec=X.rec.n;v.det=X.rec.nom;
  return Object.assign(v,fil.d||{})}

function rcOuvrir(S,X,c,jour,r){
  const o=c.pid!=null?rcJoueur(S,c.pid):null;
  const fil={id:c.cle,type:c.type,clubs:c.clubs,pid:c.pid,deb:jour+1,d:Object.assign({},c.d),ep:[],fin:null};
  if(o){fil.d.nom=o.p.nom;fil.d.sexe=o.p.sexe||null}
  const T=RC_TXT[c.type];let v=rcVars(S,fil);
  if(c.type==='record'){v.n=o?o.p.sb:0;fil.d.n=v.n}
  if(c.type==='retour'){v.b=pl(o?o.p.blesse:fil.d.b0,'match')}
  if(c.type==='transfert'){const N=o?o.T:null;fil.d.nouv=N?N.nom:'?';fil.d.nouvId=N?N.id:null;v=rcVars(S,fil);v.anc=fil.d.anc;v.nouv=fil.d.nouv;v.danc=deN(fil.d.anc);v.dnouv=deN(fil.d.nouv);v.aanc=rcA(fil.d.anc)}
  if(c.type==='arbitre'){const a=rcPk(r,RC_ARBITRES);fil.d.a=a;v.a=a;v.A=a.charAt(0).toUpperCase()+a.slice(1);v.av=pl(c.d.av,'faute');fil.d.c=v.c}
  fil.titre=rcF(rcPk(r,T.titre),v);
  fil.ep.push({j:jour+1,t:rcF(rcPk(r,c.type==='arbitre'&&c.d.scandale?T.scandale:T.annonce),v),k:'annonce'});
  return fil}

/* la suite d'un fil ouvert : renvoie {t, fin, k} ou null s'il n'y a rien à dire cette journée */
function rcSuite(S,X,fil,resultats,jour,nbJ,r){
  const T=RC_TXT[fil.type],v=rcVars(S,fil),dernier=jour>=nbJ-1,nEp=fil.ep.length;
  const o=fil.pid!=null?rcJoueur(S,fil.pid):null;
  /* on ne ressert pas deux fois la même tournure dans un même feuilleton */
  const u=fil.u||(fil.u={});
  const tire=k=>{const pool=T[k]||[''],vus=u[k]||(u[k]=[]);let L=pool.map((_,i)=>i).filter(i=>!vus.includes(i));if(!L.length){vus.length=0;L=pool.map((_,i)=>i)}const i=L[Math.floor(r()*L.length)];vus.push(i);return rcF(pool[i],v)};
  switch(fil.type){
    case'record':{
      if(!o||o.p.mort)return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id),n=o.p.sb||0,k=n-(fil.d.n||0);fil.d.n=n;v.n=n;
      if(res)v.adv=rcCourt(rcAdv(S,res,o.T.id));
      if(n>X.rec.n){const vieux=X.rec;v.det=vieux.nom;X.rec={n,nom:o.p.nom,club:rcCourt(o.T),s:S.saison};return{t:tire('bat'),fin:true,k:'heureux'}}
      if(k>0){v.k=pl(k,'but');v.r=pl(Math.max(1,X.rec.n-n),'but');if(n===X.rec.n)return{t:tire('egal'),fin:dernier,k:dernier?'triste':null};
        return{t:tire('but')+(dernier?' '+tire('fin'):''),fin:dernier,k:dernier?'triste':null}}
      if(dernier)return{t:tire('fin'),fin:true,k:'triste'};
      return{t:j?tire('muet'):tire('absent'),fin:false}}
    case'noire':{
      const Tm=S.teams[fil.clubs[0]],res=Tm&&rcResDe(resultats,Tm.id);if(!res)return dernier?{t:tire('fin'),fin:true,k:'triste'}:null;
      const is=rcIssue(res,Tm.id);v.adv=rcCourt(rcAdv(S,res,Tm.id));v.s=rcScore(res,Tm.id);
      if(is==='v')return{t:tire('gagne'),fin:true,k:'heureux'};
      if(is==='d'){fil.d.n=(fil.d.n||0)+1;v.n=fil.d.n}
      const txt=is==='n'?tire('nul'):tire('encore');
      if(dernier)return{t:txt+' '+tire('fin'),fin:true,k:'triste'};
      if(nEp>=FEUIL.duree)return{t:txt+' '+tire('lasse'),fin:true,k:'triste'};
      return{t:txt,fin:false}}
    case'invaincu':{
      const Tm=S.teams[fil.clubs[0]],res=Tm&&rcResDe(resultats,Tm.id);if(!res)return dernier?{t:tire('fin'),fin:true,k:'heureux'}:null;
      const is=rcIssue(res,Tm.id);v.adv=rcCourt(rcAdv(S,res,Tm.id));v.s=rcScore(res,Tm.id);
      if(is==='d'){v.n=fil.d.n;return{t:tire('perd'),fin:true,k:'triste'}}
      fil.d.n=(fil.d.n||0)+1;v.n=fil.d.n;const txt=tire('encore');
      if(dernier)return{t:txt+' '+tire('fin'),fin:true,k:'heureux'};
      if(nEp>=FEUIL.duree+1)return{t:tire('lasse'),fin:true,k:'heureux'};
      return{t:txt,fin:false}}
    case'retour':{
      if(!o||o.p.mort||(fil.clubs[0]!=null&&o.T.id!==fil.clubs[0]))return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id);
      if(j&&!(o.p.blesse>0&&!j.note)){const b=(j.perf&&j.perf.b)||0;v.note=String(j.note).replace('.',',');v.adv=rcCourt(rcAdv(S,res,o.T.id));v.buts=b?' et '+pl(b,'but'):'';
        return{t:tire(j.note>=7?'top':j.note>=5.5?'moyen':'bof'),fin:true,k:j.note>=5.5?'heureux':'triste'}}
      if(o.p.blesse>0){v.b=pl(o.p.blesse,'match');if(dernier)return{t:tire('fin'),fin:true,k:'triste'};if(nEp>=FEUIL.duree+1)return{t:tire('soins')+' '+tire('lasse'),fin:true,k:'triste'};return{t:tire('soins'),fin:false}}
      if(dernier)return{t:tire('banc')+' '+tire('fin'),fin:true,k:'triste'};
      if(nEp>=FEUIL.duree)return{t:tire('banc')+' '+tire('lasse'),fin:true,k:'triste'};
      return{t:tire('banc'),fin:false}}
    case'transfert':{
      v.anc=fil.d.anc;v.nouv=fil.d.nouv;v.danc=deN(fil.d.anc);v.dnouv=deN(fil.d.nouv);v.aanc=rcA(fil.d.anc);
      if(!o||o.p.mort||o.T.nom!==fil.d.nouv)return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id);const tot=(o.p.sb||0)-(fil.d.sb0||0);
      if(res){const adv=rcAdv(S,res,o.T.id);v.adv=rcCourt(adv);v.s=rcScore(res,o.T.id);
        if(adv&&adv.nom===fil.d.anc&&j){const b=(j.perf&&j.perf.b)||0;v.note=String(j.note).replace('.',',');v.buts=b?' et '+pl(b,'but'):'';
          v.sif=b?rcPk(r,['Il a célébré devant la tribune adverse. Mauvaise idée, excellente photo.','Les anciens supporters ont lancé des navets ; il les a ramassés pour la soupe.']):rcPk(r,['Ses anciens supporters l\'ont sifflé du début à la fin, par principe.','On l\'a vu saluer son ancien vestiaire. Personne n\'a répondu, sauf le chat.']);
          return{t:tire('retrouve'),fin:true,k:b||j.note>=7?'heureux':'triste'}}}
      const bilan=()=>{v.k=pl(tot,'but');return tire(tot>=2?'bilanBon':'bilanBof')};
      let txt;if(j&&j.perf&&j.perf.b){v.k=pl(j.perf.b,'but');txt=tire('but')}else if(j){v.note=String(j.note).replace('.',',');txt=tire('joue')}else txt=tire('absent');
      if(dernier||nEp>=FEUIL.duree)return{t:txt+' '+bilan(),fin:true,k:tot>=2?'heureux':'triste'};
      return{t:txt,fin:false}}
    case'arbitre':{
      v.a=fil.d.a;v.dc=deN(fil.d.c||'');
      if(nEp>=3||dernier)return{t:tire(fil.d.scandale?'suspendu':'blanchi'),fin:true,k:fil.d.scandale?'triste':'heureux'};
      return{t:tire('enquete'),fin:false}}
  }
  return null}

function rcFeuilletons(S,X,resultats,jour,nbJ){
  const eps=[];
  /* 1. la suite des fils en cours */
  X.fils.filter(f=>!f.fin).forEach(f=>{const r=rcR(S.saison,jour,f.id);let s=null;try{s=rcSuite(S,X,f,resultats,jour,nbJ,r)}catch(e){s=null}
    if(!s)return;f.ep.push({j:jour+1,t:s.t,k:s.fin?'fin':'suite'});if(f.fin==null&&s.fin)f.fin={j:jour+1,k:s.k||'triste'};eps.push(f.id)});
  /* 2. un nouveau fil, au plus un par journée, deux en même temps, trois par saison */
  if(X.n<FEUIL.maxSaison&&jour<nbJ-1&&X.fils.filter(f=>!f.fin).length<FEUIL.maxOuverts){
    const r=rcR(S.saison,jour,'nouveau');
    const pris=new Set(X.fils.filter(f=>!f.fin).flatMap(f=>f.clubs.concat(f.pid!=null?['p'+f.pid]:[])));
    const types=new Set(X.fils.map(f=>f.type));
    const C=rcCandidats(S,X,resultats,jour,nbJ).filter(c=>!X.cles.includes(c.cle)&&!(c.pid!=null&&pris.has('p'+c.pid))&&!c.clubs.every(id=>pris.has(id)))
      .map(c=>Object.assign(c,{w:c.score*(types.has(c.type)?.55:1)*(.85+r()*.3)})).sort((a,b)=>b.w-a.w);
    /* en début de saison on est plus exigeant, pour garder de la place aux belles histoires */
    const seuil=jour<2?1.25:1;
    if(C.length&&C[0].w>=seuil){const f=rcOuvrir(S,X,C[0],jour,r);X.fils.push(f);X.cles.push(C[0].cle);X.n++;eps.push(f.id)}
  }
  return eps}

/* ================= 2. LES RIVALITÉS ET LES MATCHS DE REVANCHE ================= */
const RC_RIV={
  vedette:['Une rivalité est née : {f} ({X}) a envoyé {v}, la vedette {dV}, à l\'infirmerie. {aV}, on a affiché son portrait au vestiaire. Pour viser.','Une rivalité est née : en blessant {v}, {f} ({X}) s\'est fait un ennemi juré, et tout le club {dV} avec. Le prochain match entre eux sentira la poudre.'],
  tue:['Une rivalité est née : {f} ({X}) a tué {v}, de {V}. {aV}, on a mis les maillots en berne, et la rancune en bouteille.','Une haine est née : {v} ({V}) ne se relèvera pas du coup de {f} ({X}). Le prochain match entre eux sentira la poudre, et le deuil.'],
  deux:['Une rivalité est née : {X} [bat|battent@X] {V} pour la deuxième fois de suite ({s}). {aV}, on ne prononce plus leur nom : on crache par terre.','Deux défaites de suite contre {X} ({s}) : {V} ne le [supporte|supportent@V] plus. Le président a fait graver la date du prochain match sur sa chope.'],
  serre:['Une rivalité est née : {V} [a|ont@V] perdu d\'un rien contre {X} ({s}){det}. Le prochain match entre eux sentira la poudre.','{V} [s\'incline|s\'inclinent@V] d\'un souffle face à {X} ({s}){det}. Au vestiaire, on parle déjà de revanche.'],
  venge:['Revanche prise ! {V} [bat|battent@V] {X} ({s}) et lave l\'affront. Prime de revanche : +{po} po et +{pop} de ferveur.','{V} [tenait|tenaient@V] [sa|leur@V] revanche, et l\'[a|ont@V] prise : {s} contre {X}. Le public chante encore. Prime : +{po} po, +{pop} de ferveur.'],
  tient:['{X} [récidive|récidivent@X] ({s}) : {V} [voulait|voulaient@V] [sa|leur@V] revanche, et [repart|repartent@V] avec une humiliation de plus. {X} [empoche|empochent@X] +{po} po et +{pop} de ferveur.','{V} [a|ont@V] raté [sa|leur@V] revanche contre {X} ({s}). {X} [savoure|savourent@X] : +{po} po et +{pop} de ferveur.'],
  nul:['Match de revanche sans vainqueur entre {V} et {X} ({s}). Rien n\'est réglé ; les deux présidents se sont quittés sans se serrer la main.'],
  duelVenge:['Et {v} a rendu la monnaie à {f}, qui finit sur civière.','Le duel {v} contre {f} a tourné à l\'avantage du premier : {f} est sorti{e2} sur civière.'],
  monte:['La rivalité entre {A} et {B} monte d\'un cran : {nom}.'],
};
const rcCle=(a,b)=>[a,b].sort().join('|');
/* la revanche en attente entre deux clubs (dans un sens ou dans l'autre), avec ses deux noms pour éviter les confusions d'une division à l'autre */
function revancheEntre(S,a,b){const X=S&&S.recits;if(!X||!X.rev)return null;const A=S.teams[a],B=S.teams[b];if(!A||!B)return null;
  const x=X.rev[rcCle(A.nom,B.nom)];if(!x)return null;return x}
function rcPrime(S,k){const AR=rcAR(S);return{po:Math.max(1,Math.round(REV[k].po*AR)),pop:REV[k].pop}}
function rcDonner(S,T,lib,g){if(!T)return;if(estH(T)){(T._rev=T._rev||[]).push({lib,po:g.po,pop:g.pop})}else{T.or=(T.or||0)+g.po;T.pop=clamp((T.pop||0)+g.pop,5,100)}}
function rcRivalites(S,X,resultats,jour,po){
  const L=[],R0=rcR(S.saison,jour,'riv'),regles=new Set();let nes=0;const nesClub={};
  const enAttente=id=>{const T=S.teams[id];return T?Object.values(X.rev).filter(x=>x.vn===T.nom||x.xn===T.nom).length:0};
  /* les revanches d'une ancienne saison s'éteignent ; celles dont un club a disparu aussi */
  Object.keys(X.rev).forEach(k=>{const x=X.rev[k];const ok=S.teams.some(T=>T.nom===x.vn)&&S.teams.some(T=>T.nom===x.xn);if(!ok||x.s<S.saison-1)delete X.rev[k]});
  resultats.forEach(res=>{const A=S.teams[res.dom],B=S.teams[res.ext];if(!A||!B)return;const cle=rcCle(A.nom,B.nom);
    /* a. la revanche se joue */
    const x=X.rev[cle];
    if(x){const V=S.teams.find(T=>T.nom===x.vn),Xc=S.teams.find(T=>T.nom===x.xn);
      if(V&&Xc){const is=rcIssue(res,V.id),v={V:rcCourt(V),X:rcCourt(Xc),dV:deN(rcCourt(V)),s:rcScore(res,V.id)};let t,k;
        if(is==='v'){const g=rcPrime(S,'venge');Object.assign(v,g);t=rcF(rcPk(R0,RC_RIV.venge),v);k='venge';rcDonner(S,V,'Prime de revanche contre '+rcCourt(Xc),g);
          if(x.duel){const e=res.ev.find(e=>['blesse','grave','mort'].includes(e.k)&&e.vid===x.duel.fid&&e.fid===x.duel.vid);if(e){const p=rcJoueur(S,x.duel.fid);t+=' '+rcF(rcPk(R0,RC_RIV.duelVenge),{v:x.duel.v,f:x.duel.f,e2:p&&p.p.sexe==='f'?'e':''})}}}
        else if(is==='d'){const g=rcPrime(S,'tient');Object.assign(v,g);t=rcF(rcPk(R0,RC_RIV.tient),v);k='tient';rcDonner(S,Xc,'Revanche repoussée face à '+rcCourt(V),g)}
        else{t=rcF(rcPk(R0,RC_RIV.nul),v);k='nul'}
        L.push({k,t,clubs:[V.id,Xc.id]})}
      delete X.rev[cle];regles.add(cle)}
    if(po)return;
    /* b. une rivalité naît-elle ? */
    [0,1].forEach(i=>{const Vc=i?B:A,Xc=i?A:B;if(X.rev[cle])return;
      const st=res.st[i],perdu=res.score[i]<res.score[1-i];let motif=null,duel=null,det='';
      const ev=res.ev.find(e=>e.c===1-i&&['blesse','grave','mort'].includes(e.k)&&e.vid!=null&&(()=>{const p=(Vc.joueurs||[]).find(q=>q.id===e.vid);if(!p)return e.k==='mort'&&!!e.v&&!/^(un|une) /.test(e.v);return(e.k==='grave'||(e.n||0)>=2||p.blesse>=2)&&rcVedette(Vc,p)})());
      if(ev){motif='vedette';duel={vid:ev.vid,v:ev.v,fid:ev.fid,f:ev.j};if(ev.k==='mort')duel.mort=1}
      else if(perdu){const H=(S.hist||[]).filter(h=>h.s===S.saison&&((h.d===Vc.id&&h.e===Xc.id)||(h.e===Vc.id&&h.d===Xc.id)));
        const dd=H.slice(-2).filter(h=>{const k=h.d===Vc.id?0:1;return h.sc[k]<h.sc[1-k]}).length;
        if(H.length>=2&&dd===2)motif='deux';
        else if(res.score[1-i]-res.score[i]===1){const tard=res.ev.filter(e=>e.k==='but'&&e.c===1-i).pop();
          if(st.expuls){motif='serre';det=', après une expulsion très discutée'}
          else if(res.pot&&res.pot[1-i]&&(res.st[1-i].aveugle||0)>=1){motif='serre';det=', avec un arbitre bien aimable'}
          else if(tard&&tard.m>=75){motif='serre';det=', sur un but à la '+tard.m+'e minute'}}}
      if(!motif)return;
      /* pas trop de rivalités à la fois : deux naissances par journée au plus, une par club, deux revanches en attente par club,
         et pas de « revanche de la revanche » le jour même (sauf vedette blessée) */
      if(nes>=2||nesClub[Vc.id]||nesClub[Xc.id]||enAttente(Vc.id)>=2||enAttente(Xc.id)>=2)return;
      if(regles.has(cle)&&motif!=='vedette')return;
      /* hors clubs humains, une sur deux seulement : la gazette garde de la place pour vous */
      if(!estH(Vc)&&!estH(Xc)&&R0()<.5)return;
      if(Object.keys(X.rev).length>=REV.maxEnCours&&!estH(Vc)&&!estH(Xc))return;
      const v={V:rcCourt(Vc),X:rcCourt(Xc),dV:deN(rcCourt(Vc)),aV:rcA(rcCourt(Vc)),s:rcScore(res,Vc.id),det,f:duel&&duel.f,v:duel&&duel.v};
      X.rev[cle]={vn:Vc.nom,xn:Xc.nom,motif,duel,s:S.saison,j:jour+1,txt:motif==='vedette'?duel.f+(duel.mort?' a tué ':' a blessé ')+duel.v:motif==='deux'?'deux défaites de suite contre eux':'battus d\'un rien'+det};
      L.push({k:'nait',t:rcF(rcPk(R0,RC_RIV[duel&&duel.mort?'tue':motif]),v),clubs:[Vc.id,Xc.id]});nes++;nesClub[Vc.id]=nesClub[Xc.id]=1;
      /* la rivalité « officielle » (moteur) grandit un peu : les deux camps sont touchés pareil */
      try{S.rivalites=S.rivalites||{};const kk=cleRiv(Vc,Xc),y=S.rivalites[kk]||(S.rivalites[kk]={n:0,niv:0});y.n=Math.round((y.n+REV.points)*10)/10;const nv=y.n>=RIV.seuils[1]?2:y.n>=RIV.seuils[0]?1:0;if(nv>(y.niv||0))y.niv=nv}catch(e){}
    })});
  /* c. les rivalités du moteur qui changent de niveau */
  try{Object.keys(S.rivalites||{}).forEach(k=>{const y=S.rivalites[k],av=X.rivVus[k]||0;if((y.niv||0)>av){const[a,b]=k.split('|');const A=S.teams.find(T=>T.nom===a),B=S.teams.find(T=>T.nom===b);
      if(A&&B)L.push({k:'monte',t:rcF(RC_RIV.monte[0],{A:rcCourt(A),B:rcCourt(B),nom:RIV.noms[y.niv].toLowerCase()+' ('+RIV.desc[y.niv].replace(/\.$/,'').toLowerCase()+')'}),clubs:[A.id,B.id]})}
    X.rivVus[k]=y.niv||0})}catch(e){}
  return L}

/* ================= 3. APRÈS CHAQUE JOURNÉE (appelé par jouerJournee) ================= */
function suitesRecits(S,resultats,jour,po){
  const X=rcEtat(S);const nbJ=(S.calendrier||[]).length;
  let eps=[];if(!po){try{eps=rcFeuilletons(S,X,resultats,jour,nbJ)}catch(e){eps=[]}}
  let riv=[];try{riv=rcRivalites(S,X,resultats,jour,po)}catch(e){riv=[]}
  /* le record de la saison est vérifié à la dernière journée, même sans feuilleton */
  if(!po&&jour>=nbJ-1)S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if((p.sb||0)>X.rec.n&&!p.temp)X.rec={n:p.sb,nom:p.nom,club:rcCourt(T),s:S.saison}}));
  /* la photo des effectifs, pour repérer les transferts de la prochaine journée */
  X.eff={};S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(!p.temp&&!p.mercenaire&&!p.pret)X.eff[p.id]=T.nom}));
  X.der={s:S.saison,j:jour+1,eps,riv};
}

/* ================= 4. CE QUE LIT LA GAZETTE ================= */
/* moi : l'id du club qui lit (-1 pour l'édition commune de la ligue) */
function recitsGazette(S,moi,jourAff){
  const X=S&&S.recits;if(!X||!X.der||X.der.s!==S.saison||X.der.j!==jourAff)return null;
  const ids=new Set(X.der.eps);
  const fils=X.fils.filter(f=>ids.has(f.id)).map(f=>{const ep=f.ep[f.ep.length-1],prec=f.ep.length>1?f.ep[f.ep.length-2]:null;
    return{titre:f.titre,type:f.type,n:f.ep.length,t:ep.t,prec:prec&&prec.j<ep.j?prec.t:null,annonce:ep.k==='annonce',fin:f.fin&&f.fin.j===jourAff?f.fin.k:null,moi:f.clubs.includes(moi)}});
  const mesRiv=X.der.riv.filter(x=>x.clubs.includes(moi)),autres=X.der.riv.filter(x=>!x.clubs.includes(moi));
  const riv=mesRiv.concat(autres.slice(0,Math.max(0,3-mesRiv.length))).map(x=>({k:x.k,t:x.t,moi:x.clubs.includes(moi)}));
  /* le prochain match de revanche du lecteur */
  let avenir=null;
  if(moi>=0&&S.teams[moi]){const cal=S.calendrier||[],T=S.teams[moi];
    for(let j=jourAff;j<cal.length&&!avenir;j++){const m=(cal[j]||[]).find(([a,b])=>a===moi||b===moi);if(!m)continue;const adv=m[0]===moi?m[1]:m[0];const x=revancheEntre(S,moi,adv);
      if(x){const nous=x.vn===T.nom,g=rcPrime(S,nous?'venge':'tient');avenir={adv:rcCourt(S.teams[adv]),jour:j+1,nous,txt:x.txt,po:g.po,pop:g.pop}}}}
  const enCours=X.fils.filter(f=>!f.fin&&!ids.has(f.id)).map(f=>f.titre);
  if(!fils.length&&!riv.length&&!avenir)return null;
  return{fils,riv,avenir,enCours}}

/* les lignes de rivalité d'un club, pour sa fiche */
function rivalitesDe(S,T){
  const out={clubs:[],revanches:[],duels:[]};if(!S||!T)return out;
  Object.keys(S.rivalites||{}).forEach(k=>{const[a,b]=k.split('|');if(a!==T.nom&&b!==T.nom)return;const autre=a===T.nom?b:a;const A=S.teams.find(x=>x.nom===autre);const y=S.rivalites[k];
    if(A&&(y.n||0)>=3)out.clubs.push({id:A.id,nom:rcCourt(A),couleur:A.couleur,niv:y.niv||0,n:y.n,seuil:(y.niv||0)>=1?RIV.seuils[1]:RIV.seuils[0]})});
  out.clubs.sort((a,b)=>b.n-a.n);
  const X=S.recits;if(X&&X.rev)Object.keys(X.rev).forEach(k=>{const x=X.rev[k];if(x.vn!==T.nom&&x.xn!==T.nom)return;const nous=x.vn===T.nom;const A=S.teams.find(y=>y.nom===(nous?x.xn:x.vn));if(!A)return;
    out.revanches.push({id:A.id,nom:rcCourt(A),nous,txt:x.txt,s:x.s,j:x.j})});
  const vivants=new Map();S.teams.forEach(U=>(U.joueurs||[]).forEach(p=>vivants.set(p.id,{p,U})));
  (T.joueurs||[]).forEach(p=>(p.rancunes||[]).forEach(r=>{if(typeof rancuneActive==='function'&&!rancuneActive(r))return;const q=vivants.get(r.id);if(!q||q.U.id===T.id)return;
    out.duels.push({a:p.nom,b:q.p.nom,club:rcCourt(q.U),t:r.sev==='grave'?'l\'a gravement blessé'+(p.sexe==='f'?'e':''):'l\'a blessé'+(p.sexe==='f'?'e':''),s:r.s})}));
  (T.ennemis||[]).forEach(r=>{if(typeof rancuneActive==='function'&&!rancuneActive(r))return;const q=vivants.get(r.id);if(!q)return;out.duels.push({a:'Tout le vestiaire',b:q.p.nom,club:rcCourt(q.U),t:'a tué '+r.vnom,s:r.s})});
  return out}

/* ---------- l'affichage (appelé par jeu.js ; esc, pl, blason y sont définis) ---------- */
function recitsHTML(r){
  if(!r)return'';const E=typeof esc==='function'?esc:String;let h='<h3 class="rub">Les feuilletons de la saison</h3>';
  if(r.fils.length)h+=r.fils.map(f=>'<article class="feuil'+(f.fin?' fini '+f.fin:'')+(f.moi?' moi':'')+'"><p class="feuil-k">'+(f.annonce?'Nouveau feuilleton':f.fin?'Dénouement':'Épisode '+f.n)+'</p><h4>'+E(f.titre)+'</h4>'
    +(f.prec?'<p class="feuil-prec"><b>Précédemment :</b> '+E(f.prec)+'</p>':'')+'<p class="feuil-t">'+E(f.t)+'</p>'+(f.fin?'<p class="feuil-fin">'+(f.fin==='heureux'?'Fin heureuse':'Fin amère')+'</p>':f.annonce?'<p class="feuil-fin suite">À suivre…</p>':'<p class="feuil-fin suite">La suite au prochain numéro.</p>')+'</article>').join('');
  else h+='<p class="petit">Pas de nouvel épisode cette journée.'+(r.enCours&&r.enCours.length?' En cours : '+r.enCours.map(E).join(', ')+'.':'')+'</p>';
  if(r.fils.length&&r.enCours&&r.enCours.length)h+='<p class="petit">Toujours en cours : '+r.enCours.map(E).join(', ')+'.</p>';
  if(r.riv.length||r.avenir){h+='<h3>Rivalités</h3>';
    h+=r.riv.map(x=>'<p class="riv-l '+x.k+(x.moi?' moi':'')+'"><span class="riv-ico" aria-hidden="true">'+({nait:'⚔',venge:'✊',tient:'🛡',nul:'＝',monte:'🔥'}[x.k]||'⚔')+'</span><span>'+E(x.t)+'</span></p>').join('');
    if(r.avenir){const a=r.avenir;h+='<div class="encadre revanche-gz"><h3>Match de revanche · journée '+a.jour+'</h3><p>'+(a.nous?'Contre <b>'+E(a.adv)+'</b>, l\'heure de la revanche ('+E(a.txt)+'). Si vous gagnez : <b>+'+a.po+' po</b> et <b>+'+a.pop+' de ferveur</b>.':'<b>'+E(a.adv)+'</b> veut sa revanche ('+E(a.txt)+'). Si vous tenez bon et gagnez encore : <b>+'+a.po+' po</b> et <b>+'+a.pop+' de ferveur</b>.')+'</p></div>'}}
  return h}
/* le bandeau d'avant-match */
function blocRevanche(moi,adv){if(!S||S.phase!=='saison')return'';const x=revancheEntre(S,moi.id,adv.id);if(!x)return'';const nous=x.vn===moi.nom,g=rcPrime(S,nous?'venge':'tient');
  return'<section class="bloc"><div class="panneau revanche-bloc"><b class="rev-titre">⚔ Match de revanche !</b><p>'+(nous?'Ils vous doivent quelque chose : '+esc(x.txt)+'. ':''+esc(adv.court)+' vous en veut : '+esc(x.txt)+'. ')+'</p><p class="note" style="margin:0">Enjeu : '+(nous?'si vous gagnez, prime de revanche de <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b>.':'si vous gagnez encore, <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b> pour avoir tenu bon.')+' Le match lui-même se joue normalement.</p></div></section>'}
/* la section « Rivalités » d'une fiche de club (la vôtre, onglet Club › Stade ; celle d'un adversaire, en fenêtre) */
function rivalitesCorps(T,moiId){const R=rivalitesDe(S,T);const E=esc;let h='';
  if(!R.clubs.length&&!R.revanches.length&&!R.duels.length)return'<p class="note" style="margin:0">Aucune rivalité pour l\'instant. Elles naissent toutes seules : une vedette blessée, deux défaites contre le même club, un match perdu d\'un rien…</p>';
  const nous=T.id===moiId;
  if(R.revanches.length)h+='<span class="t">Matchs de revanche</span><ul class="riv-liste">'+R.revanches.map(x=>'<li class="'+(x.nous?'nous':'eux')+'"><b>'+E(x.nom)+'</b> · '+(x.nous?'revanche à prendre':'veut sa revanche')+(x.id===moiId?' <small>(vous)</small>':'')+' <small>('+E(x.txt)+', saison '+x.s+', journée '+x.j+')</small></li>').join('')+'</ul>';
  if(R.clubs.length)h+='<span class="t">Entre clubs</span><ul class="riv-liste">'+R.clubs.map(c=>'<li><span class="pastille" style="background:'+c.couleur+'"></span><b>'+E(c.nom)+'</b>'+(c.id===moiId?' <small>(vous)</small>':'')+' · '+(c.niv?'<span class="riv-niv n'+c.niv+'">'+E(RIV.noms[c.niv])+'</span>':'tension')+'<span class="riv-jauge" title="Tension : '+c.n+'"><i style="width:'+Math.min(100,Math.round(c.n/c.seuil*100))+'%"></i></span></li>').join('')+'</ul>';
  if(R.duels.length)h+='<span class="t">Duels entre joueurs</span><ul class="riv-liste">'+R.duels.slice(0,6).map(d=>'<li><b>'+E(d.a)+'</b> en veut à <b>'+E(d.b)+'</b> ('+E(d.club)+'), qui '+E(d.t)+'.</li>').join('')+'</ul>';
  if(nous)h+='<p class="note" style="margin:8px 0 0">La tension monte avec les blessés, les cartons et les matchs serrés. Une rivalité déclarée fait pleuvoir les coups et remplit les tribunes ; un match de revanche gagné rapporte une petite prime et un peu de ferveur.</p>';
  return h}
function rivalitesHTML(T,moiId){const R=rivalitesDe(S,T),n=R.clubs.filter(c=>c.niv).length+R.revanches.length;
  return'<section class="bloc"><h2>Rivalités <small>'+(n?n+' en cours':'aucune déclarée')+'</small></h2><div class="panneau rivalites">'+rivalitesCorps(T,moiId)+'</div></section>'}
function rivalitesFiche(T,moiId){const R=rivalitesDe(S,T);if(!R.clubs.length&&!R.revanches.length&&!R.duels.length)return'';
  return'<div class="rivalites riv-fiche"><h3>Rivalités</h3>'+rivalitesCorps(T,moiId)+'</div>'}
