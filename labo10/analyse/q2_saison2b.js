/* Question 2, variante de joueur « chineur » (copie de q2_saison2.js) : l'acheteur raisonnable regarde AUSSI les offres privées du chineur
   (avant chaque mercato : il achète l'offre privée qui renforce le plus son poste le plus faible, +4 au moins, s'il garde 35 po).
   node labo10/analyse/q2_saison2b.js [dossier] [nb] chineur [graine0] [variante]
   Question 2 : le rattrapage marche-t-il ?  node labo10/analyse/q2_saison2.js [dossier du moteur] [nb de saisons 2=200] [bot=pilote|actif] [graine0=1] [variante] > sortie.json
   La vraie ligue « HEIN?! » (fin de saison 1, mercato de la J14) passe au code du dossier, finit sa saison 1 (J14, Semaine du Gourdin),
   passe l'intersaison (reliques, draft des espoirs s'il y en a, nouvelle saison) et joue toute la saison 2 jusqu'à l'intersaison suivante.
   Les amis sont joués par :
     pilote : l'intendant (pilote automatique : composition auto, équilibré, consigne normale, entraînement conseillé ; mises de Barnabus)
     actif  : le pilote automatique + un acheteur raisonnable (une mise par mercato sur le joueur du marché commun qui renforce le plus
              son poste le plus faible, à 125 % de la mise minimale, en gardant 35 po de côté)
   Variantes (pour isoler un mécanisme de rattrapage) : voir VARIANTES plus bas. */
const DIR=process.argv[2]||'/home/claude/wood-bowl',NB=+process.argv[3]||200,BOT=process.argv[4]||'pilote',G0=+process.argv[5]||1,VAR=process.argv[6]||'aucune';
const E=require('./lib.js')(DIR);const ev=E.ev;
const F='/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json';
const brut=JSON.stringify(E.lireLigue(F));
const f=n=>{try{return ev(n)}catch(e){return null}};
const courant=f('courant'),graine=f('graine'),jouerJournee=f('jouerJournee'),depouillerMercato=f('depouillerMercato'),nouvelleSaison=f('nouvelleSaison'),
  humains=f('humains'),G=f('G'),notePoste=f('notePoste'),plancherDe=f('plancherDe'),onzeDe=f('onzeDe'),effectifPlein=f('effectifPlein'),classement=f('classement'),
  remonterLegendes=f('remonterLegendes'),releverPlafonds=f('releverPlafonds');
/* ---- variantes : on coupe un mécanisme de rattrapage à la fois ---- */
let SANS_REVANCHE=false;
const VARIANTES={
  aucune:()=>{},
  sansDraftEspoirs:()=>{ev('ESPOIRS').parClub=0;const c=f('creerDraftEspoirs');if(c)ev('creerDraftEspoirs=function(){}')},
  draftAleatoire:()=>{const o=f('creerDraftEspoirs');ev('(function(){const o=creerDraftEspoirs;creerDraftEspoirs=function(S){o(S);if(S.draftE)S.draftE.ordre.sort(()=>R()-.5)}})()')},
  sansPetitAFaim:()=>ev('petitAFaim=function(){return false}'),
  primesPlates:()=>ev('prixFin=function(r,n){return 35}'),
  sansLanterne:()=>{try{ev('pepiteLanterne=function(){}')}catch(e){};SANS_REVANCHE=true}, /* ni pépite ni esprit de revanche (la loterie et le joker restent) */
  sansLoterie:()=>ev('loterieJeunes=function(){return[]}'),
  sansJoker:()=>ev('jokersCuillere=function(){return[]}'),
  sansCible:()=>{ev('CIBLE').k=1},
  sansRattrapage:()=>{ev('ESPOIRS').parClub=0;ev('creerDraftEspoirs=function(){}');ev('petitAFaim=function(){return false}');try{ev('pepiteLanterne=function(){}')}catch(e){};SANS_REVANCHE=true;
    ev('loterieJeunes=function(){return[]}');ev('jokersCuillere=function(){return[]}');ev('CIBLE').k=1;ev('AUGMENT').k=0;ev('AUGMENT').n=0},
  sansSoutien:()=>{},
  sansTV:()=>ev('droitsTV=function(){return DROITS_TV}'),
  sansVedettesTitre:()=>{ev('AUGMENT').k=0;ev('AUGMENT').n=0},
  sansFairplayIA:()=>{try{ev('retardIA=function(){return 0}')}catch(e){};try{ev('renfortEteIA=function(){}')}catch(e){}}
};
(VARIANTES[VAR]||(()=>{throw new Error('variante inconnue '+VAR)}))();
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
/* l'acheteur raisonnable : une mise par mercato sur le joueur qui renforce le plus son poste (au moins +4 sur le titulaire le plus faible de ce poste),
   à 125 % de la mise minimale (140 % s'il a plus de 200 po), en gardant 35 po ; effectif complet : il renvoie d'abord son joueur le plus faible
   hors titulaires si la recrue a au moins 10 points de plus */
