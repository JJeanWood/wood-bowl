// Cadres, plafonds et vitesse de progression (18/12). node labo10/mesure_cadres.js [dossier] [parties=4] [fichier de ligue]
// 1. Solo : N parties × 4 saisons, club humain en entraînement « Conseillé ».
// 2. Ligue : N/2 ligues de 8 clubs (6 amis au pilote automatique + 2 de l'ordinateur) × 4 saisons.
// 3. La vraie ligue (si un fichier est donné) : bascule (migration des plafonds), puis 3 saisons.
// Les cadres sont comptés sur les DEUX échelles (ancienne 48/56/64/72/80, nouvelle 50/60/70/80/90) pour comparer à notes égales.
const fs=require('fs');const dir=process.argv[2]||'.',NP=+process.argv[3]||4,FICHIER=process.argv[4]||null;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},notePoste,humains,estH,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,conseilEntr,choisirTitulaires,courant,marge,'+
  'releverPlafonds:typeof releverPlafonds!=="undefined"?releverPlafonds:null,STATS,PROG_K:typeof PROG_K!=="undefined"?PROG_K:null,CAP_K:typeof CAP_K!=="undefined"?CAP_K:null};')();
/* réglages à l'essai : PK='{"base":1.7}' CK='{"tete":40}' node labo10/mesure_cadres.js */
if(process.env.PK&&E.PROG_K)Object.assign(E.PROG_K,JSON.parse(process.env.PK));if(process.env.CK&&E.CAP_K)Object.assign(E.CAP_K,JSON.parse(process.env.CK));
const ANC=[0,48,56,64,72,80],NEU=[0,50,60,70,80,90],NOMS=['Bois','Fer','Bronze','Argent','Or','Mythril'];
const cad=(n,T)=>{let k=0;T.forEach((m,i)=>{if(n>=m)k=i});return k};
const normal=p=>!p.mort&&!p.temp&&!p.pret&&!p.leg&&!p.divin&&!p.mythe&&!p.krom&&!p.mercenaire;
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>(x>=0?'+':'')+x.toFixed(1),pc=(a,b)=>(100*a/(b||1)).toFixed(1)+' %';
function compte(J,T){const c=[0,0,0,0,0,0];J.forEach(p=>c[cad(E.notePoste(p),T)]++);return c.map(x=>x/(J.length||1))}
function repart(J,T){return compte(J,T).map((x,i)=>NOMS[i]+' '+(100*x).toFixed(1)+' %').join(' · ')}
function entrainer(T){T.joueurs.forEach(p=>{if(!p.mort)p.entr=p.forme<55?'repos':E.conseilEntr(p)})}
function margePoste(p){const w={Cogneur:'f',Coureur:'v',Passeur:'t',Pilier:'f',Magicien:'t','Trois-quarts':'v'}[p.poste]||'f';return(p.cap[w]||0)-(p[w]||0)}
/* suivi : la cohorte des joueurs de départ (ceux du début, jeunes ou dans la force de l'âge : 27 ans ou moins) */
function suivi(){return{coh:[],dist:{},seances:0,lignes:[]}}
function seances(st,T){T.joueurs.forEach(p=>{if(p.gain&&p.gain.n>0&&!p.temp){st.seances++;const n=Math.min(8,p.gain.n);st.dist[n]=(st.dist[n]||0)+1}})}
function photo(st,s,joueurs,debut){
  if(s===1&&debut)joueurs.filter(normal).forEach(p=>{if((p.age||25)<=(+process.env.AGE||27))st.coh.push({n0:E.notePoste(p),age:p.age,p})});
  const J=joueurs.filter(normal),N=J.map(p=>E.notePoste(p));
  const coh=st.coh.filter(c=>joueurs.includes(c.p)&&normal(c.p));
  const g=coh.map(c=>E.notePoste(c.p)-c.n0);
  st.lignes.push({s,debut,n:J.length,moy:moy(N),max:Math.max(...N),p80:N.filter(x=>x>=80).length/(N.length||1),p90:N.filter(x=>x>=90).length/(N.length||1),p95:N.filter(x=>x>95).length,
    rNew:repart(J,NEU),cNew:compte(J,NEU),rOld:repart(J,ANC),coh:coh.length,cohGain:moy(g),cohMarge:moy(coh.map(c=>margePoste(c.p))),cohMargeMoy:moy(coh.map(c=>E.marge(c.p))),cohCad:moy(coh.map(c=>cad(E.notePoste(c.p),NEU)-cad(c.n0,NEU)))})}
function bilan(st,titre){const out=['','=== '+titre+' ==='];const tot=Object.values(st.dist).reduce((a,b)=>a+b,0)||1;
  out.push('gains par séance (≥1) : '+Object.keys(st.dist).sort((a,b)=>a-b).map(k=>'+'+k+(k==8?'+':'')+' '+(100*st.dist[k]/tot).toFixed(0)+' %').join(' · ')+' (séances '+st.seances+')');
  const parS={};st.lignes.forEach(l=>{(parS[l.s+(l.debut?'d':'f')]=parS[l.s+(l.debut?'d':'f')]||[]).push(l)});
  Object.keys(parS).forEach(k=>{const L=parS[k];const a=x=>moy(L.map(l=>l[x]));
    out.push((k.endsWith('d')?'début saison ':'fin saison ')+parseInt(k)+' : note moy '+a('moy').toFixed(1)+', max '+Math.max(...L.map(l=>l.max))+', ≥80 '+(100*a('p80')).toFixed(1)+' %, ≥90 '+(100*a('p90')).toFixed(1)+' %, >95 : '+L.reduce((s,l)=>s+l.p95,0)
      +' | cohorte de départ ('+Math.round(a('coh'))+' joueurs ≤27 ans) : '+f1(a('cohGain'))+' depuis le début, cadres '+f1(a('cohCad'))+', marge au poste '+a('cohMarge').toFixed(1)+' (moyenne '+a('cohMargeMoy').toFixed(1)+')');
    if(k.endsWith('f')||k==='1d')out.push('    nouvelle échelle (toutes parties) : '+NOMS.map((x,i)=>x+' '+(100*moy(L.map(l=>l.cNew[i]))).toFixed(1)+' %').join(' · '))});
  return out.join('\n')}
