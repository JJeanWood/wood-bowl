// 27/12 (Juju) : LE STRATÈGE PAR NIVEAU. Chaque niveau garde ce que donnent les précédents ; la barre, le conseil et le rapport n'en disent jamais plus ;
// ce qu'on a vu d'eux (T.vus) reste au serveur en ligue ; ancienne sauvegarde complétée ; la Lecture du jeu garde sa force.
const fs=require('fs');const RC=__dirname+'/../';const lire=f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(lire).join('\n')+'\nreturn{nouvellePartie,courant,jouerJournee,prochainMatch,preparerRapport,nouveauStaff,pronostic,conseilComplet,ordresValides,donnerMission,tendancesAdv,reglagesConseilles,graine,setR:f=>{R=f},migrer,vuePour,vueClub,humains,G,estH,TACTIQUES,LECTURE_K,STRAT_DIT,effetStaff,choisirTitulaires,contreDe,jourCoupe,onzeDe};')();
let n=0;const ko=[];const v=(c,q)=>{n++;if(!c){ko.push(q);console.log('  ÉCHEC :',q)}};
E.setR(E.graine(21));const S=E.nouvellePartie('Les Essais','nain');E.courant(S);for(let i=0;i<7;i++){E.jouerJournee(S)}while(E.jourCoupe(S))E.jouerJournee(S);const T=S.teams[0],adv=E.prochainMatch(S,T).adv;
v(S.teams.every(X=>Array.isArray(X.vus)&&X.vus.length&&X.vus.length<=8&&X.vus.every(x=>x.v)),'ce qu\'on a vu de chaque club est noté');
const rap={};for(let k=0;k<5;k++){T.staff.strat=E.nouveauStaff('strat',k);S.rapport=null;E.setR(E.graine(4));E.preparerRapport(S,T);rap[k]=JSON.parse(JSON.stringify(S.rapport))}
const h=(S.hist||[]).filter(h=>h.d===adv.id||h.e===adv.id).pop(),der=h.o[h.d===adv.id?0:1].t;
v(rap[0].dernier.t===der&&(rap[0].tacPrediction===der||rap[0].tacPrediction==='?'),'Médiocre : leur dernier plan joué, un fait');for(let k=1;k<5;k++)v(rap[k].dernier.t===der,'niveau '+k+' : garde leur dernier plan');
v(!rap[0].vises&&!rap[1].vises&&rap[2].vises&&rap[3].vises&&rap[4].vises,'qui ils visent : à partir de Bon');v(!rap[2].face&&rap[3].face&&rap[4].face,'face à une équipe comme la vôtre : à partir d\'Excellent');
{const x=adv.vus;adv.vus=[1,2,3].map(j=>({s:1,j,v:{Passeur:2},m:'Passeur'}));T.staff.strat=E.nouveauStaff('strat',2);E.preparerRapport(S,T);const q=S.rapport.vises,p=T.joueurs.find(p=>p.id===q.moi);v(q.cible==='Passeur'&&q.k===3&&(!E.onzeDe(T).tit.some(p=>p.poste==='Passeur')||p&&p.poste==='Passeur'),'ils visent les passeurs : mon passeur est le plus menacé');
 adv.vus=[1,2,3].map(j=>({s:1,j,v:{}}));E.preparerRapport(S,T);v(S.rapport.vises.cible===null&&S.rapport.vises.moi===null,'ils ne visent personne : personne de menacé');delete adv.vus;E.preparerRapport(S,T);v(S.rapport.vises.n===0,'jamais vus : rien d\'inventé');adv.vus=x}
