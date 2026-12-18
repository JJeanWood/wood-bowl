/* Analyse « apprendre la roue par l'expérience » (18/12).
   Fabrique une grande table de matchs simulés avec le vrai moteur, entre clubs de force proche de la vraie ligue « HEIN?! ».
   node gen.js <dossier moteur (copie avec le petit mouchard de possession)> <N par côté et par paire de clubs> <sortie.json>
   Le moteur utilisé est une COPIE (/tmp/wbana) où une seule ligne est ajoutée : elle note la possession de chaque phase, sans tirer de hasard. */
const fs=require('fs');
const dir=process.argv[2]||'/tmp/wbana',N=+process.argv[3]||20,OUT=process.argv[4]||'/tmp/table.json';
const E=require('/home/claude/wood-bowl/labo10/analyse/lib.js')(dir);const ev=E.ev;
ev('SCHEMA_IDS').forEach(k=>{ev('SCHEMAS')[k].test=()=>true});
const LIGUE='/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json';
const S0=E.lireLigue(LIGUE);try{ev('migrer')(S0)}catch(e){console.error('migrer:',e.message)}
ev('courant')(S0);S0.teams.forEach(t=>ev('choisirTitulaires')(t));
const puis=ev('puissance');
const pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);
const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:Math.round(pw(t)),n:t.joueurs.length}));
console.error(P.map(x=>x.nom+' '+x.pw).join(' | '));
// paires de clubs proches (écart de puissance le plus faible), 6 paires, chaque club au plus 2 fois
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((x,y)=>x[2]-y[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
console.error('paires',PAIRES.map(c=>P[c[0]].nom+'-'+P[c[1]].nom+' ('+Math.round(c[2]*100)+' %)').join(' ; '));
const JS=JSON.stringify(S0);
const PLANS=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const rows=[];let seed=1;const t0=Date.now();
for(let x=0;x<PLANS.length;x++)for(let y=x;y<PLANS.length;y++)for(let pi=0;pi<PAIRES.length;pi++)for(let k=0;k<N;k++)for(const sw of[0,1]){
  const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));
  const TA=S.teams[PAIRES[pi][sw]],TB=S.teams[PAIRES[pi][1-sw]];
  const f0=[TA,TB].map(T=>{const m={};T.joueurs.forEach(p=>m[p.id]=p.forme);return m});
  const r=ev('simMatch')(S,TA,TB,[base(PLANS[x]),base(PLANS[y])]);
  const fat=[TA,TB].map((T,i)=>{const L=r.joueurs[i];if(!L.length)return 0;return L.reduce((s,q)=>{const p=T.joueurs.find(z=>z.id===q.id);return s+(f0[i][q.id]-(p?p.forme:0))},0)/L.length});
  const st=r.st;
  rows.push([x,y,pi,sw,r.score[0],r.score[1],st[0].tirs,st[1].tirs,st[0].occ,st[1].occ,st[0].att||0,st[1].att||0,+(st[0].pA/st[0].nph).toFixed(4),+fat[0].toFixed(2),+fat[1].toFixed(2),st[0].blSubies,st[1].blSubies,st[0].jaunes+st[0].expuls,st[1].jaunes+st[1].expuls,r.duel[0],r.duel[1]]);
}
fs.writeFileSync(OUT,JSON.stringify({PLANS,PAIRES:PAIRES.map(c=>[P[c[0]].nom,P[c[1]].nom,c[2]]),cols:['x','y','paire','sw','bA','bB','tirsA','tirsB','occA','occB','attA','attB','possA','fatA','fatB','blA','blB','cartA','cartB','duelA','duelB'],rows}));
console.error('matchs',rows.length,'en',Math.round((Date.now()-t0)/1000),'s');
