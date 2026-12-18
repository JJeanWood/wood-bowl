/* 18/12 (MAJ inter saison 1-2, étape 2) : la répétition dans la gazette, PAR LECTEUR et par saison.
   node labo10/mesure_gazette.js [dossier] [graines=3]
   1. Ligue de 8 clubs (6 amis au pilote automatique + 2 ordinateur), une saison complète : chaque ami lit SA gazette (et l'édition commune).
   2. Solo : une saison (10 journées).
   Une « phrase » = une phrase de la gazette (coupée aux . ! ? …), noms (joueurs, clubs) et nombres remplacés par #, plus de 25 caractères.
   Répétée = déjà lue par le même lecteur dans la saison. Résultat par rubrique (clé de premier niveau de la gazette). */
const fs=require('fs');const dir=process.argv[2]||'.',NG=+process.argv[3]||3;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},humains,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,courant,choisirTitulaires};')();
const IGN2=new Set(['tag','avenir','prec','sig','de','lieu','nom','tete','race','poste','couleur','cd','ce','dom','ext','nomDom','nomExt']); /* rappels (« précédemment »), signatures, noms d'auteurs : pas des phrases */
const IGN=new Set(['mini','classement','saison','jour','solde','pop','victoire','analyseK','score','histo','comptes','infirmerie','prochain','notes','po','poFin','final','coupe','pourquoi']); /* chiffres et tableaux, pas des phrases */
function noms(S){const L=[];S.teams.forEach(T=>{[T.nom,T.court].forEach(n=>n&&L.push(n));T.joueurs.forEach(p=>{if(p.nom){L.push(p.nom);p.nom.split(' ').forEach(x=>x.length>3&&L.push(x))}if(typeof p.surnom==="string")L.push(p.surnom)})});
  (S.morts||[]).forEach(m=>m.nom&&L.push(m.nom));return[...new Set(L.filter(x=>typeof x==="string"&&x.length>1))].sort((a,b)=>b.length-a.length)}
