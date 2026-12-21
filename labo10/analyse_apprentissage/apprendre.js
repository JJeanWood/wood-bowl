/* Partie 2 : des coachs qui apprennent la roue par l'expérience, avec les VRAIS matchs du moteur (tirés au sort dans la table de gen.js).
   node apprendre.js /tmp/table.json [répétitions=1500]
   Chaque coach ne voit que SES matchs (sauf la variante « lit toute la gazette de la ligue »).
   Les adversaires (7 amis) ont des habitudes : 2 ou 3 plans favoris. Les plans de chacun sont visibles après le match. */
const fs=require('fs');const T=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/table.json','utf8'));const REP=+process.argv[3]||1500;
const E=require('/home/claude/wood-bowl/labo10/analyse/lib.js')('/tmp/wbana');const fb=E.ev('forceBat');
const PL=T.PLANS,K=PL.length;
// --- observations par paire ordonnée (moi, lui) : points et « ce que raconte la gazette » (combinaison des tirs, occasions, attaques, buts, fatigue, blessures, cartons)
const OBS=PL.map(()=>PL.map(()=>[]));
T.rows.forEach(r=>{const[x,y,pi,sw,bA,bB,tA,tB,oA,oB,aA,aB,pA,fA,fB,blA,blB,cA,cB]=r;
  const mk=(bm,bl,tm,tl,om,ol,am,al,fm,fl,blm,bll,cm,cl)=>[bm>bl?1:bm===bl?.5:0,bm-bl,tm-tl,om-ol,am/Math.max(1,am+al),fl-fm,bll-blm,cl-cm];
  OBS[x][y].push(mk(bA,bB,tA,tB,oA,oB,aA,aB,fA,fB,blA,blB,cA,cB));if(x!==y)OBS[y][x].push(mk(bB,bA,tB,tA,oB,oA,aB,aA,fB,fA,blB,blA,cB,cA))});
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const Vm=PL.map((_,i)=>PL.map((_,j)=>mean(OBS[i][j].map(o=>o[0]))));
// lecture de la gazette : un indice fixe « qui a dominé ? » = discriminant linéaire (contre plein / neutre) sur les signaux du match,
// étalonné sur l'échelle des points avec les moyennes des deux groupes (le coach ne connaît pas le style propre de chaque paire : pas de fuite)
function indice(idx){const grp=(f)=>{const L=[];PL.forEach((_,i)=>PL.forEach((_,j)=>{if(f(i,j))OBS[i][j].forEach(o=>L.push(o))}));return L};
  const C=grp((i,j)=>fb(PL[i],PL[j])===1),N=grp((i,j)=>i!==j&&!fb(PL[i],PL[j])&&!fb(PL[j],PL[i]));
  const mu=L=>idx.map(k=>mean(L.map(o=>o[k]))),d=mu(C).map((x,a)=>x-mu(N)[a]);const k=idx.length;
  const M=idx.map(()=>idx.map(()=>0));let n=0;PL.forEach((_,i)=>PL.forEach((_,j)=>{const L=OBS[i][j],m=idx.map(q=>mean(L.map(o=>o[q])));L.forEach(o=>{n++;idx.forEach((q,a)=>idx.forEach((r,b)=>{M[a][b]+=(o[q]-m[a])*(o[r]-m[b])}))})}));
  M.forEach(r=>r.forEach((_,b)=>r[b]/=n));const A=M.map((r,i)=>r.concat([d[i]]));
  for(let i=0;i<k;i++){let q=i;for(let r=i+1;r<k;r++)if(Math.abs(A[r][i])>Math.abs(A[q][i]))q=r;[A[i],A[q]]=[A[q],A[i]];for(let r=0;r<k;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<=k;c++)A[r][c]-=f*A[i][c]}}
  const w=A.map((r,i)=>r[k]/r[i]);const I=o=>idx.reduce((s,q,a)=>s+w[a]*o[q],0);
  const iC=mean(C.map(I)),iN=mean(N.map(I)),pC=mean(C.map(o=>o[0])),pN=mean(N.map(o=>o[0]));const c=(pC-pN)/(iC-iN);
  let ss=0,nn=0;PL.forEach((_,i)=>PL.forEach((_,j)=>{const L=OBS[i][j].map(I),m=mean(L);L.forEach(v=>{ss+=(v-m)**2;nn++})}));
  // centré sur ½ pour une paire neutre « moyenne »
  return{f:o=>.5+(I(o)-iN)*c+(pN-.5)*0,tau:Math.sqrt(ss/nn)*Math.abs(c),w}}
