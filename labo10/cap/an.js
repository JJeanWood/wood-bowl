/* Analyse des simulations longues : node an.js dossier [--court]
   Sortie : tableau saison par saison + compétitivité + carrières + économie. Écrit aussi dossier/resume.json */
const fs=require('fs');const dir=process.argv[2];const court=process.argv.includes('--court');
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'))}catch(e){return null}}).filter(Boolean);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const NS=Math.min(...R.map(r=>r.photos.filter(P=>P.quand==='fin').length));
const err=R.reduce((s,r)=>s+r.ev.erreurs.length,0);
console.log('ligues',R.length,'saisons',NS,'erreurs',err);R.forEach(r=>r.ev.erreurs.slice(0,2).forEach(e=>console.log('  ',r.seed,e.slice(0,300))));
const res={lignes:[]};
const cles=[['S0',P=>P.saison===1&&P.quand==='debut']];for(let s=1;s<=NS;s++)cles.push(['S'+s,P=>P.saison===s&&P.quand==='fin']);
console.log('moment | moy eff | moy tit | tit meilleur club | % or | % myth | myth/club ami | ≥95 | meilleur (max) | âge | eff/club | IA tit | ref');
for(const [k,fn] of cles){const Ps=R.map(r=>r.photos.find(fn)).filter(Boolean);if(Ps.length<R.length)continue;
  const all=[],tit=[],maxs=[],ages=[],iat=[],best=[];let c80=0,c90=0,c95=0;
  Ps.forEach(P=>{let mx=0;const tc=[];P.clubs.forEach(C=>{const J=C.joueurs.filter(j=>!j.leg);if(!C.h){J.filter(j=>j.tit).forEach(j=>iat.push(j.n));return}
    const t=J.filter(j=>j.tit).map(j=>j.n);if(t.length)tc.push(moy(t));
    J.forEach(j=>{all.push(j.n);ages.push(j.age);if(j.tit)tit.push(j.n);mx=Math.max(mx,j.n);if(j.n>=80&&j.n<90)c80++;if(j.n>=90)c90++;if(j.n>95)c95++})});
    maxs.push(mx);best.push(Math.max(...tc))});
  const L={k,moy:moy(all),tit:moy(tit),best:moy(best),or:100*c80/all.length,my:100*c90/all.length,myc:c90/Ps.length/6,c95:c95/Ps.length,maxm:moy(maxs),maxx:Math.max(...maxs),age:moy(ages),n:all.length/Ps.length/6,ia:moy(iat),
    ref:moy(Ps.map(P=>P.ref||0))};res.lignes.push(L);
  if(!court||['S0','S1','S2','S3','S5','S8','S10','S12','S15','S20'].includes(k))
  console.log(k.padEnd(4),'|',f1(L.moy),'|',f1(L.tit),'|',f1(L.best),'|',f1(L.or),'|',f1(L.my),'|',f1(L.myc),'|',f1(L.c95),'|',f1(L.maxm)+' ('+L.maxx+')','|',f1(L.age),'|',f1(L.n),'|',f1(L.ia),'|',f1(L.ref))}
/* compétitivité */
const win=(a,b)=>{const out={diffP:[],dom6:0,maxT:[]};R.forEach(r=>{const p=r.ev.premiers.slice(a-1,b);if(p.length<b-a+1)return;const c={};p.forEach(x=>c[x]=(c[x]||0)+1);out.diffP.push(new Set(p).size);const m=Math.max(...Object.values(c));out.maxT.push(m);if(m>=6)out.dom6++});return out};
const W1=win(1,10),W2=win(11,20);
console.log('\nS1-10 : premiers différents',f1(moy(W1.diffP)),'| max titres d\'un club',f1(moy(W1.maxT)),'| ligues avec un club premier ≥6 fois :',W1.dom6+'/'+W1.diffP.length);
if(W2.diffP.length)console.log('S11-20 : premiers différents',f1(moy(W2.diffP)),'| max titres',f1(moy(W2.maxT)),'| dominations ≥6 :',W2.dom6+'/'+W2.diffP.length);
{const ch=R.map(r=>new Set(r.ev.champions.slice(0,10).filter(x=>x!=null)).size);console.log('champions Semaine du Gourdin différents S1-10 :',f1(moy(ch)));
 if(NS>=20){const ch2=R.map(r=>new Set(r.ev.champions.slice(10,20).filter(x=>x!=null)).size);console.log('champions Semaine du Gourdin différents S11-20 :',f1(moy(ch2)))}}
