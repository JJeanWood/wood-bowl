/* 30/12 : la liste des prêts d'urgence est tirée par le SERVEUR (chaque téléphone inventait la sienne : elle changeait à chaque rafraîchissement et « Emprunter » échouait). node test_pret_urgence.js <fichier de ligue> [racine] */
const fs=require('fs'),R0=(process.argv[3]||__dirname+'/..')+'/multijoueur/',{source}=require(fs.realpathSync(R0)+'/construire.js');
const J=new Function(source()+'\nreturn {demande,publier,graine,setR:f=>{R=f}}')(),{fausseBase}=require('./fausse_base.js');let n=0,ko=0;const v=(c,q)=>{n++;if(!c){ko++;console.log('  ÉCHEC :',q)}};
const LIGUE=process.argv[2]||process.env.LIGUE||'/mnt/user-data/uploads/21e61027-wood-bowl-la-ligue-hein-2026-12-29.json';
if(!fs.existsSync(LIGUE)){console.log('Fichier de la vraie ligue absent (GitHub) : test sauté.');process.exit(0)}
(async()=>{const d=JSON.parse(fs.readFileSync(LIGUE)),L0=d.etat||d;
 const db=fausseBase(),B=db.B;let now=Date.parse('2026-12-29T15:00:00Z');J.setR(J.graine(9));
 const c=await J.demande(db,'u0',{action:'creer',nom:'HEIN',pseudo:'J',club:{nom:'x',couleur:'#c8402c',peuple:'orque'}},now),id=c.ligue;
 await J.demande(db,'u1',{action:'rejoindre',code:B.ligues[0].code,pseudo:'b',club:{nom:'y',couleur:'#2c6bc8',peuple:'humain'}},now);await J.demande(db,'u0',{action:'demarrer',ligue:id},now);
 const x=await db.etat(id),S=JSON.parse(JSON.stringify(L0));B.clubs.length=0;S.teams.filter(T=>T.humain).forEach(T=>B.clubs.push({ligue_id:id,club_index:T.id,user_id:'u'+T.id,pseudo:T.pseudo,nom_club:T.nom,couleur:T.couleur,peuple:'humain',adjoint:false}));
 B.ligues[0].commissaire='u0';B.ligues[0].reglages=S.reglages;await db.sauverEtat(id,S,x.rev);await J.publier(db,id,S);
 if(S.phase==='inter')await J.demande(db,'u0',{action:'lancer',ligue:id},now);
 const etat=async()=>(await db.etat(id)).etat,of=(E,t)=>(E.teams[t].gest.marcheP||[]).map(p=>p.id).join();let E=await etat();console.log('  phase',E.phase,'étape',E.srv.etape,'marché commun',(E.marche||[]).length);
 /* un club tombe à cinq joueurs valides en pleine semaine : la liste arrive avec le geste, reste la même, et l'emprunt marche */
 const m=await db.etat(id),t=E.teams.filter(T=>T.humain)[1].id;m.etat.teams[t].joueurs.forEach((p,i)=>{if(i>4)p.blesse=2});await db.sauverEtat(id,m.etat,m.rev);
 const L=()=>((B.vues[id+':'+t].club.gest.prets||{}).liste||[]).map(p=>p.id).join();
 await J.demande(db,'u'+t,{action:'gestion',ligue:id,geste:{k:'tacite',v:true}},now);const l1=L();v(l1.length>0,'la liste des prêts est chez le joueur dès son geste');
 await J.demande(db,'u0',{action:'gestion',ligue:id,geste:{k:'tacite',v:true}},now);v(L()===l1,'elle ne change pas quand un ami fait un geste');
 const r=await J.demande(db,'u'+t,{action:'gestion',ligue:id,geste:{k:'pret',id:+l1.split(',')[0]}},now);v(!r.erreur,'« Emprunter » marche : '+r.erreur);
 console.log((n-ko)+' vérifications réussies, '+ko+' en échec');process.exit(ko?1:0)})();
