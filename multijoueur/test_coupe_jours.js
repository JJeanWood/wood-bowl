// 27/12 (Juju) : LES JOURNÉES DE COUPE, en solo et en ligue, jusqu'au bout, sur plusieurs graines.
//   node multijoueur/test_coupe_jours.js [fichier de la vraie ligue]
// Chaque tour est une journée à part ; S.jour ne bouge pas ; les clubs au repos ne paient rien, s'entraînent, guérissent, ne purgent pas leur suspension ;
// gains totaux 20 / 60 / 120 ; grand mercato une seule fois, Semaine du Gourdin intacte ; une saison commencée avant garde l'ancien système.
const fs=require('fs'),path=require('path');const RC=path.join(__dirname,'..');const{fausseBase}=require('./fausse_base.js');
let n=0;const ko=[];const v=(c,q)=>{n++;if(!c){ko.push(q);if(ko.length<30)console.log('  ÉCHEC :',q)}};
const lire=f=>fs.readFileSync(path.join(RC,f),'utf8').replace(/^'use strict';\s*/,'');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(lire).join('\n')+'\nreturn{nouvellePartie,courant,jouerJournee,nouvelleSaison,jourCoupe,journeeBlanche,prochainMatch,graine,setR:f=>{R=f},masseSalariale,coutStaff,migrer,COUPE_K,divDe,G,dispo,fenetreSolo}')();
/* ---------- solo ---------- */
const parcours={};let blanches=0,jouees=0;
for(let s=0;s<12;s++){E.setR(E.graine(100+s));const S=E.nouvellePartie('Les Essais','nain orque elfe humain gobelin elfenoir'.split(' ')[s%6]);let tours=0,gain=0,demi=false,fin=false;
 for(let sa=1;sa<=2;sa++){tours=0;gain=0;const k=E.divDe(S).argent*(S.coupe.royaumes?2:1);let garde=0,gm=0,der=null;while(S.phase==='saison'&&!S.fini&&garde++<60){const T=S.teams[0],J=E.jourCoupe(S);if(!J&&E.fenetreSolo(S)==='grand')gm++;
   if(!J){const j0=S.jour;E.jouerJournee(S);v(S.phase!=='saison'||S.jour===j0+1,'solo : une journée de championnat avance le compteur');continue}
   tours++;const j0=S.jour,or=T.or,pm=E.prochainMatch(S),dans=J.dans(0),pts=S.teams.map(X=>X.pts).join(),hist=(S.hist||[]).length;v(dans===!!pm,'solo : un adversaire si et seulement si on joue');
   v(E.fenetreSolo(S)!=='grand','solo : pas de grand mercato pendant un jour de coupe');
   const p=T.joueurs.find(p=>!p.mort&&!p.blesse&&!p.titulaire)||T.joueurs[0];p.suspendu=1;const bl=T.joueurs.find(q=>q!==p&&!q.mort);bl.blesse=3;delete bl.frais;const sp=T.joueurs.filter(q=>q!==p&&q!==bl&&!q.mort)[0];sp.entr='f';
   const g=E.jouerJournee(S);v(g&&g.coupeJ&&g.jour===j0+.5,'solo : numéro de coupe');v(S.jour===j0,'solo : S.jour ne bouge pas');v(S.teams.map(X=>X.pts).join()===pts,'solo : aucun point de championnat');v((S.hist||[]).length===hist,'solo : l\'historique du championnat ne bouge pas');
   v(bl.blesse<=2,'solo : les blessures avancent ('+bl.blesse+')');
   if(dans){jouees++;v(p.mort||p.suspendu===0||p.sj>0,'solo : la suspension se purge quand le club joue');v(g.comptes.some(c=>/Salaires des joueurs/.test(c[0]))&&g.comptes.some(c=>/Billetterie/.test(c[0])),'solo : salaires et recette d\'un match de coupe');gain+=(g.coupe.gain||0);
     if(g.coupe.gain===0)der=J.reste;else if(J.reste===0)der='V'}
   else{blanches++;v(p.suspendu===1,'solo : une suspension ne se purge pas pendant une journée blanche');v(!g.comptes.length&&g.article.titre&&g.article.chapo,'solo : journée blanche, aucun compte, une page')}}
  v(tours===3,'solo : trois tours ('+tours+')');v(gm===1,'solo : un grand mercato, une fois ('+gm+')');const att=der==='V'?120:der===0?60:der===1?20:0;v(Math.abs(gain-att*k)<=2,'solo : gain total du parcours '+gain+' pour '+att);parcours[der]=(parcours[der]||0)+1;
  E.nouvelleSaison(S)}}
