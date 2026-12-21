/* Partie 1 : taille des effets par type de lien, et rapport signal/bruit par match.
   node effets.js /tmp/table.json [dossier moteur] */
const fs=require('fs');const T=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/table.json','utf8'));
const E=require('/home/claude/wood-bowl/labo10/analyse/lib.js')(process.argv[3]||'/tmp/wbana');const fb=E.ev('forceBat');
const PL=T.PLANS;
// chaque match vu des deux côtés : signaux « moi − lui »
const SIG=['points','buts','tirs','occasions','attaques (part)','possession vraie','fatigue infligée','blessures infligées','cartons (lui−moi)'];
function vues(r){const[x,y,pi,sw,bA,bB,tA,tB,oA,oB,aA,aB,pA,fA,fB,blA,blB,cA,cB]=r;
  const v=(m,l,bm,bl,tm,tl,om,ol,am,al,pm,fm,fl,blm,bll,cm,cl)=>({m,l,s:[bm>bl?1:bm===bl?.5:0,bm-bl,tm-tl,om-ol,am/Math.max(1,am+al),pm,fl-fm,bll-blm,cl-cm]});
  return[v(x,y,bA,bB,tA,tB,oA,oB,aA,aB,pA,fA,fB,blA,blB,cA,cB),v(y,x,bB,bA,tB,tA,oB,oA,aB,aA,1-pA,fB,fA,blB,blA,cB,cA)]}
const V=[];T.rows.forEach(r=>{if(r[0]===r[1]){V.push(vues(r)[0]);return}vues(r).forEach(v=>V.push(v))});
const typ=v=>{const a=fb(PL[v.m],PL[v.l]),b=fb(PL[v.l],PL[v.m]);return a===1?'plein+':b===1?'plein-':a===.5?'joker+':b===.5?'joker-':'neutre'};
const G={};V.forEach(v=>{const t=typ(v);(G[t]=G[t]||[]).push(v)});
const moy=(L,k)=>L.reduce((s,v)=>s+v.s[k],0)/L.length;
// bruit : écart type à l'intérieur d'une même paire de plans (on retire la moyenne de chaque paire ordonnée)
const parPaire={};V.forEach(v=>{const k=v.m+'|'+v.l;(parPaire[k]=parPaire[k]||[]).push(v)});
const sd=SIG.map((_,k)=>{let ss=0,n=0;Object.values(parPaire).forEach(L=>{const m=moy(L,k);L.forEach(v=>{ss+=(v.s[k]-m)**2;n++})});return Math.sqrt(ss/n)});
const out=[];const f=(x,d)=>x.toFixed(d==null?2:d).replace('.',',');
out.push('Matchs : '+T.rows.length+' ('+Object.entries(G).map(([k,L])=>k+' '+L.length+' vues').join(', ')+')');
out.push('\n| Signal (moi − lui) | neutre | contre plein | contre joker | écart plein | bruit par match (écart type) | signal/bruit plein | signal/bruit joker | matchs pour y voir clair (plein) |');
out.push('|---|---|---|---|---|---|---|---|---|');
const res={};
SIG.forEach((nm,k)=>{const n0=moy(G.neutre,k),p=moy(G['plein+'],k),j=moy(G['joker+'],k);const dp=p-n0,dj=j-n0;const zp=dp/sd[k],zj=dj/sd[k];res[nm]={n0,p,j,sd:sd[k],zp,zj};
  out.push('| '+nm+' | '+f(n0)+' | '+f(p)+' | '+f(j)+' | '+(dp>=0?'+':'')+f(dp)+' | '+f(sd[k])+' | '+f(zp)+' | '+f(zj)+' | '+(Math.abs(zp)>.02?Math.ceil(4/zp/zp):'∞')+' |')});
// combinaison optimale (discriminant linéaire) des signaux visibles, sans les points
function comb(idx,A,B){const k=idx.length;const mu=L=>idx.map(i=>moy(L,i));const ma=mu(A),mb=mu(B),d=ma.map((x,i)=>x-mb[i]);
  // covariance intra-paire, poolée
  const C=idx.map(()=>idx.map(()=>0));let n=0;Object.values(parPaire).forEach(L=>{const m=idx.map(i=>moy(L,i));L.forEach(v=>{n++;idx.forEach((i,a)=>idx.forEach((j,b)=>{C[a][b]+=(v.s[i]-m[a])*(v.s[j]-m[b])}))})});
  C.forEach(r=>r.forEach((_,b)=>r[b]/=n));
  // résolution C w = d (Gauss)
  const M=C.map((r,i)=>r.concat([d[i]]));for(let i=0;i<k;i++){let p=i;for(let r=i+1;r<k;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];for(let r=0;r<k;r++)if(r!==i){const q=M[r][i]/M[i][i];for(let c=i;c<=k;c++)M[r][c]-=q*M[i][c]}}
  const w=M.map((r,i)=>r[k]/r[i]);const z=Math.sqrt(w.reduce((s,x,i)=>s+x*d[i],0));return{w,z}}
const combos=[['résultat seul',[0]],['buts',[1]],['tirs + occasions',[2,3]],['tirs + occasions + attaques',[2,3,4]],['tout ce que la gazette peut raconter (tirs, occasions, attaques, fatigue, blessures, cartons)',[2,3,4,6,7,8]],['tout + score',[0,1,2,3,4,6,7,8]],['possession vraie (cachée, chiffre du moteur)',[5]]];
out.push('\n| Ce que le coach regarde | signal/bruit par match (contre plein) | matchs pour y voir clair | (contre joker) | matchs |');out.push('|---|---|---|---|---|');
const cz={};combos.forEach(([nm,idx])=>{const a=comb(idx,G['plein+'],G.neutre),b=comb(idx,G['joker+'],G.neutre);cz[nm]={zp:a.z,zj:b.z,w:a.w};out.push('| '+nm+' | '+f(a.z)+' | '+Math.ceil(4/a.z/a.z)+' | '+f(b.z)+' | '+Math.ceil(4/b.z/b.z)+' |')});
// tableau par lien : points de qui contre
out.push('\nPoints (V=1, N=½) du plan qui contre, lien par lien (moyenne, % ) :');
const L1=[];PL.forEach(x=>PL.forEach(y=>{const a=fb(x,y);if(!a)return;const L=parPaire[PL.indexOf(x)+'|'+PL.indexOf(y)];L1.push(x+'>'+y+(a<1?' (joker)':'')+' '+Math.round(100*moy(L,0)))}));out.push(L1.join(' · '));
const N1=[];PL.forEach((x,i)=>PL.forEach((y,j)=>{if(j<=i||fb(x,y)||fb(y,x))return;const L=parPaire[i+'|'+j];N1.push(x+'/'+y+' '+Math.round(100*moy(L,0)))}));out.push('Paires neutres (points du premier) : '+N1.join(' · '));
console.log(out.join('\n'));
// matrice des points pour la suite
const Vm=PL.map((_,i)=>PL.map((_,j)=>{const L=parPaire[i+'|'+j];return L?moy(L,0):.5}));
fs.writeFileSync('/tmp/effets.json',JSON.stringify({res,cz,Vm,sd}));
