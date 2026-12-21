/* 21/12 : répertoire contre zapping, sur la saison 2 de la vraie ligue « HEIN?! » (fichier du 18/12, migré : maîtrise de départ plafonnée à 60).
   node labo10/mesure_repertoire.js <graine> <club test> <politique> [on|off]
   politique : rep  = garde 3 plans (ses 3 plus maîtrisés, complétés par des couleurs différentes) et choisit parmi eux celui qui bat le mieux les 4 derniers plans adverses ;
               zap  = à chaque match, le plan qui contre le dernier plan de l'adversaire (sans regarder la maîtrise) ;
               fid  = toujours son plan le plus maîtrisé (les Guiboles et la Lecture du jeu) ;
               pil  = le pilote automatique (tient compte de la maîtrise).
   Les autres amis : pilote automatique ; l'ordinateur : comme dans le jeu. Sortie JSON : points par match du club test en S2 (saison régulière), classement final. */
const fs=require('fs'),path=require('path');const dir=process.env.DIR||path.join(__dirname,'..');
const SEED=+process.argv[2]||1,ID=+process.argv[3]||0,POLx=process.argv[4]||'pil',ON=process.argv[5]!=='off';
const LIGUE=process.env.FICHIER||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;console.log=()=>{};console.warn=()=>{};
const out=s=>process.stdout.write(s+'\n');
E.setR(ev('graine')(SEED*104729+7));
let S=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat;S=ev('migrer')(S)||S;ev('MAITRISE_K').on=ON;
/* off = l'ancien jeu : ni maîtrise, ni variantes verrouillées, ni exécutants, ni automatismes. EXE=off / AUTO=off : couper un seul système */
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(x=>ev(x)); /* essais de réglages */
try{if(!ON){ev('VARIANTES_K').on=false;ev('EXE_K').on=false;ev('AUTO_K').on=false}if(process.env.EXE==='off')ev('EXE_K').on=false;if(process.env.AUTO==='off')ev('AUTO_K').on=false}catch(e){}
ev("var __orig=planPilote;planPilote=function(S,T,adv,perm){const f=(globalThis.__POL||{})[T.id];return f?{t:f(S,T,adv),pourquoi:''}:__orig(S,T,adv,perm)}");
const fb=ev('forceBat'),mp=ev('maitPct'),cd=ev('contreDe'),vusDe=ev('plansVusDe'),rep=ev('repertoire'),coul=ev('couleurPlan'),perm=ev('tacPermise'),onze=ev('onzeDe');
const BASE=['sol','contre','pressing','aerien','mur'];let R3=null;
const permis=(T,k)=>{try{return perm(T,k,onze(T).tit.filter(p=>!p.temp),{dom:true,T})}catch(e){return!ev('TACTIQUES')[k].secret}};
const POL={
  zap:(S,T,adv)=>{const v=vusDe(S,adv,1);if(!v.length)return'equilibre';const L=BASE.filter(c=>fb(c,v[0])>=1);return L.length?L[Math.floor(ev('R')()*L.length)]:cd(v[0])},
  rep:(S,T,adv)=>{const L=R3.filter(k=>permis(T,k));if(!L.length)return'equilibre';const v=vusDe(S,adv,4);
    const sc=c=>v.reduce((s,x,i)=>s+(fb(c,x)-fb(x,c))*(1+.3*i),0)+.001*mp(T,c);return L.slice().sort((a,b)=>sc(b)-sc(a))[0]},
  fid:(S,T,adv)=>{const r=rep(T,3).find(r=>permis(T,r.k));return r?r.k:'equilibre'}};
const T0=S.teams[ID];
{const r=rep(T0,3).map(x=>x.k);const cs=new Set(r.map(k=>coul(k)||k));for(const b of BASE){if(r.length>=3)break;if(!cs.has(b)){r.push(b);cs.add(b)}}R3=r}
if(POLx!=='pil')globalThis.__POL={[ID]:POL[POLx]};
try{ev('nouvelleSaison')(S)}catch(e){}
let g=0;while(S.phase==='saison'&&!S.fini&&g++<60){try{ev('jouerJournee')(S,{})}catch(e){out(JSON.stringify({erreur:String(e&&e.stack||e).slice(0,300)}));process.exit(1)}if(S.jour>=S.calendrier.length)break}
const H=(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===ID||h.e===ID));let pts=0,plans={};H.forEach(h=>{const k=h.d===ID?0:1;pts+=h.sc[k]>h.sc[1-k]?3:h.sc[k]===h.sc[1-k]?1:0;const t=h.o[k].t;plans[t]=(plans[t]||0)+1});
const cl=ev('classement')(S).map(T=>T.id);
const ppmT=S.teams.map(T=>{const L=(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id));return L.length?L.reduce((a,h)=>{const k=h.d===T.id?0:1;return a+(h.sc[k]>h.sc[1-k]?3:h.sc[k]===h.sc[1-k]?1:0)},0)/L.length:0});
out(JSON.stringify({seed:SEED,id:ID,pol:POLx,on:ON,n:H.length,ppm:H.length?pts/H.length:0,rang:cl.indexOf(ID)+1,cl,ppmT,exe:process.env.EXE||'on',plans,R3,mait:rep(S.teams[ID],3)}));