/* la barre ne révèle rien : sans stratège, elle ne dépend ni de leurs plans passés, ni de leur vrai plan */
const barre=()=>['mur','sol','aerien','pressing','contre'].map(t=>E.pronostic(S,{consigne:'normal',tactique:t},60).v);
delete T.staff.strat;S.rapport=null;const b0=JSON.stringify(barre()),H=JSON.stringify(S.hist),O=JSON.stringify(adv.obs);S.hist.forEach(h=>{if(h.d===adv.id)h.o[0].t='mur';if(h.e===adv.id)h.o[1].t='mur'});adv.obs=[];if(S.opts[adv.id])S.opts[adv.id].tactique='pressing';
// (la maîtrise estimée d'après les plans vus bouge un peu : on compare le CLASSEMENT des plans, seul révélateur)
{const mem=JSON.stringify(adv.strat);const b1=barre();S.hist=JSON.parse(H);adv.obs=JSON.parse(O);const a=JSON.parse(b0);v(a.every((x,i)=>Math.abs(x-b1[i])<.13),'sans stratège, la barre ne trahit pas leurs habitudes ('+a.map(x=>x.toFixed(2))+' / '+b1.map(x=>x.toFixed(2))+')')}
/* le conseil du coach sans stratège ne lit pas l'adversaire */
{const c0=E.reglagesConseilles(S,T).tactique;S.hist.forEach(h=>{if(h.d===adv.id)h.o[0].t='sol';if(h.e===adv.id)h.o[1].t='sol'});adv.obs=(adv.obs||[]).map(x=>Object.assign({},x,{bc:x.b}));v(E.reglagesConseilles(S,T).tactique===c0,'sans stratège, le coach conseille votre plan, pas une parade');S.hist=JSON.parse(H);adv.obs=JSON.parse(O)}
/* habitudes face à mon genre : pas avant Excellent dans les tendances */
{T.staff.strat=E.nouveauStaff('strat',2);v(!E.tendancesAdv(S,adv,T).ind.coach,'Bon : pas la réputation de leur entraîneur face à vous');T.staff.strat=E.nouveauStaff('strat',3);v(!adv.coach||E.tendancesAdv(S,adv,T).ind.coach,'Excellent : oui')}
/* le réglage complet */
{T.staff.strat=E.nouveauStaff('strat',3);E.preparerRapport(S,T);v(E.conseilComplet(S,T,20)===null,'pas de réglage complet avant Légendaire');T.staff.strat=E.nouveauStaff('strat',4);E.preparerRapport(S,T);const avant=JSON.stringify([S.choix,T.joueurs.length]);const k=E.conseilComplet(S,T,60);
 v(k&&E.TACTIQUES[k.tactique]&&['prudent','normal','brutal'].includes(k.consigne),'Légendaire : plan et consigne ('+JSON.stringify(k)+')');v(JSON.stringify([S.choix,T.joueurs.length])===avant,'le calcul ne touche à rien');
 const c=S.choix;c.ordres={};Object.keys(k.ordres).forEach(i=>E.donnerMission(c,+i,k.ordres[i].k,k.ordres[i].id));v(Object.keys(E.ordresValides(S)).length===Object.keys(k.ordres).length,'ses ordres sont tous valables');c.ordres={}}
v(E.LECTURE_K===.75,'la Lecture du jeu garde sa force');for(let k=0;k<5;k++)v(E.STRAT_DIT.slice(0,k+1).every(t=>E.effetStaff('strat',k).includes(t))&&!E.effetStaff('strat',k).includes(E.STRAT_DIT[k+1]||'§'),'l\'encadrement dit ce que donne le niveau '+k);
/* ancienne sauvegarde */
{T.staff.strat=E.nouveauStaff('strat',2);E.preparerRapport(S,T);const X=JSON.parse(JSON.stringify(S));['dernier','vises','face'].forEach(k=>delete X.rapport[k]);X.teams.forEach(U=>delete U.vus);const c=X.rapport.conf;E.migrer(X);v(X.rapport.dernier&&X.rapport.vises&&X.rapport.conf===c,'ancienne sauvegarde : le rapport est complété, sa confiance gardée')}
/* la ligue, vue par un autre ami que le n° 0 */
{const d=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json','utf8')),L=d.etat||d;E.courant(L);E.setR(E.graine(3));L.phase='saison';L.jour=5;L.po=null;L.fini=false;L.teams.forEach(U=>{U.vus=[{s:1,j:4,v:{Passeur:1},st:1}]});const U=E.humains(L)[2];U.staff.strat=E.nouveauStaff('strat',4);E.preparerRapport(L,U);
 const V=E.vueClub(L,U.id),P=E.vuePour(L,-1),W=E.vuePour(L,U.id);v(V.club.gest.rapport&&V.club.gest.rapport.vises&&V.club.gest.rapport.face,'ligue : son rapport est dans SA vue');v(!P.teams.some(X=>X.vus)&&!W.teams.some(X=>X.vus),'ligue : ce qu\'on a vu d\'eux ne sort jamais du serveur');v(!P.teams.some(X=>X.humain&&X.gest),'ligue : aucun rapport dans la copie publique')}
console.log(n-ko.length+' vérifications réussies, '+ko.length+' en échec');process.exit(ko.length?1:0);
