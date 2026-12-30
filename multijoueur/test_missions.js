// 27/12 (Juju) : une seule mission par joueur (viser, assassiner, marquer, protéger), partout ; un seul assassinat par match et par équipe ; garde du corps 1 sur 2.
const fs=require('fs');const RC=__dirname+'/../';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(RC+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,courant,simMatch,graine,setR:f=>{R=f},onzeDe,choisirTitulaires,marqueurDe,donnerMission,uneMission,migrer,PEUPLES_K,DONS_K,SPE,nouvelleLigue,demarrerSaison:typeof demarrerSaison!=="undefined"?demarrerSaison:null,appliquerOrdres,G,jouerJournee,prochainMatch};')();
let n=0,ko=[];const v=(c,q)=>{n++;if(!c){ko.push(q);console.log('  ÉCHEC :',q)}};
E.setR(E.graine(5));const S=E.nouvellePartie('Essai','nain');E.courant(S);S.teams.forEach(E.choisirTitulaires);
const A=S.teams[0],B=S.teams[1],M=E.onzeDe(A).tit,L=E.onzeDe(B).tit,cog=M.filter(p=>p.poste==='Cogneur');
// donnerMission
{const c={ordres:{},marque:null,marqueur:null};v(E.donnerMission(c,cog[0].id,'cible',L[0].id)===null,'première mission : rien de remplacé');
 let av=E.donnerMission(c,cog[0].id,'marque',L[1].id);v(av&&av.k==='cible'&&av.id===L[0].id&&!c.ordres[cog[0].id]&&c.marque===L[1].id&&c.marqueur===cog[0].id,'marquer remplace viser');
 av=E.donnerMission(c,cog[0].id,'garde',M[1].id);v(av&&av.k==='marque'&&c.marque===null&&c.marqueur===null&&c.ordres[cog[0].id].k==='garde','protéger remplace marquer');
 av=E.donnerMission(c,cog[0].id,'cible',L[0].id);v(av&&av.k==='garde','viser remplace protéger');v(Object.keys(c.ordres).length===1,'une seule mission en tout')}
// anciens réglages avec les deux
{const c={ordres:{[cog[0].id]:{k:'cible',id:L[0].id}},marque:L[1].id,marqueur:cog[0].id};E.uneMission(c);const m=E.marqueurDe(M,c.marqueur,c.ordres);v(c.ordres[cog[0].id]&&m&&m.id!==cog[0].id,'anciens réglages : l\'ordre reste, un autre marque');
 const tous={};M.forEach(p=>tous[p.id]={k:'cible',id:L[0].id});v(E.marqueurDe(M,null,tous)===null,'tout le monde a une mission : pas de marqueur');
 v(E.marqueurDe(M,cog[0].id,{}).id===cog[0].id,'le marqueur choisi, libre, est gardé');v(E.marqueurDe(M,999999,{})===null,'marqueur absent du terrain : le marquage tombe')}
// en match : jamais le même joueur aux deux
{let ok=true,nb=0;for(let s=0;s<150;s++){const X=JSON.parse(JSON.stringify(S));E.courant(X);E.setR(E.graine(s));const o={consigne:'normal',plan:1,tactique:'equilibre'};const c0=E.onzeDe(X.teams[0]).tit.filter(p=>p.poste==='Cogneur')[0];
  const r=E.simMatch(X,X.teams[0],X.teams[1],[Object.assign({},o,{ordres:{[c0.id]:{k:'cible',id:L[0].id}},marque:L[1].id,marqueur:c0.id}),Object.assign({},o,{ordresAuto:true,marqueAuto:true})]);
  (r.marques||[]).forEach(m=>{nb++;if(m.c===0&&m.par===c0.id)ok=false})}v(ok,'en match, celui qui vise ne marque pas');v(nb>0,'des marquages ont bien lieu ('+nb+')')}
// un seul assassinat par match et par équipe, visé ou non, quel que soit le nombre d'elfes noirs (et la légende)
{let max=0,tot=0,arr=0,gar=0;for(let s=0;s<600;s++){const X=JSON.parse(JSON.stringify(S));E.courant(X);E.setR(E.graine(s*7+1));const N=E.onzeDe(X.teams[0]).tit;N.forEach((p,i)=>{p.race='elfenoir';p.sp=95;p.pv=i===0?'ombre':null});
  const T1=E.onzeDe(X.teams[1]).tit,g=(T1[0].poste='Cogneur',T1[0]),cible=T1.find(p=>p!==g);
  const vise=s%2,o={consigne:'normal',plan:1,tactique:s%3?'equilibre':'ombres'};const O={};if(vise)N.forEach(p=>O[p.id]={k:'cible',id:cible.id});
  let c=0;const r=E.simMatch(X,X.teams[0],X.teams[1],[Object.assign({},o,{ordres:O}),{consigne:'normal',plan:1,tactique:'equilibre',ordres:{[g.id]:{k:'garde',id:cible.id}}}]);
  c=r.ev.filter(e=>e.asn).length;max=Math.max(max,c);tot+=c}
 v(E.PEUPLES_K.asnMax===1&&E.PEUPLES_K.gardeAsn===.5&&E.DONS_K.intim===.9&&E.SPE.esquive===200,'réglages du 27/12');v(max<=1,'au plus un assassinat par match ('+max+')');v(tot>50,'il y a bien des assassinats ('+tot+')')}
// sauvegarde ancienne
{const X=JSON.parse(JSON.stringify(S));X.choix.ordres={[cog[0].id]:{k:'cible',id:L[0].id}};X.choix.marque=L[1].id;X.choix.marqueur=cog[0].id;E.migrer(X);v(X.choix.marqueur===null&&X.choix.ordres[cog[0].id]&&X.choix.marque===L[1].id,'une ancienne sauvegarde est mise en ordre')}
// ordres de ligue
const LIGUE=process.env.LIGUE||'/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json';
if(!fs.existsSync(LIGUE))console.log('  (fichier de la vraie ligue absent : une vérification sautée)');else{const d=JSON.parse(fs.readFileSync(LIGUE,'utf8')),X=d.etat||d;E.courant(X);const T=X.teams[2],p=T.joueurs[0],q=X.teams[3].joueurs[0];X.phase='saison';X.jour=1;X.po=null;X.fini=false;
 const adv=(()=>{try{return E.prochainMatch(X,T).adv}catch(e){return X.teams[3]}})();const z=adv.joueurs[0];E.appliquerOrdres(X,T,{ordres:{[p.id]:{k:'cible',id:z.id}},marque:z.id,marqueur:p.id});const c=E.G(X,T).choix;
 v(c.ordres[p.id]&&c.marqueur===null&&c.marque===z.id,'ordres de ligue avec les deux : viser gagne, le marquage va à un autre')}
console.log(n-ko.length+' vérifications réussies, '+ko.length+' en échec');process.exit(ko.length?1:0);
