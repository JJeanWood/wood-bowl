/* 21/12 : les spécialisations des plans (SPE_K), mesurées sur les VRAIS clubs de la ligue « HEIN?! » (méthode de mesure_plans.js : paires de clubs de force proche,
   domicile/extérieur équilibrés), maîtrise 85 partout. Pour une couleur : le plan (sans style, puis chacune des 9 combinaisons) contre un tirage uniforme des 8 plans
   (adversaire sans style). Mêmes graines pour toutes les lignes (comparaisons appariées).
   node labo10/mesure_specialisations.js [dossier] [N par paire et par plan adverse] [fichier de ligue] [couleurs séparées par des virgules]
   PATCH='SPE_N.rouleau.a=.96' : essai de réglage. ADAPTE=1 : en plus, l'apport du style choisi par speAuto (adapté à l'effectif) contre le pire et le meilleur. */
const fs=require('fs');const dir=process.argv[2]||require('path').join(__dirname,'..'),N=+process.argv[3]||10;
const LIGUE=process.argv[4]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const src=require('../multijoueur/lever_pauses.js')(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n'));
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a));
const log=console.log;console.log=()=>{};console.warn=()=>{};
const x=JSON.parse(fs.readFileSync(LIGUE,'utf8'));const S0=x.etat||x;try{ev('migrer')(S0)}catch(e){}
ev('courant')(S0);S0.teams.forEach(t=>ev('choisirTitulaires')(t));
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);
const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const PL=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
const xp=ev('pctVersXp')(+(process.env.MAIT||85));S0.teams.forEach(t=>{const st=t.strat||(t.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0});st.xp={};PL.forEach(k=>{st.xp[k]=xp});st.max={};delete st.spe});
const SCH=ev('SCHEMAS');ev('SCHEMA_IDS').forEach(k=>{SCH[k].test=()=>true}); /* Chaos et Lecture : condition supposée remplie */
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const JT=S0.teams.map(t=>JSON.stringify(t));
/* un match : le club i (style sp sur la couleur c) joue c contre le club j qui joue b ; dom : i reçoit */
function match(seed,i,j,c,sp,b,dom){const S=Object.assign({},S0);S.teams=S0.teams.slice();const A=JSON.parse(JT[i]),B=JSON.parse(JT[j]);S.teams[i]=A;S.teams[j]=B;
  if(sp)A.strat.spe={[c]:sp};E.setR(ev('graine')(seed));const r=dom?ev('simMatch')(S,A,B,[base(c),base(b)]):ev('simMatch')(S,B,A,[base(b),base(c)]);const s=dom?r.score:[r.score[1],r.score[0]];return s[0]>s[1]?1:s[0]===s[1]?.5:0}
const TOURS=ev('SPE_TOURS'),STY=ev('STYLE');
const coul=(process.argv[5]||PL.join(',')).split(',');const out=[];
if(process.env.ADAPTE){/* l'apport d'un style ADAPTÉ à l'effectif (speAuto) : pour chaque club, ses 3 styles du tour (seuls) contre un tirage uniforme ; choisi − moyenne des 3 */
  const tour=+(process.env.TOUR||1);let somme=0,nb=0,ecart=0;const L=[];
  for(const c of coul)for(let pi=0;pi<PAIRES.length;pi++)for(const sw of[0,1]){const i=PAIRES[pi][sw],j=PAIRES[pi][1-sw],opts=TOURS[c][tour-1];const v=opts.map(()=>0);let n=0,seed=1;
    for(let k=0;k<N;k++)for(const dom of[0,1])for(const b of PL){seed++;n++;opts.forEach((id,q)=>{v[q]+=match(seed,i,j,c,tour===1?[id]:[ev('speAuto')(S0.teams[i],c,1),id],b,dom)})}
    const pc=v.map(x=>x/n*100),auto=ev('speAuto')(S0.teams[i],c,tour),m=pc.reduce((a,b)=>a+b,0)/3,a=pc[opts.indexOf(auto)];somme+=a-m;nb++;ecart+=Math.max(...pc)-Math.min(...pc);L.push(S0.teams[i].court+' '+c+' → '+STY[auto].nom+' '+(a-m>=0?'+':'')+(a-m).toFixed(1))}
  console.log=log;console.log('Tour '+tour+' · apport moyen du style choisi d\'après l\'effectif (speAuto) par rapport à la moyenne des 3 : '+(somme/nb>=0?'+':'')+(somme/nb).toFixed(2)+' pt de victoire sur 100 ; écart moyen meilleur − pire style pour un même club : '+(ecart/nb).toFixed(1)+'\n'+L.join(' · '));process.exit(0)}
out.push('Paires : '+PAIRES.map(c=>P[c[0]].nom+'-'+P[c[1]].nom).join(' ; ')+' · '+N+' matchs par paire, par côté, par plan adverse et par terrain ('+(N*PAIRES.length*2*2*8)+' matchs par ligne) · maîtrise '+(process.env.MAIT||85));
for(const c of coul){const combos=[null];TOURS[c][0].forEach(a=>TOURS[c][1].forEach(b=>combos.push([a,b])));const pts=combos.map(()=>0);let n=0,seed=1;
  for(let pi=0;pi<PAIRES.length;pi++)for(let k=0;k<N;k++)for(const sw of[0,1])for(const dom of[0,1])for(const b of PL){const i=PAIRES[pi][sw],j=PAIRES[pi][1-sw];seed++;n++;combos.forEach((sp,q)=>{pts[q]+=match(seed,i,j,c,sp,b,dom)})}
  const pc=v=>Math.round(v/n*1000)/10;const L=combos.map((sp,q)=>({sp,v:pc(pts[q])}));
  const v9=L.slice(1).map(z=>z.v);out.push('\n'+c.toUpperCase()+' sans style : '+L[0].v+' · 9 combinaisons : '+Math.min(...v9)+' à '+Math.max(...v9));
  out.push(L.slice(1).map(z=>STY[z.sp[0]].nom+' + '+STY[z.sp[1]].nom+' '+z.v).join(' · '));
  /* par style (moyenne de ses 3 combinaisons) */
  const moyS=id=>{const Z=L.slice(1).filter(z=>z.sp.includes(id));return Math.round(Z.reduce((s,z)=>s+z.v,0)/Z.length*10)/10};
  out.push('  1er tour : '+TOURS[c][0].map(id=>STY[id].nom+' '+moyS(id)).join(' · ')+'   2e tour : '+TOURS[c][1].map(id=>STY[id].nom+' '+moyS(id)).join(' · '))}
console.log=log;console.log(out.join('\n'));