v(blanches>10&&jouees>10,'solo : des journées jouées ('+jouees+') et blanches ('+blanches+')');
/* ancienne saison en cours : elle finit avec l'ancien système */
{E.setR(E.graine(9));const S=E.nouvellePartie('Ancienne','nain');delete S.coupe.jours;delete S.coupe.plan;E.migrer(S);let k=0;while(S.phase==='saison'&&!S.fini&&k++<40){v(!E.jourCoupe(S),'ancienne saison : pas de journée de coupe');E.jouerJournee(S)}v(k===S.calendrier.length&&S.coupe.tours.length===3,'ancienne saison : '+k+' journées, trois tours joués à la suite');E.nouvelleSaison(S);v(S.coupe.jours===1,'la saison suivante a ses journées de coupe')}
console.log('  solo : parcours',JSON.stringify(parcours));
/* ---------- ligue, par le serveur ---------- */
const J=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js','multijoueur/webpush.js','multijoueur/serveur.js'].map(lire).join('\n')+'\nreturn{tick,demande,graine,jourCoupe,journeeBlanche,vuePour,vueClub,estGrandMercato,COUPE_K,RYTHME,courant,G,setR:f=>{R=f},prochainMatch,migrer:typeof migrer!=="undefined"?migrer:null}')();
async function ligue(nom,db,L,graine,saisons){const B=db.B,pub=()=>B.ligues.find(l=>l.id===L),et=()=>B.etats[L].etat,al=J.graine(graine);let now=Date.UTC(2027,0,4,8),k=0;const s0=et().saison||1;let tours={},gm={},jours={},po={},vuBlanc=0,vuJeu=0;
 while(k++<400){const S=et();if(S.saison>=s0+saisons&&S.phase!=='draft')break;const an=S.saison,Jc=J.jourCoupe(S);
  if(S.phase==='draft'){const lot=S.draft.vivier;B.clubs.forEach(x=>{if(x.user_id)lot.slice().sort(()=>al()-.5).slice(0,12).forEach(p=>B.encheres.push({ligue_id:L,club_index:x.club_index,tour:S.encheres.tour,joueur_id:p.id,montant:Math.round((p.plancher||10)*(1+al()))}))})}
  if(S.phase==='saison'&&S.srv.etape!=='mercato'||S.srv.etape==='mercato')B.clubs.forEach(x=>{if(!x.user_id||al()<.4)return;const T=S.teams[x.club_index],w=T.joueurs.filter(p=>!p.mort&&!(p.blesse>0));let adv=null;try{const pm=J.prochainMatch(S,T);adv=pm&&pm.adv}catch(e){v(false,nom+' : prochainMatch '+e.message)}
    const c={titulaires:w.slice(0,6).map(p=>p.id),consigne:'normal',tactique:['equilibre','sol','mur'][Math.floor(al()*3)],entrMode:'conseil',ordres:{}};if(adv&&w[0]){c.ordres[w[0].id]={k:'cible',id:adv.joueurs[0].id};c.marque=adv.joueurs[0].id;c.marqueur=w[0].id}
    B.ordres=B.ordres.filter(o=>!(o.club_index===x.club_index&&o.journee===pub().version+1));B.ordres.push({ligue_id:L,club_index:x.club_index,journee:pub().version+1,contenu:c})});
  const av={j:S.jour,v:S.srv.version,or:S.teams.map(T=>T.or),et:S.srv.etape,nb:B.gazettes.length};
  now=Math.max(now,pub().echeance?new Date(pub().echeance).getTime():now)+30000;const r=await J.tick(db,now);(r||[]).forEach(x=>v(!x.erreur,nom+' : '+x.erreur));const N=et();
  if(S.phase==='saison'&&N.srv.version>av.v){const G=B.gazettes.slice(av.nb),com=G.find(g=>g.club_index===-1);
    if(Jc){(tours[an]=tours[an]||[]).push(Jc.tour);v(N.jour===av.j,nom+' : S.jour ne bouge pas');v(com&&com.contenu.coupeJ&&Number.isInteger(com.journee)&&com.journee===av.j*10+5,nom+' : édition commune rangée entre deux journées ('+(com&&com.journee)+')');
      const H=N.teams.filter(T=>T.humain);v(G.length===H.length+1,nom+' : un numéro par ami, plus la commune');H.forEach(T=>{const g=(G.find(x=>x.club_index===T.id)||{}).contenu;if(!g){v(false,nom+' : pas de gazette pour '+T.court);return}
        if(Jc.dans(T.id)){vuJeu++;v(g.coupeJ.joue&&g.comptes.some(c=>/Salaires/.test(c[0])),nom+' : comptes de coupe')}else{vuBlanc++;v(!g.coupeJ.joue&&!g.comptes.length,nom+' : journée blanche sans compte')}});
      v(com.contenu.matchs.length===Jc.paires.length/2,nom+' : tous les matchs du tour');
      const u=H[1],V=J.vueClub(N,u.id);v(V.club&&V.club.id===u.id,nom+' : la vue d\'un autre ami se calcule')}
    else{jours[an]=(jours[an]||0)+1;v(N.phase!=='saison'||N.jour===av.j+1||(com&&com.contenu.amical),nom+' : une journée de championnat');if(S.po)po[an]=(po[an]||0)+1}
    if(N.phase==='saison'&&J.estGrandMercato(N)){gm[an]=(gm[an]||0)+1;v(!J.jourCoupe(N)&&N.horaires.grand,nom+' : le grand mercato est planifié')}
    if(N.phase==='saison'&&J.jourCoupe(N))v(!N.horaires.grand&&Date.parse(N.horaires.match)>now,nom+' : la journée de coupe a son créneau')}}
 const S=et(),nb=S.teams.length;console.log('  '+nom+' :',nb,'clubs,',k,'étapes, tours',JSON.stringify(tours),'journées',JSON.stringify(jours),'grand mercato',JSON.stringify(gm),'playoffs',JSON.stringify(po),'joués',vuJeu,'blancs',vuBlanc);
 v(k<400,nom+' : la ligue va au bout');return{S,tours,jours,gm,po,vuBlanc}}