const appliquerAction=f('appliquerAction');
function acheteur(S){const mises=[];humains(S).forEach(T=>{if(T.or<60)return;
  const tit=onzeDe(T).tit;let best=null,bg=3;
  (S.marche||[]).forEach(p=>{if(p.vente&&p.vente.club===T.id)return;const prix=Math.round((p.plancher||plancherDe(p))*(T.or>200?1.4:1.25));if(prix>T.or-35)return;
    const memes=T.joueurs.filter(q=>!q.mort&&q.poste===p.poste);const ref=memes.length?Math.min(...memes.filter(q=>tit.includes(q)).map(q=>notePoste(q)).concat(memes.length<2?[0]:[99])):0;
    const gain=notePoste(p)-ref;if(gain>bg){bg=gain;best={club:T.id,joueur:p.id,montant:prix,note:notePoste(p)}}});
  if(!best)return;
  if(effectifPlein(T)){const v=T.joueurs.filter(q=>!q.mort&&!q.leg&&!tit.includes(q)&&!q.pret).sort((a,b)=>notePoste(a)-notePoste(b))[0];
    if(!v||notePoste(v)>best.note-10||!appliquerAction)return;appliquerAction(S,T,{k:'renvoyer',id:v.id});if(effectifPlein(T))return}
  delete best.note;mises.push(best)});
  if(BOT==='chineur')humains(S).forEach(T=>{const g=G(S,T),L=g.marcheP||[];if(!L.length||T.or<60)return;const tit=onzeDe(T).tit;let best=null,bg=3;
    L.forEach(p=>{if(!(p.prixP>0)||p.prixP>T.or-35)return;const memes=T.joueurs.filter(q=>!q.mort&&q.poste===p.poste);
      const ref=memes.length?Math.min(...memes.filter(q=>tit.includes(q)).map(q=>notePoste(q)).concat(memes.length<2?[0]:[99])):0;const gain=notePoste(p)-ref;if(gain>bg){bg=gain;best=p}});
    if(!best)return;if(effectifPlein(T)){const v=T.joueurs.filter(q=>!q.mort&&!q.leg&&!tit.includes(q)&&!q.pret).sort((a,b)=>notePoste(a)-notePoste(b))[0];if(!v||notePoste(v)>notePoste(best)-10)return;appliquerAction(S,T,{k:'renvoyer',id:v.id});if(effectifPlein(T))return}
    appliquerAction(S,T,{k:'prive',id:best.id});CHINE[T.id]=(CHINE[T.id]||0)+1});
  return mises}
const CHINE={};
/* à l'intersaison, l'acheteur raisonnable prend le(s) jeune(s) de la loterie (meilleur potentiel) et le joker de la Cuillère de bois s'il peut le payer */
const reponseArrivee=f('reponseArrivee'),marge=f('marge');
function arriveesActif(S){humains(S).forEach(T=>{const g=G(S,T);if(!g.inter||!g.inter.arrivees)return;
  for(let k=0;k<3;k++){const A=g.inter.arrivees;const L=A.map((a,i)=>[a,i]).filter(([a])=>a.k==='loterie'||(a.k==='joker'&&T.or>=a.prime+40));if(!L.length)break;
    L.sort((x,y)=>(y[0].k==='joker')-(x[0].k==='joker')||(marge(y[0].p)*2+notePoste(y[0].p))-(marge(x[0].p)*2+notePoste(x[0].p)));const before=A.length;reponseArrivee(S,L[0][1],true,T);if(g.inter.arrivees.length===before)break}})}
