globalThis.__MK=JSON.parse(process.env.MK||'{}');
const L={};const E=require('./lib.js')(process.env.WB)(L);const K=+process.argv[2]||8;
function etat(seed,jours){E.setR(E.graine(seed));const S=E.nouvellePartie('Test',['orque','elfe','nain','gobelin','humain','elfenoir'][seed%6]);E.courant(S);
 for(let j=0;j<jours;j++){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
 S.teams.forEach(t=>{t.joueurs.forEach(p=>{p.forme=85});E.choisirTitulaires(t)});return JSON.stringify(S)}
const base=(t,c)=>({consigne:c||'normal',pot:false,marque:null,plan:1,tactique:t||'equilibre',mt:null,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
function jouer(js,ia,ib,oa,ob,seed){const S=JSON.parse(js);E.courant(S);E.setR(E.graine(seed));const r=E.simMatch(S,S.teams[ia],S.teams[ib],[oa,ob]);
 let bl=[0,0],cj=[0,0],mo=[0,0];(r.ev||[]).forEach(e=>{if(['blesse','grave','mort'].includes(e.k)&&!e.ami){bl[e.c]++}if(e.k==='mort')mo[e.c]++;if(e.k==='jaune'||e.k.startsWith('rouge'))cj[e.c]+=e.k==='jaune'?1:2});return{sc:r.score,bl,cj,mo,rap:r.rapport}}
// e.c = camp de qui commet ? vérifier : dans sim5 bl[1-e.c] = subis... on garde la convention de sim5
const W=s=>s[0]>s[1]?1:s[0]==s[1]?.5:0;
const R={};const add=(ctx,c,w,blS,blI,cj)=>{const k=ctx+'|'+c;const r=R[k]=R[k]||{n:0,w:0,bs:0,bi:0,cj:0};r.n++;r.w+=w;r.bs+=blS;r.bi+=blI;r.cj+=cj};
const frag=T=>T.joueurs.filter(p=>p.titulaire&&!p.mort&&(p.race==='elfe'||p.race==='gobelin')).length;
for(const seed of [31,32,33,34,35,36,37,38,39,40]){const js=etat(seed,2);const S=JSON.parse(js);const n=S.teams.length;
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){if(a===b)continue;if((a+b+seed)%2)continue;
  const r0=jouer(js,a,b,base(),base(),seed*7+a);const q=Math.sqrt(r0.rap[0]/r0.rap[1]);
  const force=q>1.12?'fort':q<1/1.12?'faible':'egal';const nd=S.teams[b].joueurs.filter(p=>p.titulaire&&!p.mort&&(p.race==='nain'||p.race==='orque')).length;const fr=frag(S.teams[b])>=3?'frele':nd>=3?'dur':'mixte';
  for(const cb of ['prudent','normal','brutal'])for(const c of ['prudent','normal','brutal'])for(let k=0;k<K;k++){const x=jouer(js,a,b,base('equilibre',c),base('equilibre',cb),k*977+seed*13+a*7+b);
    const w=W(x.sc),bs=x.bl[1],bi=x.bl[0],cj=x.cj[0];
    add('tous',c,w,bs,bi,cj);add('adv '+cb,c,w,bs,bi,cj);if(cb!=='prudent')add(force,c,w,bs,bi,cj);if(cb==='normal'){add(fr,c,w,bs,bi,cj);add(force+'/n',c,w,bs,bi,cj)}}}}
const ks=Object.keys(R).map(k=>k.split('|')[0]).filter((v,i,a)=>a.indexOf(v)===i);
ks.forEach(ctx=>{console.log(ctx.padEnd(12),['prudent','normal','brutal'].map(c=>{const r=R[ctx+'|'+c];return c.slice(0,4)+' '+(r.w/r.n*100).toFixed(1)+'% bl '+(r.bs/r.n).toFixed(2)+'/'+(r.bi/r.n).toFixed(2)+' cj '+(r.cj/r.n).toFixed(2)}).join(' | '),' n',R[ctx+'|normal'].n)});
