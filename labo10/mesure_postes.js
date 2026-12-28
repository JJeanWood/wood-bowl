/* 28/12 : à note égale (80 au poste, humains sans talent), que vaut chaque répartition des postes contre l'équipe classique 1 passeur, 2 coureurs, 3 cogneurs ?
   node labo10/mesure_postes.js [N] ; PATCH='...' */
const fs=require('fs'),dir=require('path').join(__dirname,'..'),N=+process.argv[2]||600;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();ev('EXPL_OFF=true');if(process.env.PATCH)ev(process.env.PATCH);const log=console.log;console.log=()=>{};
const S0=(x=>x.etat||x)(JSON.parse(fs.readFileSync('/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json','utf8')));ev('courant')(S0);ev('R=graine(3)');
const FORM=process.env.VRAI?null:1;/* profil d'un joueur du jeu : sa note forte 80+, les autres plus basses */
const PROF={Passeur:{f:58,v:66,t:88},Coureur:{f:58,v:88,t:66},Cogneur:{f:88,v:60,t:52},Pilier:{f:88,v:40,t:40}};
const np=ev('notePoste');const joueur=(po,id)=>{const m=JSON.parse(JSON.stringify(S0.teams[0].joueurs.find(p=>!p.leg)));Object.assign(m,{id,nom:'J'+id,race:'humain',poste:po,leg:0,pv:null,trait:'aucun',don:null,sp:0,espece:null,age:26,blesse:0,suspendu:0,forme:95,titulaire:true,rancunes:[],sexe:'m'},PROF[po]);delete m.reserve;
  for(let k=0;k<60&&np(m)!==80;k++){const d=np(m)<80?1:-1;m.f+=d;m.v+=d;m.t+=d}m.cap={f:m.f,v:m.v,t:m.t,sp:0};return m};
const equipe=(T,c)=>{let i=T.id*100+5000;T.joueurs=[];[['Passeur',c[0]],['Coureur',c[1]],['Cogneur',c[2]]].forEach(([po,n])=>{for(let k=0;k<n;k++)T.joueurs.push(joueur(po,i++))});T.auto={};T.strat=null;T.staff={};T.brassard=null;T.pts=0};
const plan=process.env.PLAN||'equilibre',base=()=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:plan,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const R=[];for(const c of [[1,2,3],[1,3,2],[1,1,4],[2,2,2],[2,1,3],[2,3,1],[3,2,1],[3,1,2],[1,4,1],[4,1,1],[0,3,3]]){let p=0,bp=0,bc=0,out=0;const S=JSON.parse(JSON.stringify(S0));ev('courant')(S);equipe(S.teams[0],c);equipe(S.teams[1],[1,2,3]);const js=JSON.stringify(S);
  for(let i=0;i<N;i++){const Z=JSON.parse(js);ev('courant')(Z);ev('R=graine('+(i+1)+')');const d=i%2,r=d?ev('simMatch')(Z,Z.teams[0],Z.teams[1],[base(),base()]).score:ev('simMatch')(Z,Z.teams[1],Z.teams[0],[base(),base()]).score.slice().reverse();p+=r[0]>r[1]?1:r[0]===r[1]?.5:0;bp+=r[0];bc+=r[1]}
  R.push([c,100*p/N]);log(c[0]+' passeur(s), '+c[1]+' coureur(s), '+c[2]+' cogneur(s) : '+(100*p/N).toFixed(1)+'   buts '+(bp/N).toFixed(2)+' - '+(bc/N).toFixed(2))}
