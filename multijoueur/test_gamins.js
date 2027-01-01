// 31/12 (Juju) : les gamins de la taverne (niveau de la ligue, une révélation plus d'une fois sur deux) et le blessé qui récupère pendant la trêve.
// node multijoueur/test_gamins.js
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(D,f),'utf8')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();console.warn=()=>{};let ko=0;const v=(c,t)=>{console.log((c?'  ✓ ':'  ✗ ')+t);if(!c)ko++};
ev('R=graine(12)');const L=ev('nouvelleLigue')({nom:'T',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((x,i)=>({nom:'Club '+x,couleur:'#335577',peuple:'humain',pseudo:x}))});
ev('courant')(L);ev('depouillerDraft')(L,[]);if(L.phase==='draft')ev('depouillerDraft')(L,[]);
const np=ev('notePoste'),H=L.teams.filter(T=>T.humain);
const joue=()=>ev('jouerJournee')(L,L.teams.map(()=>({})));
const el=ev('echelleLigue')(L);const N={},notes=[],K=[];
for(let i=0;i<200;i++){ev('R=graine('+(i*13+1)+')');ev('creerEssais')(L,H[i%6]).forEach(p=>{N[p.essai]=(N[p.essai]||0)+1;notes.push(np(p));K.push(p)})}
const top=(N.grand+N.phenomene)/K.length;v(top>.52&&top<.68,'un futur grand '+Math.round(top*100)+' fois sur 100');
v(notes.every(n=>n>=el-17),'au niveau de la ligue : de '+Math.min(...notes)+' à '+Math.max(...notes)+' pour une échelle de '+el);
v(K.every(p=>p.age<=18&&['f','v','t'].every(k=>p.cap[k]<=95)),'jeunes, plafonds bornés à 95');
// une proposition d'avant la mise à jour est recalée, une seule fois et toujours pareil
const T=H[0],g=ev('G')(L,T);ev('R=graine(5)');const e=ev('VEST').essais.cree(L,T);e.kids.forEach(p=>{delete p.gamV2;['f','v','t','sp'].forEach(k=>{p[k]=30;p.cap[k]=34});p.essai='commun'});g.vest=Object.assign({k:'essais',titre:'x'},e);
const c1=JSON.parse(JSON.stringify(L));ev('rangerMouvements')(L);ev('rangerMouvements')(c1);const a=JSON.stringify(g.vest.kids),b=JSON.stringify(ev('G')(c1,c1.teams[T.id]).vest.kids);
v(g.vest.kids.every(p=>np(p)>=el-17),'ceux déjà proposés sont recalés');v(a===b,'même résultat au serveur et à l\'écran');ev('rangerMouvements')(L);v(JSON.stringify(g.vest.kids)===a,'une seule fois');
// pris, laissé sur le banc : révélé après mystereN matchs, avec un bond
T.joueurs.slice().filter(p=>!p.titulaire).slice(2).forEach(p=>{T.joueurs=T.joueurs.filter(x=>x!==p)});
let q=g.vest.kids[0];q.essai='grand';const vest=g.vest;g.vest=null;const m=ev('choisirEssai')(L,T,vest,'k0');v(T.joueurs.includes(q),m);
const av=Object.assign({},q),n=q.mystereN;let j=0;while(q.mystere&&j<12){joue();j++;q=T.joueurs.find(p=>p.id===av.id)||q;q.blesse=0;q.suspendu=0} /* 01/01 : un gamin blessé faisait échouer le test */
v(!q.mystere,'potentiel connu après '+j+' matchs (prévu '+n+')');v(np(q)>np(av)+3,'il a fait un bond : '+np(av)+' → '+np(q));v((L.ligueNews||[]).some(x=>/révélation/.test(x.t)),'la ligue en parle');
// blessés à la reprise
while(L.phase==='saison'&&!L.fini)if(!joue())break;if(L.phase!=='inter'&&ev('typeof ouvrirIntersaison')==='function')ev('ouvrirIntersaison')(L);
const [x,y,z]=T.joueurs.filter(p=>!p.mort&&!p.pret&&!p.temp);x.blesse=3;y.blesse=1;z.blesse=0;[x,y,z].forEach(p=>{p.forme=80;p.age=24});const id=[x,y,z].map(p=>p.id);
ev('nouvelleSaison')(L);const w=id.map(i=>T.joueurs.find(p=>p.id===i));
v(w[0]&&w[0].blesse===2&&w[1]&&w[1].blesse===0,'blessé 3 → 2, 1 → rétabli');v(w[0].forme===78&&w[1].forme===78&&w[2].forme===90,'un peu moins en forme : '+w.map(p=>p.forme).join(' / '));
console.log(ko?'ÉCHEC : '+ko:'OK : gamins de la taverne et blessés à la reprise');process.exit(ko?1:0);