const SPTS={f:o=>o[0],tau:Math.sqrt(mean(PL.flatMap((_,i)=>PL.map((_,j)=>{const L=OBS[i][j].map(o=>o[0]),m=mean(L);return mean(L.map(v=>(v-m)**2))}))))};
const SGAZ=indice([0,1,2,3,4,5,6,7]);  // tout ce que la gazette peut raconter, résultat compris
const SINT=indice([2,3,4,5,6,7]);      // seulement les signaux intermédiaires (sans le score)
// --- hasard maison
let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
const pick=w=>{let s=w.reduce((a,b)=>a+b,0),r=rnd()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1};
// --- vérité (ce que le moteur fait vraiment) pour compter les relations bien apprises : paire non ordonnée i<j
const PAIRS=[];for(let i=0;i<K;i++)for(let j=i+1;j<K;j++)PAIRS.push([i,j]);
const vrai=(i,j)=>Vm[i][j]>=.57?1:Vm[i][j]<=.43?-1:Math.abs(Vm[i][j]-.5)<=.04?0:null; // null = zone grise, pas comptée
const GRILLE=[.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75];
const PRIOR=GRILLE.map(v=>Math.exp(-((v-.5)**2)/(2*.12*.12)));
// valeur d'une paire ordonnée à partir d'une paire non ordonnée
const pid=(i,j)=>i<j?PAIRS.findIndex(p=>p[0]===i&&p[1]===j):PAIRS.findIndex(p=>p[0]===j&&p[1]===i);
const PID=PL.map((_,i)=>PL.map((_,j)=>i===j?-1:pid(i,j)));
function coach(prof,o){o=o||{};
  // prof : hasard | roue | oracle | humainRes | humainGaz | carnet
  // carnet : pour chaque paire, une grille de valeurs possibles (vraisemblance), et un a priori centré sur la force générale des deux plans (ce que le coach a vu de chacun)
  const st={logL:PAIRS.map(()=>GRILLE.map(()=>0)),mem:PAIRS.map(()=>[]),gen:PL.map(()=>({s:0,n:0})),genH:PL.map(()=>[])};
  const conn=PAIRS.map(()=>0),vu=PAIRS.map(()=>0); // savoir donné d'avance : +1/-1 (vu du plus petit indice)
  if(o.cerclePublic)[[0,1],[1,2],[2,3],[3,4],[4,0]].forEach(([a,b])=>{conn[PID[a][b]]=a<b?1:-1});
  if(o.roueEntiere)PAIRS.forEach(([a,b],p)=>{const f=fb(PL[a],PL[b])-fb(PL[b],PL[a]);if(f)conn[p]=f>0?1:-1});
  const norm=a=>{const s=a.reduce((x,y)=>x+y,0);return a.map(x=>x/s)};
  const genV=x=>{const g=st.gen[x];return g.s/(g.n+6)}; // force générale apprise d'un plan (écart à ½, rétrécie)
  const post=p=>{const[a,b]=PAIRS[p],c=.5+(o.sansGeneral?0:genV(a)-genV(b));const mx=Math.max(...st.logL[p]);
    return norm(GRILLE.map((v,k)=>Math.exp(-((v-c)**2)/(2*.1*.1)+st.logL[p][k]-mx)*(conn[p]?((conn[p]>0?v>=.55:v<=.45)?1:.08):1)))};
  const valBayes=(m,l)=>{if(m===l)return .5;const p=PID[m][l],q=post(p),v=q.reduce((s,x,k)=>s+x*GRILLE[k],0);const sd=o.ucb?Math.sqrt(q.reduce((s,x,k)=>s+x*(GRILLE[k]-v)**2,0)):0;return (m<l?v:1-v)+(o.ucb||0)*sd};
  const valHum=(m,l)=>{if(m===l)return .5;const p=PID[m][l],M=st.mem[p];
    if(!M.length){const g=x=>{const H=st.genH[x];return H.length?mean(H)-.5:0};const c=conn[p]?(.5+.15*conn[p]):.5+g(Math.min(m,l))-g(Math.max(m,l));return m<l?c:1-c}
    const v=mean(M);return m<l?v:1-v};
  const ajoute=(p,y,tau)=>{st.logL[p]=st.logL[p].map((x,k)=>x-((y-GRILLE[k])**2)/(2*tau*tau))};
  const ajouteCl=(p,fn)=>{st.logL[p]=st.logL[p].map((x,k)=>x+Math.log(Math.max(1e-3,fn(GRILLE[k]))))};
  return{
    choisir(dist){if(prof==='hasard')return Math.floor(rnd()*K);
      if((prof.startsWith('humain')||prof==='carnet')&&rnd()<(o.eps!=null?o.eps:.1))return Math.floor(rnd()*K);
      // stratège qui conseille AVANT le match (« contre eux, j'essaierais… ») : juste avec la probabilité o.conseil, sinon un plan au hasard ; suivi quand le carnet n'a rien de sûr
      if(o.conseil){const ex=m=>dist.reduce((s,w,l)=>s+w*valBayes(m,l),0);let bv=-9;for(let m=0;m<K;m++)bv=Math.max(bv,ex(m));
        if(bv<.56){if(rnd()<o.conseil){let b=-1,v=-9;for(let m=0;m<K;m++){const x=dist.reduce((s,w,l)=>s+w*Vm[m][l],0);if(x>v){v=x;b=m}}return b}return Math.floor(rnd()*K)}}
      const sc=m=>dist.reduce((s,w,l)=>s+w*(prof==='oracle'?Vm[m][l]:prof==='roue'?.5+.15*(fb(PL[m],PL[l])-fb(PL[l],PL[m])):prof.startsWith('humain')?valHum(m,l):valBayes(m,l)),0);
      let best=-1,bv=-9;for(let m=0;m<K;m++){const v=sc(m)+rnd()*1e-6;if(v>bv){bv=v;best=m}}return best},
    observer(m,l,ob,extra){
      const S=prof==='humainRes'||o.signal==='res'?SPTS:o.signal==='int'?SINT:SGAZ;const y=S.f(ob);
      st.gen[m].s+=y-.5;st.gen[m].n++;st.gen[l].s+=.5-y;st.gen[l].n++;st.genH[m].push(y);if(st.genH[m].length>5)st.genH[m].shift();
      if(m===l)return;const p=PID[m][l],sgn=m<l?1:-1,yy=sgn>0?y:1-y;vu[p]++;
      if(prof==='humainRes'||prof==='humainGaz'){st.mem[p].push(yy);if(st.mem[p].length>(o.memoire||3))st.mem[p].shift();return}
      ajoute(p,yy,S.tau);
      if(extra&&extra.indice!=null){const qS=extra.qS;ajouteCl(p,v=>{const c=v>=.55?1:v<=.45?-1:0;return c===extra.indice?qS:(1-qS)/2})}
      if(extra&&extra.phrase!=null){const pp=extra.pp,qq=extra.qq;ajouteCl(p,v=>{const pf=v>=.6?pp:v>=.55?(pp+qq)/2:qq,pd=v<=.4?pp:v<=.45?(pp+qq)/2:qq;return extra.phrase===1?pf:extra.phrase===-1?pd:1-pf-pd})}},
    croyances(){return PAIRS.map(([a,b],p)=>{
      if(prof.startsWith('humain')){if(conn[p])return conn[p];const M=st.mem[p];if(M.length<2)return 0;const v=mean(M);return v>=.65?1:v<=.35?-1:0}
      if(prof==='carnet'){if(!vu[p]&&!conn[p])return 0;const q=post(p);const pf=q.reduce((s,x,k)=>s+(GRILLE[k]>=.55?x:0),0),pd=q.reduce((s,x,k)=>s+(GRILLE[k]<=.45?x:0),0);return pf>.8?1:pd>.8?-1:0}
      if(prof==='roue'){const f=fb(PL[a],PL[b])-fb(PL[b],PL[a]);return f>0?1:f<0?-1:0}
      if(prof==='oracle')return vrai(a,b)||0;return 0})}}}
