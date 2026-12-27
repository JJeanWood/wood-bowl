// 27/12 (Juju) : La Jambe énerve, mais pas à chaque ligne. Au plus JAMBE_MAX remarques (esquives, airs supérieurs, plan éventé) par récit ; ses buts restent tous racontés ; le match ne change pas.
const fs=require('fs'),dir=__dirname+'/../';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const M=new Function(src+'\nlet D=null;const a0=articleDe;articleDe=function(S,res,C){const r=a0(S,res,C);D={res,r};return r};return{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},courant,choisirTitulaires,LEGENDES:typeof LEGENDES_AMIS!=="undefined"?LEGENDES_AMIS:null,LEG:typeof LEGENDES!=="undefined"?LEGENDES:null,JAMBE_MAX,jambeTaire,dernier:()=>D};')();
let ko=0,n=0;const v=(b,t)=>{n++;if(!b){ko++;console.log('ÉCHEC : '+t)}};
const e=(k,m,x)=>Object.assign({k,m,c:0,j:'LaJambe',f:'X'},x||{});
/* le tri */
let L=[e('coupAvance',1),e('esquive',10,{jambe:true}),e('esquive',20,{jambe:true}),e('but',25,{s:[1,0]}),e('jambeRate',30),e('esquive',40,{jambe:true}),e('esquive',50)];
let T=M.jambeTaire(L),reste=L.filter(x=>!T.has(x));
v(reste.filter(x=>x.jambe||x.k==='jambeRate'||x.k==='coupAvance').length===2,'deux remarques gardées');
v(reste.some(x=>x.k==='jambeRate'),'le coup qui l\'a touché est toujours gardé');v(reste.some(x=>x.k==='but'),'ses buts restent');v(reste.some(x=>x.k==='esquive'&&!x.jambe),'les esquives des autres joueurs restent');
v(M.jambeTaire(L.slice(0,2)).size===0,'deux remarques ou moins : rien n\'est enlevé');
/* en vrai : La Jambe dans mon équipe, visé par tous les cogneurs d'en face */
let max=0,avant=0,plus=0,nb=0;
for(let g=0;g<14;g++){M.setR(M.graine(900+g));const S=M.nouvellePartie('Les Guiboles','humain');M.courant(S);
  for(let j=0;j<12&&!S.fini;j++){const p=S.teams[0].joueurs.find(x=>x.poste==='Passeur')||S.teams[0].joueurs[0];p.pv='maitre';p.nom='LaJambe';p.blesse=0;p.susp=0;if(S.evt)S.evt=null;M.choisirTitulaires(S.teams[0]);p.titulaire=true;
    S.teams.slice(1).forEach(q=>q.joueurs.forEach(x=>{x.rancunes=[{sev:'serment',id:p.id,nom:p.nom,s:S.saison,j:S.jour}]}));
    M.jouerJournee(S);const D=M.dernier();if(!D)continue;const ev=D.res.ev.filter(x=>x.jambe||x.k==='jambeRate'||x.k==='coupAvance').length;if(!ev)continue;nb++;avant=Math.max(avant,ev);if(ev>M.JAMBE_MAX)plus++;
    const buts=D.res.ev.filter(x=>x.s).length,taus=M.jambeTaire(D.res.ev).size;max=Math.max(max,ev-taus);
    v(ev-taus<=M.JAMBE_MAX,'récit à '+(ev-taus)+' remarques');v(D.r.paras.filter(q=>q.but).length===buts,'tous les buts racontés');
    v(D.r.paras.filter(q=>!q.sig&&q.m!=='Avant-match').length===D.res.ev.length-taus,'le reste du récit est intact')}}
v(plus>0,'le cas de Juju (plus de '+M.JAMBE_MAX+' remarques) se présente bien dans le test');
console.log(ko?'ÉCHEC : '+ko+' sur '+n:'OK : '+n+' vérifications ; '+nb+' matchs avec La Jambe, jusqu\'à '+avant+' remarques possibles, '+max+' au plus dans le récit ('+plus+' récits allégés)');process.exit(ko?1:0);
