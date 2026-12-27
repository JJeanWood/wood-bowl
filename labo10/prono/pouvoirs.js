/* 23/12 (pronostics) : ce que pèse le POUVOIR d'une légende au-delà de ce que la gazette en compte (attaque/défense du coup d'envoi).
   Pour chaque pouvoir : on le donne à un titulaire du bon poste d'un club hôte (vraie ligue), et on joue les mêmes matchs avec et sans (mêmes graines).
   node pouvoirs.js <dossier du jeu> <fichier de ligue> <sortie.json> <part 0|1> [répétitions=20] */
const fs=require('fs');const [dir,fich,out,part,rep]=process.argv.slice(2);
const {E,REC}=require('./charge.js')(dir,['ligue.js'],['simMatch','expliquerMatch','graine','LEGENDES','LEGENDES_AMIS','choisirTitulaires','onzeDe','courant','estH','notePoste']);REC.on=false;
const S=JSON.parse(fs.readFileSync(fich,'utf8')).etat;E.courant(S);S.teams.forEach(T=>{if(!E.estH(T))E.choisirTitulaires(T)});
const tous=E.ev('LEGENDES.concat(typeof LEGENDES_AMIS!=="undefined"?LEGENDES_AMIS:[])');
const PV={};tous.forEach(l=>{if(l.pv&&!PV[l.pv])PV[l.pv]=l.poste});
(function(){const src=fs.readFileSync(dir+'/legendes.js','utf8');const re=/poste:'([^']+)'[^\n]*?pv:'([a-zA-Z]+)'/g;let m;while((m=re.exec(src))){if(!PV[m[2]])PV[m[2]]=m[1]}})();
const liste=Object.keys(PV).sort().filter((_,i)=>i%2===+part);
const TAC=['equilibre','mur','contre','sol','aerien','pressing'];const rows=[];const gel=S.teams.map(T=>JSON.stringify(T));
const sans=T=>{T.joueurs.forEach(p=>{if(p.pv){p.pv=null}});return T};
for(const pv of liste){for(const h of S.teams.map(T=>T.id)){for(const o of S.teams.map(T=>T.id)){if(o===h)continue;for(let k=0;k<(+rep||20);k++){for(const arm of[0,1]){
  const H=sans(JSON.parse(gel[h])),O=sans(JSON.parse(gel[o]));
  if(arm){const tit=E.onzeDe(H).tit.filter(p=>!p.temp);const c=tit.filter(p=>p.poste===PV[pv]).sort((a,b)=>E.notePoste(b)-E.notePoste(a))[0]||tit[0];c.pv=pv;c.leg=c.leg||true}
  const seed=(h*8+o)*1000+k;E.setR(E.graine(seed*2654435761%2147483647));const al=E.graine(seed+5);const oh={consigne:'normal',tactique:TAC[Math.floor(al()*6)],plan:1},oo={consigne:'normal',tactique:TAC[Math.floor(al()*6)],plan:1};
  const dom=k%2===0;let r;try{r=dom?E.simMatch(S,H,O,[oh,oo]):E.simMatch(S,O,H,[oo,oh])}catch(e){continue}
  const i=dom?0:1;let x=null;try{x=E.expliquerMatch(S,r,i)}catch(e){}if(!x||!x._b)continue;
  rows.push({pv,arm,z:+(x._b.z-(x._b.c.plan||0)).toFixed(4),t:+x._b.t.toFixed(3),r:r.score[i]>r.score[1-i]?'v':r.score[i]<r.score[1-i]?'d':'n'})}}}}
  process.stderr.write(pv+' ')}
fs.writeFileSync(out,JSON.stringify(rows));console.log(rows.length);