// --- une carrière de coach : S saisons de 14 matchs contre 7 adversaires à habitudes
const JAL=[5,10,14,28,42];
function carriere(prof,o){o=o||{};const C=coach(prof,o);const nS=Math.ceil(Math.max(...JAL)/14);
  const adv=Array.from({length:7},()=>{const n=rnd()<.5?2:3,fav=[];while(fav.length<n){const x=Math.floor(rnd()*K);if(!fav.includes(x))fav.push(x)}const w=Array(K).fill(.1/K*1.0);fav.forEach((x,i)=>w[x]+=[.55,.3,.15][i]*(n===2&&i===1?1.5:1));return{w,vus:Array(K).fill(.5)}});
  const pts=[],cumul=[];let tot=0,n=0;
  for(let s=0;s<nS;s++){const ordre=[0,1,2,3,4,5,6,0,1,2,3,4,5,6];
    for(const a of ordre){const A=adv[a];
      // les plans des adversaires sont publics après chaque journée : on estime leurs habitudes à partir de ce qu'on a vu (ils jouent une fois par journée)
      const dist=A.vus.map(x=>x/A.vus.reduce((u,v)=>u+v,0));
      const m=C.choisir(dist),l=pick(A.w);
      const ob=OBS[m][l][Math.floor(rnd()*OBS[m][l].length)];
      let extra=null;
      if(o.stratege){const lo=Math.min(m,l),hi=Math.max(m,l);const v=vrai(lo,hi);const c=v==null?(Vm[lo][hi]>.5?1:-1):v;const ok=rnd()<o.stratege;extra={qS:o.stratege,indice:ok?c:[-1,0,1].filter(x=>x!==c)[Math.floor(rnd()*2)]}}
      if(o.phrase){const lo=Math.min(m,l),hi=Math.max(m,l);const f=fb(PL[lo],PL[hi]),g=fb(PL[hi],PL[lo]);// la phrase ne sort que si le moteur a vraiment donné le contre
        const r=rnd();const ph=f?(r<o.phrase.p?1:r<o.phrase.p+o.phrase.q?-1:0):g?(r<o.phrase.p?-1:r<o.phrase.p+o.phrase.q?1:0):(r<o.phrase.q?1:r<2*o.phrase.q?-1:0);extra=Object.assign(extra||{},{phrase:ph,pp:o.phrase.p,qq:o.phrase.q})}
      C.observer(m,l,ob,extra);
      // la variante « lit toute la gazette » : 3 autres matchs de la journée, entre adversaires (on suppose qu'il les lit aussi bien que les siens)
      if(o.ligue){for(let k=0;k<3;k++){const x=adv[Math.floor(rnd()*7)],y=adv[Math.floor(rnd()*7)];const mx=pick(x.w),my=pick(y.w);let ex=null;if(o.phrase&&mx!==my){const lo=Math.min(mx,my),hi=Math.max(mx,my),f=fb(PL[lo],PL[hi]),g=fb(PL[hi],PL[lo]),r=rnd();ex={phrase:f?(r<o.phrase.p?1:0):g?(r<o.phrase.p?-1:0):(r<o.phrase.q?1:r<2*o.phrase.q?-1:0),pp:o.phrase.p,qq:o.phrase.q}}C.observer(mx,my,OBS[mx][my][Math.floor(rnd()*OBS[mx][my].length)],ex)}}
      adv.forEach(B=>{B.vus[pick(B.w)]+=1});
      const g=Vm[m][l];tot+=g;n++;pts.push(g);if(JAL.includes(n))cumul.push({n,moy:tot/n,croy:C.croyances()})}}
  return{pts,cumul,avgAdv:adv}}