async function neuve(amis,taille,graine,reg){const db=fausseBase();const D=(u,q)=>J.demande(db,u,q,Date.UTC(2027,0,4,8));const M0=Math.random;Math.random=J.graine(graine);
 const c=await D('u0',{action:'creer',nom:'Coupe',pseudo:'Juju',club:{nom:'Les Gros Bras',peuple:'orque'},reglages:Object.assign({budget:250,taille},reg||{})});for(let i=1;i<amis;i++)await D('u'+i,{action:'rejoindre',code:c.code,pseudo:'Ami'+i,club:{nom:'Club '+i,peuple:['humain','nain','elfe','elfenoir','gobelin','orque'][i%6]}});
 const d=await D('u0',{action:'demarrer',ligue:c.ligue});v(d.ok,'démarrage '+(d.erreur||''));Math.random=M0;return{db,L:c.ligue}}
(async()=>{
 for(const[a,t,nT,reg,gr]of[[5,6,3,null,3],[6,8,3,null,4],[8,10,4,null,5],[10,10,4,{allerSimple:true},6],[6,8,3,{jourGM:4,mode:'valid',delaiH:12},7]]){const{db,L}=await neuve(a,t,gr,reg),nom='ligue de '+t+(reg?' '+JSON.stringify(reg):'');const r=await ligue(nom,db,L,gr,2);
  [1,2].forEach(s=>{v((r.tours[s]||[]).length===nT,nom+' : '+nT+' tours en saison '+s+' ('+(r.tours[s]||[]).join(', ')+')');v(r.gm[s]===1,nom+' : un seul grand mercato en saison '+s+' ('+r.gm[s]+')');v(r.po[s]===2,nom+' : Semaine du Gourdin en deux tours, saison '+s+' ('+r.po[s]+')')});
  if(t!==16)v(r.vuBlanc>0,nom+' : des journées blanches')}
 /* la vraie ligue : intersaison 1 → 2 */
 const f=process.argv[2]||'/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json';
 if(fs.existsSync(f)){const x=JSON.parse(fs.readFileSync(f,'utf8')),S=x.etat||x;const db=fausseBase(),B=db.B,id=x.ligue||'L1',s=S.srv;
  B.ligues.push({id,code:'VRAIE',nom:x.nom,commissaire:'u0',reglages:S.reglages||{},phase:s.phase,etape:s.etape,echeance:new Date(s.echeance||Date.now()).toISOString(),version:s.version,etat:null});S.srv.pause=null;B.etats[id]={etat:S,rev:1};
  S.teams.forEach(T=>{if(T.humain)B.clubs.push({ligue_id:id,club_index:T.id,user_id:'u'+T.id,pseudo:T.pseudo,adjoint:false})});v(!(S.coupe&&S.coupe.jours),'vraie ligue : la saison 1 avait l\'ancienne coupe');
  const r=await ligue('vraie ligue',db,id,11,2);v((r.tours[2]||[]).join()==='Quarts de finale,Demi-finales,Finale','vraie ligue : la saison 2 a ses trois journées de coupe ('+(r.tours[2]||[]).join(', ')+')');v(r.jours[2]===S.calendrier.length+1||r.jours[2]>=16,'vraie ligue : toutes les journées de championnat et la Semaine du Gourdin ('+r.jours[2]+')');v(r.S.saison===3,'vraie ligue : la saison 2 va jusqu\'au bout')}
 console.log(n-ko.length+' vérifications réussies, '+ko.length+' en échec');process.exit(ko.length?1:0)})();
