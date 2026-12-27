// node labo10/retours_2712/mesure_notes.js [dossier du moteur] [N] : la note du match et le joueur du match par poste, sur la vraie ligue (8 clubs, toutes les
// affiches aller et retour × N graines ; N=40 → 2 240 matchs). ORD=1 (défaut) : la moitié des clubs donnent des ordres (garde, cible, marquage), comme les amis.
const fs=require('fs'),path=require('path');const dir=path.resolve(process.argv[2]||path.join(__dirname,'../..')),N=+process.argv[3]||40,ORD=process.env.ORD!=='0';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{courant,choisirTitulaires,graine,simMatch,migrer,onzeDe,puissance,setR:f=>{R=f},K:typeof NOTE_K!=="undefined"?NOTE_K:null}')();
if(process.env.K&&E.K)Object.assign(E.K,JSON.parse(process.env.K));
const d=JSON.parse(fs.readFileSync(process.env.FICHIER||'/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json','utf8'));let S0=d.etat||d;E.courant(S0);E.setR(E.graine(1));try{E.migrer(S0)}catch(e){}
S0.phase='saison';S0.jour=1;S0.po=null;['hist','marche','gazettes','archives','inter','encheres','cimetiere'].forEach(k=>delete S0[k]);
S0.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=85;delete p.frais;delete p.attendMatch;p.conge=0;delete p.rancunes});T.ennemis=[];E.choisirTitulaires(T)});
const js=JSON.stringify(Object.assign({},S0,{teams:S0.teams.map(T=>Object.assign({},T,{gest:undefined}))}));
const PO={},H={},faits={};let nM=0,sig='',but=0,nb=0,casB=0;const plans=['equilibre','sol','contre','pressing','aerien','mur'];
for(let s=0;s<N;s++)for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(a!==b){const S=JSON.parse(js);E.courant(S);S.teams.forEach(T=>{T.gest={choix:{}}});const r=E.graine(9000+s*64+a*8+b),TT=[S.teams[a],S.teams[b]];
  const o=[0,1].map(i=>{const x={consigne:['prudent','normal','brutal'][Math.floor(r()*3)],plan:1,tactique:plans[Math.floor(r()*6)],ordres:{}};const tit=E.onzeDe(TT[i]).tit,adv=E.onzeDe(TT[1-i]).tit,st=L=>L.slice().sort((x,y)=>E.puissance(y)-E.puissance(x))[0];
    if(ORD&&r()<.5){const C=tit.filter(p=>p.poste==='Cogneur');if(C[0]&&r()<.6){const m=st(tit.filter(p=>p!==C[0]));x.ordres[C[0].id]={k:'garde',id:m.id}}if(C[1]&&r()<.6)x.ordres[C[1].id]={k:'cible',id:st(adv).id};if(r()<.5){x.marque=st(adv).id;x.marqueur=(C[2]||tit[0]).id}}return x});
  E.setR(E.graine(1+s*997+a*31+b*7));const R=E.simMatch(S,TT[0],TT[1],o);nM++;sig+=R.score.join('')+R.ev.length+',';
  const T=R.joueurs[0].concat(R.joueurs[1]);T.forEach(j=>{const x=PO[j.poste]=PO[j.poste]||{n:0,s:0,h:0,max:0};x.n++;x.s+=j.note;if(j.note>=10)x.dix=(x.dix||0)+1;if(j.note>=9)x.neuf=(x.neuf||0)+1;if(j.perf.b){nb++;but+=j.note}else if(j.poste==='Cogneur'||j.poste==='Pilier')casB+=j.note});
  const h=T.slice().sort((x,y)=>y.note-x.note)[0];PO[h.poste].h++;const f=h.perf.b?'but':h.perf.pd?'passe':h.perf.sort?'sortie':h.perf.prot||h.perf.protP?'protection':'autre';faits[f]=(faits[f]||0)+1;if(h.poste==='Cogneur'||h.poste==='Pilier')H[f]=(H[f]||0)+1}
let hs=0;for(let i=0;i<sig.length;i++)hs=Math.imul(hs^sig.charCodeAt(i),16777619)>>>0;
console.log(nM+' matchs · empreinte des scores et des événements '+hs);
Object.keys(PO).forEach(k=>{const x=PO[k];console.log(k.padEnd(12),'note moyenne',(x.s/x.n).toFixed(2),'· joueur du match',(100*x.h/nM).toFixed(1)+' %','· 9 et plus',(100*(x.neuf||0)/x.n).toFixed(1)+' %','· 10 sur 10',(100*(x.dix||0)/x.n).toFixed(1)+' %','· part des joueurs alignés',(100*x.n/Object.values(PO).reduce((a,z)=>a+z.n,0)).toFixed(1)+' %')});
console.log('cogneurs + piliers joueurs du match : '+(100*(((PO.Cogneur||{}).h||0)+((PO.Pilier||{}).h||0))/nM).toFixed(1)+' %','· note moyenne d\'un buteur (au moins un but) : '+(but/nb).toFixed(2));
console.log('joueur du match, fait principal :',JSON.stringify(faits),'· cogneurs et piliers :',JSON.stringify(H));