function evaluer(prof,o){const acc=JAL.map(()=>({moy:0,ok:0,sup:0,cnt:0,okD:0}));const tranche=JAL.map(()=>0);
  for(let r=0;r<REP;r++){const c=carriere(prof,o);c.cumul.forEach((x,k)=>{acc[k].moy+=x.moy;
    let ok=0,sup=0,nvr=0;x.croy.forEach((b,p)=>{const[a,bb]=PAIRS[p],v=vrai(a,bb);if(v==null)return;if(v!==0){nvr++;if(b===v)ok++}if(b!==0&&b!==v)sup++});acc[k].ok+=ok/nvr;acc[k].sup+=sup;acc[k].cnt++});
    JAL.forEach((j,k)=>{const a=k?JAL[k-1]:0;tranche[k]+=mean(c.pts.slice(a,j))})}
  return acc.map((a,k)=>({n:JAL[k],moy:a.moy/a.cnt,tranche:tranche[k]/REP,ok:a.ok/a.cnt,sup:a.sup/a.cnt}))}
const PROFILS=[
 ['f. au hasard','hasard'],
 ['a. résultat seul, de mémoire (3 derniers)','humainRes'],
 ['b. lit la gazette (tirs, occasions…), de mémoire','humainGaz'],
 ['c0. carnet, résultat seul','carnet',{signal:'res'}],
 ['c. carnet + gazette','carnet'],
 ['c+. carnet + gazette de TOUTE la ligue','carnet',{ligue:true}],
 ['d. carnet + stratège moyen (juste 60 %)','carnet',{stratege:.6}],
 ['d+. carnet + bon stratège (juste 80 %)','carnet',{stratege:.8}],
 ['c + cercle public','carnet',{cerclePublic:true}],
 ['a + cercle public','humainRes',{cerclePublic:true}],
 ['phrase-indice 30 % (faux 5 %)','carnet',{phrase:{p:.3,q:.05}}],
 ['phrase-indice 50 % (faux 5 %)','carnet',{phrase:{p:.5,q:.05}}],
 ['phrase-indice 70 % (faux 5 %)','carnet',{phrase:{p:.7,q:.05}}],
 ['phrase 50 % + bon stratège','carnet',{phrase:{p:.5,q:.05},stratege:.8}],
 ['phrase parfaite (100 %, jamais fausse) : plafond','carnet',{phrase:{p:.999,q:.0005}}],
 ['phrase 70 % + gazette de toute la ligue','carnet',{phrase:{p:.7,q:.05},ligue:true}],
 ['c sans « force générale des plans »','carnet',{sansGeneral:true}],
 ['phrase parfaite + coach curieux (essaie 1 fois sur 4)','carnet',{phrase:{p:.999,q:.0005},eps:.25}],
 ['coach méthodique (essaie ce qu\'il ne connaît pas contre leur favori) + gazette','carnet',{ucb:1,eps:0}],
 ['coach méthodique + phrase 50 %','carnet',{ucb:1,eps:0,phrase:{p:.5,q:.05}}],
 ['coach méthodique + phrase parfaite','carnet',{ucb:1,eps:0,phrase:{p:.999,q:.0005}}],
 ['coach méthodique + phrase 50 % + cercle public','carnet',{ucb:1,eps:0,phrase:{p:.5,q:.05},cerclePublic:true}],
 ['c + stratège qui CONSEILLE avant le match (juste 50 %)','carnet',{conseil:.5}],
 ['c + stratège qui CONSEILLE avant le match (juste 75 %)','carnet',{conseil:.75}],
 ['phrase 50 % + conseil 75 %','carnet',{phrase:{p:.5,q:.05},conseil:.75}],
 ['phrase 50 % + cercle public + conseil 75 %','carnet',{phrase:{p:.5,q:.05},conseil:.75,cerclePublic:true}],
 ['e. connaît la roue du jeu','roue'],
 ['e+. connaît le vrai tableau du moteur','oracle'],
];
const res={};const t0=Date.now();
PROFILS.forEach(([nm,pf,o])=>{seed=777;res[nm]=evaluer(pf,o)});
const f1=x=>(x*100).toFixed(1).replace('.',',');
const base=res['f. au hasard'];
let out=[];
out.push('Bruit par match, sur l\'échelle des points : résultat '+SPTS.tau.toFixed(2)+' ; gazette (score + signaux) '+SGAZ.tau.toFixed(2)+' ; signaux sans le score '+SINT.tau.toFixed(2));
out.push('\nPoints par match (V=1, N=½), en % — moyenne depuis le début de la carrière, et écart avec le coach au hasard :');
out.push('| Coach | après 5 | après 10 | après 14 (1 saison) | après 28 | après 42 (3 saisons) | relations bien apprises (fin S1 / S3) | superstitions (fin S1 / S3) |');out.push('|---|---|---|---|---|---|---|---|');
PROFILS.forEach(([nm])=>{const r=res[nm];out.push('| '+nm+' | '+r.map((x,k)=>f1(x.moy)+' ('+(x.moy>=base[k].moy?'+':'')+f1(x.moy-base[k].moy)+')').join(' | ')+' | '+Math.round(100*r[2].ok)+' % / '+Math.round(100*r[4].ok)+' % | '+r[2].sup.toFixed(1).replace('.',',')+' / '+r[4].sup.toFixed(1).replace('.',',')+' |')});
out.push('\nPoints par match DANS chaque tranche (montre le progrès) : 1-5 | 6-10 | 11-14 | 15-28 (saison 2) | 29-42 (saison 3)');
PROFILS.forEach(([nm])=>{const r=res[nm];out.push(nm+' : '+r.map(x=>f1(x.tranche)).join(' | '))});
const vr=PAIRS.map(([a,b])=>vrai(a,b));out.push('\nVérité du moteur (paires de plans, clubs de la vraie ligue) : '+vr.filter(v=>v===1||v===-1).length+' relations nettes (≥ 57 %), '+vr.filter(v=>v===0).length+' paires neutres, '+vr.filter(v=>v==null).length+' en zone grise ; répétitions '+REP+', '+Math.round((Date.now()-t0)/1000)+' s');
out.push('Indice « gazette » (poids) : '+SGAZ.w.map(x=>x.toFixed(3)).join(' '));console.log(out.join('\n'));fs.writeFileSync('/tmp/apprendre.json',JSON.stringify(res));