/* variante sansSoutien : on reprend la prime de solidarité (2 derniers, 5 po) et le fonds de soutien (dernier tiers, 6 po dès la 3e journée) versés ce jour-là */
function retirerSoutien(S,j0){const cl=classement(S),n=cl.length;humains(S).forEach(T=>{const r=cl.findIndex(X=>X.id===T.id)+1;let x=0;if(r>=n-1)x+=ev('PRIME_SOLIDARITE');if(j0>=2&&r>n-Math.max(1,Math.floor(n/3)))x+=6;T.or-=x})}
const res=[];const t0=Date.now();
for(let s=0;s<NB;s++){const seed=G0*100000+s;const S=JSON.parse(brut);courant(S);
  if(remonterLegendes)remonterLegendes(S);if(releverPlafonds)releverPlafonds(S);
  humains(S).forEach(T=>{delete G(S,T).derniersOrdres});
  let step=0,cl1=null,po1=null,err=null;const nouvellesDe={};
  try{while(step++<80){E.setR(graine(seed*7919+step*104729));
    if(S.phase==='saison'&&!S.fini){depouillerMercato(S,BOT!=='pilote'?acheteur(S):[]);const j0=S.jour,po=!!(S.po&&j0>=S.po.debut),am=S.multi&&j0===0&&S.amicalDu!==S.saison;jouerJournee(S,{});
      if(VAR==='sansSoutien'&&!po&&!am&&S.jour===j0+1)retirerSoutien(S,j0)}
    else if(S.phase==='inter'){if(S.saison===1&&!cl1){cl1=S.classFinal.map(x=>x.id);po1=(S.teams.map(T=>[T.id,(T.medailles||[]).filter(m=>m.s===1).map(m=>m.k)]))}
      if(S.saison===2)break;
      depouillerMercato(S,[]);
      if(S.draftE)nouvellesDe.draft=S.draftE.ordre.slice();
      if(BOT!=='pilote')arriveesActif(S);
      nouvelleSaison(S);if(SANS_REVANCHE&&S.lanterne)S.lanterne.revanche=true;
      if(S.draftE&&S.draftE.faits)nouvellesDe.espoirs=S.draftE.faits.filter(x=>!x.passe).map(x=>[x.club,x.nom,x.poste]);}
    else break}}catch(e){err=String(e&&e.stack||e).split('\n').slice(0,3).join(' | ')}
  if(err||S.saison!==2||S.phase!=='inter'){res.push({seed,err:err||('arrêt '+S.phase+' s'+S.saison+' j'+S.jour)});console.error('erreur',seed,err);continue}
  const cl2=S.classFinal.map(x=>x.id);
  const force=S.teams.map(T=>{const tit=onzeDe(T).tit.filter(p=>!p.temp);return Math.round(moy(tit.map(p=>notePoste(p)))*10)/10});
  res.push({seed,cl1,cl2,pts2:S.classFinal.map(x=>[x.id,x.pts]),or:S.teams.map(T=>T.or),force,eff:S.teams.map(T=>T.joueurs.filter(p=>!p.mort).length),
    med2:S.teams.map(T=>(T.medailles||[]).filter(m=>m.s===2).map(m=>m.k)),espoirs:nouvellesDe.espoirs||null,reliques:S.reliques?S.reliques.liste.map(r=>[r.k,r.club]):null});
  if(s%10===0)console.error(VAR,BOT,'saison 2 n°',s+1,'/',NB,Math.round((Date.now()-t0)/1000)+' s')}
console.log(JSON.stringify({chine:CHINE,dir:DIR,bot:BOT,variante:VAR,NB,noms:JSON.parse(brut).teams.map(T=>T.court),res}));
