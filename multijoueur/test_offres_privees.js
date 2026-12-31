/* 29/12 : en saison (marché commun fermé), une offre privée ne disparaît pas quand quelqu'un fait un geste, et s'achète vraiment. node test_offres_privees.js <fichier de ligue> [racine] */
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
 const H=E.teams.filter(T=>T.humain).map(T=>T.id),av=H.map(t=>of(E,t));
 const g=await J.demande(db,'u0',{action:'gestion',ligue:id,geste:{k:'tacite',v:true}},now);v(!g.erreur,'geste sans rapport : '+g.erreur);E=await etat();v(H.every((t,i)=>of(E,t)===av[i]),'les offres privées de tous restent les mêmes après le geste d\'un ami');
 for(const t of H){E=await etat();const T=E.teams[t],p=(B.vues[id+':'+t].club.gest.marcheP||[]).filter(q=>q.prixP<=T.or).sort((a,b)=>a.prixP-b.prixP)[0];if(!p){console.log('  ',T.nom,': rien dans ses moyens');continue}
  const or=T.or,r=await J.demande(db,'u'+t,{action:'gestion',ligue:id,geste:{k:'prive',id:p.id}},now);E=await etat();const U=E.teams[t];
  if(r.erreur){v(/complet|place/i.test(r.erreur),T.nom+' : '+r.erreur);continue}
  v(U.or===or-p.prixP&&(U.joueurs.some(q=>q.id===p.id)||(U.gest.attente&&U.gest.attente.id===p.id)),T.nom+' achète '+p.nom);v(!(U.gest.marcheP||[]).some(q=>q.id===p.id),'l\'offre achetée disparaît');console.log('  ',T.nom,'achète',p.nom,p.prixP,'po')}
 console.log((n-ko)+' vérifications réussies, '+ko+' en échec');process.exit(ko?1:0)})();
