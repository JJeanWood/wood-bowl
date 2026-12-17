// Vitesse de progression (17/12). node labo10/mesure_progression.js [dossier] [parties=4]
// Solo : 3 saisons, club humain en entraînement conseillé. Ligue : 6 amis au pilote automatique, 2 saisons.
// Mesure : gains d'entraînement par séance (distribution), gain de note au poste par saison (joueurs du club humain présents du début à la fin
// de la saison), cadre au début / à la fin, part de mythril et d'or en fin de saison.
const fs=require('fs');const dir=process.argv[2]||'.',NP=+process.argv[3]||4;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},notePoste,humains,estH,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,appliquerOrdres,CADRES,typeof:0};')();
const cadre=n=>{let k=0;E.CADRES.forEach((c,i)=>{if(n>=c.min)k=i});return k};
const NOMS=E.CADRES.map(c=>c.nom);
function stats(){return{seances:0,dist:{},saison:{}}}
function noter(st,s,T,debut){const r=st.saison[s]||(st.saison[s]={d:{},f:{}});T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.leg).forEach(p=>{(debut?r.d:r.f)[p.id]={n:E.notePoste(p),c:cadre(E.notePoste(p)),dep:p._dep}})}
function seances(st,T){T.joueurs.forEach(p=>{if(p.gain&&p.gain.n>0&&!p.temp){st.seances++;const n=Math.min(8,p.gain.n);st.dist[n]=(st.dist[n]||0)+1}})}
function solo(st,g){E.setR(E.graine(g));const S=E.nouvellePartie('Prog',['humain','orque','nain','elfe'][g%4]);const T=S.teams[0];T.joueurs.forEach(p=>p._dep=1);
  for(let s=1;s<=3;s++){noter(st,s,T,true);let k=0;while(!S.fini&&k++<40){E.jouerJournee(S);seances(st,T)}noter(st,s,T,false);if(s<3){E.passerIntersaison(S);try{E.nouvelleSaison(S)}catch(e){}}}}
function bilan(st,titre){const out=[titre];const tot=Object.values(st.dist).reduce((a,b)=>a+b,0)||1;
  out.push('gains par séance (≥1) : '+Object.keys(st.dist).sort((a,b)=>a-b).map(k=>'+'+k+(k==8?'+':'')+' '+(100*st.dist[k]/tot).toFixed(0)+' %').join(' · ')+' (séances '+st.seances+')');
  Object.keys(st.saison).forEach(s=>{const r=st.saison[s];const ids=Object.keys(r.d).filter(id=>r.f[id]);const dn=ids.map(id=>r.f[id].n-r.d[id].n),dc=ids.map(id=>r.f[id].c-r.d[id].c);
    const dep=ids.filter(id=>r.d[id].dep);const dnd=dep.map(id=>r.f[id].n-r.d[id].n),dcd=dep.map(id=>r.f[id].c-r.d[id].c);
    const m=L=>L.length?(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1):'-';const fin=Object.values(r.f),fm=k=>(100*fin.filter(x=>x.c>=k).length/(fin.length||1)).toFixed(0);
    const deb=Object.values(r.d).map(x=>x.c),dm=(deb.reduce((a,b)=>a+b,0)/(deb.length||1)),fmn=(fin.reduce((a,x)=>a+x.c,0)/(fin.length||1));
    out.push('saison '+s+' : note au poste +'+m(dn)+' (joueurs de départ +'+m(dnd)+'), cadres gagnés +'+m(dc)+' (départ +'+m(dcd)+', 2 cadres ou plus : '+(100*dc.filter(x=>x>=2).length/(dc.length||1)).toFixed(0)+' %), cadre moyen '+NOMS[Math.round(dm)]+' ('+dm.toFixed(2)+') → '+NOMS[Math.round(fmn)]+' ('+fmn.toFixed(2)+'), fin : or+ '+fm(4)+' %, mythril '+fm(5)+' %')});
  return out.join('\n')}
const A=stats();for(let g=1;g<=NP;g++)solo(A,g);console.log(bilan(A,'— SOLO ('+NP+' parties, club humain, 3 saisons)'));
/* ligue : 6 amis, pilote automatique, draft simple */
const B=stats();
for(let g=1;g<=Math.max(1,NP/2);g++){E.setR(E.graine(500+g));const S=E.nouvelleLigue({nom:'P',clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
  if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
  E.humains(S).forEach(T=>T.joueurs.forEach(p=>p._dep=1));
  for(let s=1;s<=2;s++){E.humains(S).forEach(T=>noter(B,s,T,true));let k=0;while(!S.fini&&k++<60){if(S.phase!=='saison')break;E.jouerJournee(S);E.humains(S).forEach(T=>seances(B,T))}E.humains(S).forEach(T=>noter(B,s,T,false));
    if(s<2){try{E.passerIntersaison(S);E.nouvelleSaison(S)}catch(e){console.log('intersaison ligue :',e.message);break}}}}
console.log(bilan(B,'— LIGUE (6 amis au pilote automatique)'));