const echap=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* données chiffrées (en-têtes de score, bilans de confrontation, chiffres, primes) : identiques par nature, comptées à part */
const DONNEES=[/^# 0 – 0 #\.?$/,/^0e confrontation/,/^Forme moyenne au coup d'envoi : 0 chez vous/,/buts cette saison pour # \(#\), meilleur/,/^matchs sans victoire pour/,/^#\.?$/,/^(# )?(empoche|savoure)[^]*\+0 po/,/monte d'un cran : /,/^\+0 po/];
function normer(t,re){return t.replace(re,'#').replace(/\d+([,.]\d+)?/g,'0').replace(/\s+/g,' ').trim()}
/* 18/12 (2c) : le titre d'un feuilleton est un en-tête qui revient à chaque épisode (comme le nom d'une rubrique) : ignoré dans la gazette de l'ami ET dans l'édition commune */
function phrases(o,rub,out,vus,rec){if(o==null)return;if(typeof o==='string'){o.replace(/<[^>]+>/g,' ').split(/(?<=[.!?…])\s+/).forEach(s=>{s=s.trim();if(s.length>=25)out.push([rub,s])});return}
  if(typeof o!=='object'||vus.has(o))return;vus.add(o);if(Array.isArray(o)){o.forEach(x=>phrases(x,rub,out,vus,rec));return}
  Object.keys(o).forEach(k=>{if(rub===null&&IGN.has(k))return;if(IGN2.has(k)||((rub==='recits'||rec)&&k==='titre'))return;phrases(o[k],rub===null?k:rub,out,vus,rec||k==='recits')})}
/* la « pourquoi » est mesurée à part (c'est une explication, pas un article) */
const TOPS={};function lecteur(){return{vus:new Set(),tot:{},rep:{}}}
function lire(L,gaz,re,rubFixe){const out=[];phrases(gaz,rubFixe||null,out,new Set());const ed=new Set();out.forEach(([r,s])=>{const n=normer(s,re);if(ed.has(n))return;ed.add(n);if(DONNEES.some(x=>x.test(n))){L.don=(L.don||0)+1;return} /* une même phrase deux fois dans la même édition (résumé + fiche du match) : comptée une fois */L.tot[r]=(L.tot[r]||0)+1;if(L.vus.has(r+'|'+n)){L.rep[r]=(L.rep[r]||0)+1;TOPS[r+' | '+n]=(TOPS[r+' | '+n]||0)+1}else L.vus.add(r+'|'+n)})}
function cumul(A,L){A.don=(A.don||0)+(L.don||0);Object.keys(L.tot).forEach(r=>{A.tot[r]=(A.tot[r]||0)+L.tot[r];A.rep[r]=(A.rep[r]||0)+(L.rep[r]||0)})}
function rapport(A,titre){const R=Object.keys(A.tot).sort((a,b)=>A.tot[b]-A.tot[a]);let T=0,P=0;const out=['','=== '+titre+' ==='];
  R.forEach(r=>{T+=A.tot[r];P+=A.rep[r]||0;out.push('  '+r.padEnd(14)+String(A.tot[r]).padStart(6)+' phrases, '+(100*(A.rep[r]||0)/A.tot[r]).toFixed(1).padStart(5)+' % déjà lues')});
  out.push('  (données chiffrées identiques par nature, non comptées : '+(A.don||0)+')');out.push('  TOTAL         '+String(T).padStart(6)+' phrases, '+(100*P/(T||1)).toFixed(1).padStart(5)+' % déjà lues dans la saison (par lecteur)');return{txt:out.join('\n'),pc:100*P/(T||1)}}
const Lg={tot:{},rep:{}},Lc={tot:{},rep:{}},So={tot:{},rep:{}};
for(let g=1;g<=NG;g++){
  /* 1. ligue */
  E.setR(E.graine(900+g));const S=E.nouvelleLigue({nom:'G',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'Club '+'ABCDEF'[i],peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
  if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
  const H=E.humains(S),lec={},com=lecteur();H.forEach(T=>lec[T.id]=lecteur());const re=new RegExp(noms(S).map(echap).join('|'),'g');let k=0;
  while(!S.fini&&S.phase==='saison'&&k++<40){const r=E.jouerJournee(S);const re2=new RegExp(noms(S).map(echap).join('|'),'g');if(r&&r.par)H.forEach(T=>r.par[T.id]&&lire(lec[T.id],r.par[T.id],re2));if(r&&r.commune)lire(com,r.commune,re2,'commune')}
  H.forEach(T=>cumul(Lg,lec[T.id]));cumul(Lc,com);
  /* 2. solo */
  E.setR(E.graine(300+g));const S2=E.nouvellePartie('Gaz',['humain','orque','nain'][g%3]);E.courant(S2);const L2=lecteur();k=0;
  while(!S2.fini&&k++<20){if(S2.evt)S2.evt=null;E.choisirTitulaires(S2.teams[0]);const r=E.jouerJournee(S2);const re2=new RegExp(noms(S2).map(echap).join('|'),'g');if(r)lire(L2,r,re2)}
  cumul(So,L2)}
const a=rapport(Lg,'LIGUE de 8 clubs, '+NG+' saison(s) : la gazette de chaque ami'),b=rapport(Lc,'LIGUE : l\'édition commune'),c=rapport(So,'SOLO, '+NG+' saison(s)');
console.log(a.txt+'\n'+b.txt+'\n'+c.txt);
console.log('\nRÉSUMÉ : ligue (par ami) '+a.pc.toFixed(1)+' % · édition commune '+b.pc.toFixed(1)+' % · solo '+c.pc.toFixed(1)+' %');
if(process.env.TOP)console.log('\nLES PLUS RÉPÉTÉES :\n'+Object.entries(TOPS).sort((a,b)=>b[1]-a[1]).slice(0,+process.env.TOP||60).map(([k,v])=>String(v).padStart(4)+'  '+k.slice(0,190)).join('\n'));
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify(TOPS));
/* option : DUMP=fichier.json écrit toutes les phrases répétées ; TOP=1 affiche les phrases les plus répétées (ligue, par ami) */