function cumulRep(lignes,s,debut){/* répartition cumulée sur toutes les parties, nouvelle échelle */return null}

/* 1. SOLO */
const A=suivi();
for(let g=1;g<=NP;g++){E.setR(E.graine(g));const S=E.nouvellePartie('Prog',['humain','orque','nain','elfe'][g%4]);E.courant(S);const T=S.teams[0];
  for(let s=1;s<=4;s++){photo(A,s,T.joueurs,true);let k=0;while(!S.fini&&k++<40){entrainer(T);E.choisirTitulaires(T);if(S.evt)S.evt=null;E.jouerJournee(S);seances(A,T)}photo(A,s,T.joueurs,false);
    if(s<4){E.passerIntersaison(S);try{E.nouvelleSaison(S)}catch(e){console.log('solo intersaison',e.message);break}}}}
console.log(bilan(A,'SOLO ('+NP+' parties, club humain, 4 saisons)'));

/* 2. LIGUE de 8 clubs */
const B=suivi();
for(let g=1;g<=Math.max(1,NP/2);g++){E.setR(E.graine(500+g));const S=E.nouvelleLigue({nom:'P',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
  if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
  const tous=()=>[].concat(...E.humains(S).map(T=>T.joueurs));
  for(let s=1;s<=4;s++){photo(B,s,tous(),true);let k=0;while(!S.fini&&k++<60){if(S.phase!=='saison')break;E.humains(S).forEach(entrainer);E.jouerJournee(S);E.humains(S).forEach(T=>seances(B,T))}photo(B,s,tous(),false);
    if(s<4){try{E.passerIntersaison(S);E.nouvelleSaison(S)}catch(e){console.log('intersaison ligue :',e.message);break}}}}
console.log(bilan(B,'LIGUE (8 clubs : 6 amis au pilote automatique + 2 ordinateur, 4 saisons)'));

/* 3. LA VRAIE LIGUE */
if(FICHIER){const x=JSON.parse(fs.readFileSync(FICHIER,'utf8'));const S=x.etat||x;E.courant(S);E.setR(E.graine(77));
  const H=E.humains(S),tous=()=>[].concat(...H.map(T=>T.joueurs));
  console.log('\n=== VRAIE LIGUE « '+(x.nom||'?')+' » (saison '+S.saison+', journée '+S.jour+') ===');
  /* le passage : combien de joueurs changent de cadre, club par club (mêmes notes, nouvelle échelle) */
  let totC=0,totJ=0;S.teams.forEach(T=>{const J=T.joueurs.filter(normal);const ch={};let n=0;J.forEach(p=>{const v=E.notePoste(p),a=cad(v,ANC),b=cad(v,NEU);if(a!==b){n++;const c=NOMS[a]+' → '+NOMS[b];ch[c]=(ch[c]||0)+1}});totC+=n;totJ+=J.length;
    const L=T.joueurs.filter(p=>!p.mort&&p.leg).length;
    console.log((T.humain?'ami ':'IA  ')+T.court.padEnd(28)+' '+n+' sur '+J.length+' changent de cadre'+(n?' ('+Object.entries(ch).map(([k,v])=>v+' '+k).join(', ')+')':'')+(L?' · légendes : '+L+' (cadre doré, inchangé)':''))});
  console.log('total : '+totC+' joueurs sur '+totJ+' changent de cadre');
  const J0=tous().filter(normal);console.log('avant bascule, ancienne échelle : '+repart(J0,ANC));console.log('avant bascule, nouvelle échelle : '+repart(J0,NEU));
  const m0=moy(J0.map(E.marge));
  if(E.releverPlafonds){const r=E.releverPlafonds(S);console.log('plafonds relevés : '+JSON.stringify(r))}
  console.log('marge moyenne (plafond − note, 3 notes) : '+m0.toFixed(1)+' → '+moy(J0.map(E.marge)).toFixed(1)+' ; marge au poste '+moy(J0.map(margePoste)).toFixed(1));
  const C=suivi();photo(C,1,tous(),true);
  let s0=S.saison;for(let s=1;s<=4;s++){let k=0;while(!S.fini&&k++<60){if(S.phase!=='saison')break;H.forEach(entrainer);E.jouerJournee(S);H.forEach(T=>seances(C,T))}
    const J=tous().filter(normal),N=J.map(p=>E.notePoste(p));
    console.log('fin saison '+S.saison+' : note moy '+moy(N).toFixed(1)+', max '+Math.max(...N)+' | '+repart(J,NEU)+' | cohorte '+f1(moy(C.coh.filter(c=>J.includes(c.p)).map(c=>E.notePoste(c.p)-c.n0)))+', marge au poste '+moy(C.coh.filter(c=>J.includes(c.p)).map(c=>margePoste(c.p))).toFixed(1));
    if(S.saison>=s0+3)break;try{E.passerIntersaison(S);E.nouvelleSaison(S)}catch(e){console.log('intersaison :',e.message);break}}
  const tot=Object.values(C.dist).reduce((a,b)=>a+b,0)||1;console.log('gains par séance : '+Object.keys(C.dist).map(k=>'+'+k+' '+(100*C.dist[k]/tot).toFixed(0)+' %').join(' · '))}
