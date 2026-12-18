/* 17/12 (étape 2) : la RÉSERVE. node multijoueur/test_reserve.js [dossier du jeu]
   Effectif 14 = 6 titulaires + banc de 4 + réserve de 4 ; la réserve ne joue jamais (ni au coup d'envoi, ni en remplacement), n'apporte aucun bonus
   (Banc qui chante, goûter des halfelins), s'entraîne, est payée, râle ; l'ordinateur a 10 joueurs ; les ordres de ligue transportent la réserve ;
   une sauvegarde d'avant se charge. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{MAX_EFFECTIF,EFF_IA,BANC_MAX,RESERVE_MAX,nouvellePartie,nouvelleLigue,nouveauJoueur,onzeDe,rangerReserve,bancValide,etatsDe,jouerJournee,appliquerOrdres,masseSalariale,migrer,graine,setR:f=>{R=f},humains,estH,dispo,SCHEMAS,demarrerSaison};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
ok(E.MAX_EFFECTIF===14&&E.EFF_IA===10&&E.BANC_MAX===4&&E.RESERVE_MAX===4,'constantes 14 / 10 / 4 / 4');
E.setR(E.graine(7));const S=E.nouvellePartie('Réserve','humain');const T=S.teams[0];
ok(S.teams.filter(X=>!E.estH(X)).every(X=>X.joueurs.length===E.EFF_IA),'l\'ordinateur démarre à 10 joueurs');
while(T.joueurs.length<14){const p=E.nouveauJoueur(S,'humain',0,{poste:['Cogneur','Coureur','Passeur'][T.joueurs.length%3]});p.titulaire=false;T.joueurs.push(p)}
T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.conge=0;delete p.reserve});
const desc=E.rangerReserve(T);ok(desc.length===4&&T.joueurs.filter(p=>p.reserve).length===4,'14 joueurs : les 4 derniers du banc descendent en réserve');
const rsv=T.joueurs.filter(p=>p.reserve);
{const o=E.onzeDe(T);ok(o.reste.length<=4&&!o.reste.some(p=>p.reserve)&&!o.tit.some(p=>p.reserve),'la feuille de match : 6 + 4, sans la réserve')}
ok(E.bancValide(T,E.onzeDe(T).tit)===4,'le Banc qui chante ne compte que le banc');
/* un halfelin en réserve ne sert pas le goûter (bonus de banc) */
{const h=rsv[0];const r0=h.race;h.race='halfelin';const x=E.etatsDe(T,E.onzeDe(T).tit);h.race=r0;ok(!x.some(e=>/goûter|Goûter|cuisine/i.test(e.nom||'')),'un halfelin en réserve ne cuisine pas')}
/* des matchs : la réserve ne joue jamais, même quand des titulaires tombent */
const m0={};rsv.forEach(p=>{m0[p.id]={m:p.matchs,f:p.f+p.v+p.t+(p.sp||0)}});const sal=E.masseSalariale(T);ok(sal===T.joueurs.reduce((s,p)=>s+p.sal,0),'salaire plein pour la réserve');
rsv.forEach(p=>{p.entr='f';p.cap.f=Math.max(p.cap.f,p.f+15)});
let grogne=0;for(let j=0;j<9&&!S.fini;j++){T.joueurs.forEach(p=>{if(!p.reserve&&!p.titulaire&&p.blesse===0&&j%2)p.blesse=1});E.jouerJournee(S);rsv.forEach(p=>{if(p.impat||p.depart)grogne++})}
ok(rsv.every(p=>p.matchs===m0[p.id].m),'la réserve ne joue jamais (matchs inchangés : '+rsv.map(p=>p.matchs-m0[p.id].m)+')');
ok(rsv.some(p=>p.f+p.v+p.t+(p.sp||0)>m0[p.id].f),'la réserve s\'entraîne (progrès)');
ok(rsv.some(p=>(p.tj||[]).length&&(p.tj||[]).every(x=>x===0)),'le temps de jeu compte zéro pour la réserve');
ok(grogne>0,'un joueur trop longtemps en réserve râle');
/* ligue : les ordres transportent la réserve */
{E.setR(E.graine(9));const L=E.nouvelleLigue({nom:'R',clubs:[{nom:'A',peuple:'nain'},{nom:'B',peuple:'elfe'}]});ok(L.teams.filter(X=>!E.estH(X)).every(X=>X.joueurs.length===E.EFF_IA),'ligue : l\'ordinateur a 10 joueurs');
  const[A]=E.humains(L);for(let i=0;i<13;i++)A.joueurs.push(E.nouveauJoueur(L,'nain',0,{poste:['Cogneur','Coureur','Passeur'][i%3]}));L.teams.forEach(X=>{if(X!==A&&E.estH(X))for(let i=0;i<8;i++)X.joueurs.push(E.nouveauJoueur(L,'elfe',0,{poste:['Cogneur','Coureur','Passeur'][i%3]}))});L.draft=null;E.demarrerSaison(L);
  const ids=A.joueurs.map(p=>p.id);E.appliquerOrdres(L,A,{titulaires:ids.slice(0,6),banc:ids.slice(6,9),reserve:ids.slice(9,13)});
  ok(A.joueurs.filter(p=>p.reserve).map(p=>p.id).sort().join()===ids.slice(9,13).sort().join(),'ligue : la réserve des ordres est appliquée');
  E.appliquerOrdres(L,A,{titulaires:ids.slice(0,6),banc:ids.slice(6,13),reserve:[]});ok(A.joueurs.filter(p=>p.reserve).length===3&&E.onzeDe(A).reste.length===4,'ligue : banc trop long, le surplus descend en réserve');
  E.appliquerOrdres(L,A,{titulaires:ids.slice(0,6),banc:[],reserve:ids.slice(6,13)});ok(A.joueurs.filter(p=>p.reserve).length===4,'ligue : 4 en réserve au plus')}
/* sauvegarde d'avant (sans réserve) */
{const n=S.teams[0].joueurs.length;const o=E.migrer(JSON.parse(JSON.stringify(S)));ok(o&&o.teams[0].joueurs.length===n&&n>=13,'la sauvegarde se recharge ('+n+' joueurs)')}
console.log(err?err+' erreur(s)':'OK : réserve');process.exit(err?1:0);