res.comp={W1:{d:moy(W1.diffP),m:moy(W1.maxT),dom:W1.dom6,n:W1.diffP.length},W2:{d:moy(W2.diffP),m:moy(W2.maxT),dom:W2.dom6,n:W2.diffP.length}};
{let remont=0,n=0,gap=[];R.forEach(r=>{for(let s=1;s<NS;s++){const a=r.photos.find(P=>P.saison===s&&P.quand==='fin'),b=r.photos.find(P=>P.saison===s+1&&P.quand==='fin');if(!a||!b)continue;
  a.cl.slice(4).forEach(id=>{if(!a.clubs[id].h)return;n++;if(b.cl.indexOf(id)<4)remont++})}
  for(let s=1;s<=NS;s++){const P=r.photos.find(P=>P.saison===s&&P.quand==='fin');const am=P.clubs.filter(C=>C.h).map(C=>moy(C.joueurs.filter(j=>j.tit&&!j.leg).map(j=>j.n)));gap.push([s,Math.max(...am)-Math.min(...am)])}});
 console.log('remontées (2e moitié → 1re moitié la saison suivante) :',f1(100*remont/n)+' %');res.remont=100*remont/n;
 const g=s0=>f1(moy(gap.filter(x=>x[0]>=s0&&x[0]<s0+5).map(x=>x[1])));console.log('écart de note des titulaires meilleur/pire ami : S1-5',g(1),'S6-10',g(6),'S11-15',g(11),'S16-20',g(16))}
/* économie */
{const L=[];for(const s of [1,3,5,10,15,20]){if(s>NS)continue;const o=[];R.forEach(r=>{const P=r.photos.find(P=>P.saison===s&&P.quand==='fin');P.clubs.filter(C=>C.h).forEach(C=>o.push(C.or))});o.sort((a,b)=>a-b);L.push('S'+s+' '+Math.round(moy(o))+' (max '+o[o.length-1]+')')}console.log('caisse des amis, fin de saison, moyenne :',L.join(' · '));}
/* carrières : on suit chaque joueur normal par id */
{const traj={};R.forEach((r,ri)=>r.photos.filter(P=>P.quand==='fin').forEach(P=>P.clubs.forEach(C=>C.joueurs.forEach(j=>{if(j.leg)return;const id=ri+':'+j.id;(traj[id]=traj[id]||[]).push({s:P.saison,age:j.age,n:j.n,h:C.h})}))));
  const dAge={};let pic=[],last=[],u24=[],u24b=[],u24c=[];
  Object.values(traj).forEach(T=>{for(let i=1;i<T.length;i++)if(T[i].s===T[i-1].s+1){const a=T[i].age;(dAge[a]=dAge[a]||[]).push(T[i].n-T[i-1].n)}
    const complet=T[0].s>1&&T[T.length-1].s<NS; /* arrivé après S1 et parti avant la fin */
    if(complet){let b=T[0];T.forEach(x=>{if(x.n>b.n)b=x});pic.push(b.age);last.push(T[T.length-1].age)}
    const i24=T.findIndex(x=>x.age===24);if(i24>=0&&T[i24].s+12<=NS&&T[i24].h){const n24=T[i24].n;let k=0,k2=0;for(let i=i24+1;i<T.length;i++){k++;if(T[i].n>=n24)k2++}u24.push(k);u24b.push(k2);u24c.push(T.slice(i24+1).filter(x=>x.n>=n24-5).length)}});
  console.log('variation moyenne de la note par âge (saison passée à cet âge) :');console.log('  '+Object.keys(dAge).map(Number).sort((a,b)=>a-b).filter(a=>a>=18&&a<=36&&dAge[a].length>30).map(a=>a+':'+f1(moy(dAge[a]))).join('  '));
  const hist=L=>{const c={};L.forEach(x=>c[x]=(c[x]||0)+1);return Object.keys(c).sort((a,b)=>a-b).map(a=>a+':'+Math.round(100*c[a]/L.length)+'%').join(' ')};
  console.log('âge du pic (carrières complètes) : moyenne',f1(moy(pic)),' | âge au départ de la ligue : moyenne',f1(moy(last)));console.log('  départs par âge :',hist(last.filter(a=>a>=26)));
  console.log('joueur d\'un ami à 24 ans : saisons encore jouées',f1(moy(u24)),' | dont au moins à sa note de 24 ans',f1(moy(u24b)),' | à 5 points près',f1(moy(u24c)),' (n='+u24.length+')');
  res.car={pic:moy(pic),fin:moy(last),u24:moy(u24),u24b:moy(u24b),u24c:moy(u24c),dAge:Object.fromEntries(Object.entries(dAge).map(([a,L])=>[a,moy(L)]))}}
fs.writeFileSync(dir+'/resume.json',JSON.stringify(res));
