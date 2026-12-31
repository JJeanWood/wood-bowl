/* 31/12 : ce que rapporte chaque sponsor. FICHIER=<ligue.json> [REEL=1] node labo10/mesure_sponsors.js [brutal] ; sans REEL : fréquence des événements */
const fs=require('fs');const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(require('path').join(__dirname,'..',f),'utf8')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();const log=console.log;console.warn=()=>{};const J=fs.readFileSync(process.env.FICHIER,'utf8');
const U=process.env.REEL?{}:{vic:{victoire:1},def:{defaite:1},car:{carton:1},sor:{sorti:1},j20:{jeune:1,ageMax:20,jeuneMax:6},j21:{jeune:1,ageMax:21,jeuneMax:6},j22:{jeune:1,ageMax:22,jeuneMax:6}};
if(process.env.REEL)['nains','gourdin','brindezingue','jeunespousses'].forEach(k=>U[k]=1);else for(const k in U)ev('SPONSORS').push({id:'u_'+k,nom:k,fixe:0,...U[k]});
const M={};let cons=process.argv[2]||'';
for(const u in U)for(let i=0;i<14;i++){const S=JSON.parse(J).etat;ev('courant')(S);S.graine=i*77+1;ev('R=graine('+(i*77+5)+')');S.teams.slice(0,6).forEach(T=>{T.or=300;T.gest.entrMode='conseil';T.gest.sponsor=(process.env.REEL?'':'u_')+u});let g=0;
 while((S.jour||0)<14&&S.phase==='saison'&&g++<25){const r=ev('jouerJournee')(S,S.teams.map(()=>(cons?{consigne:cons}:{})));if(!r)break;
  S.teams.slice(0,6).forEach((T,k)=>{const c=r.par[T.id]&&r.par[T.id].comptes;if(!c||!c.length)return;const l=c.find(x=>/^Sponsor/.test(x[0]));if(!l)return;const a=(M[T.court]=M[T.court]||{});(a[u]=a[u]||[]).push(l[1])})}}
const m=a=>a.reduce((x,y)=>x+y,0)/a.length;const tot={};
for(const c in M){log(c.padEnd(22),Object.keys(U).map(u=>{(tot[u]=tot[u]||[]).push(...M[c][u]);return u+' '+m(M[c][u]).toFixed(2)}).join('  '),'n',Object.values(M[c])[0].length)}
log('TOUS',Object.keys(U).map(u=>u+' '+m(tot[u]).toFixed(2)).join('  '));
