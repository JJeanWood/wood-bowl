/* 21/12 (décision de Juju) : les automatismes (cohésion automatique des paires de joueurs). node multijoueur/test_automatismes.js [dossier] [fichier de la vraie ligue]
   Montée (titulaires / remplaçant, défaite > nul > victoire), érosion, départ, effet modeste, « Pourquoi ? », Barnabus, confidentialité, migration de la vraie ligue. */
const fs=require('fs');const dir=process.argv[2]||'.';const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};const log=t=>process.stdout.write(t+'\n');E.setR(ev('graine')(8));
const K=ev('AUTO_K'),maj=ev('majAutomatismes'),cle=ev('autoCle'),niv=ev('autoNiv');
/* 1) la montée */
{const T={joueurs:[1,2,3,4].map(id=>({id})),dernier:'1,2,3'};const res=(sc)=>({joueurs:[[{id:1},{id:2},{id:4}]],score:sc});
  maj(null,T,res([2,0]),0);ok(T.auto[cle(1,2)]===1,'deux titulaires, une victoire : 1 match');ok(T.auto[cle(1,4)]===.5,'un remplaçant entré en jeu : 0,5');ok(!T.auto[cle(1,3)],'pas ensemble sur le terrain : rien');
  const T2={joueurs:[{id:1},{id:2}],dernier:'1,2'},T3={joueurs:[{id:1},{id:2}],dernier:'1,2'};maj(null,T2,{joueurs:[[{id:1},{id:2}]],score:[0,1]},0);maj(null,T3,{joueurs:[[{id:1},{id:2}]],score:[1,1]},0);
  ok(T2.auto[cle(1,2)]>T3.auto[cle(1,2)]&&T3.auto[cle(1,2)]>1,'la défaite compte un peu plus que le nul, le nul plus que la victoire');
/* 2) l'érosion et le départ */
  const x=T.auto[cle(1,2)];maj(null,T,{joueurs:[[{id:3},{id:4}]],score:[1,0]},0);ok(T.auto[cle(1,2)]<x&&T.auto[cle(1,2)]>x*.9,'séparés : la jauge s\'érode lentement');
  T.joueurs=T.joueurs.filter(p=>p.id!==1);maj(null,T,{joueurs:[[{id:3},{id:4}]],score:[1,0]},0);ok(!Object.keys(T.auto).some(c=>c.split('-').includes('1')),'un joueur parti : ses paires disparaissent')}
/* 3) un effet modeste */
{const P=[1,2,3,4,5,6].map(id=>({id})),T={auto:{}};P.forEach((a,i)=>P.slice(i+1).forEach(b=>{T.auto[cle(a.id,b.id)]=28}));const k=ev('autoK')(T,P);
  ok(k>1.02&&k<=1+K.max,'équipe inchangée depuis ~1,7 saison : +'+((k-1)*100).toFixed(1)+' % en attaque et en défense');ok(ev('autoK')({auto:{}},P)===1,'équipe neuve : rien')}
/* 4) dans le match, la page « Pourquoi ? » et Barnabus */
{const S=ev('nouvellePartie')('FC Auto','nain');ok(S.autoV1===1,'partie neuve : déjà au nouveau système');const A=S.teams[0],B=S.teams[1];ev('choisirTitulaires')(A);ev('choisirTitulaires')(B);
  const J=A.joueurs;A.auto={};J.forEach((a,i)=>J.slice(i+1).forEach(b=>{A.auto[cle(a.id,b.id)]=60}));B.auto={};
  const o=()=>({consigne:'normal',pot:false,plan:1,tactique:'equilibre',ordres:{}});let cite=0,n=0;
  for(let s=0;s<60;s++){E.setR(ev('graine')(500+s));const r=ev('simMatch')(S,A,B,[o(),o()]);const x=ev('expliquerMatch')(S,r,0);n++;if(x&&x.fac.some(f=>f.c==='rodage'&&f.pts>0&&/ensemble/.test(f.t)))cite++;
    ok(!JSON.stringify(r.facteurs||{}).includes('NaN'),'facteurs sains')}
  ok(cite>0,'« Pourquoi ? » cite les automatismes (facteur « Le collectif ») quand ils ont pesé ('+cite+' fois sur '+n+')');
}
{const S=ev('nouvellePartie')('FC Barn','orque');const T=S.teams[0];ev('choisirTitulaires')(T);T.auto={};const tit=T.joueurs.filter(p=>p.titulaire&&!p.temp);tit.forEach((a,i)=>tit.slice(i+1).forEach(b=>{T.auto[cle(a.id,b.id)]=K.lien-.2}));
  S.vestEcho=[];S.choix=Object.assign(S.choix||{},{tactique:'equilibre',consigne:'normal'});ev('jouerJournee')(S);
  const mot=(S.vestEcho||[]).find(t=>/^Barnabus/.test(t))||'';ok((ev('AUTO_BARNABUS')?/titulaires|équipe|six/.test(mot):!/titulaires|six/.test(mot))&&!T.joueurs.some(p=>mot.includes(p.nom)),'le groupe grandit : un mot de Barnabus, sans nommer de paire ('+(mot||'rien')+')')}
/* 4b) 21/12 (Juju) : des liens dès AUTO_K.lien matchs ensemble ; l'effet grandit avec le nombre de titulaires liés, maximal quand les 6 se connaissent tous */
{const P=[1,2,3,4,5,6].map(id=>({id})),info=ev('autoInfo'),grp=n=>{const T={auto:{}};const Q=P.slice(0,n);Q.forEach((a,i)=>Q.slice(i+1).forEach(b=>{T.auto[cle(a.id,b.id)]=28}));return info(T,P)};
  const G=[1,2,3,4,5,6].map(grp);ok(G.map(x=>x.g).join()==='0,2,3,4,5,6','le groupe : 0, 2, 3, 4, 5, 6 titulaires qui se connaissent tous ('+G.map(x=>x.g).join()+')');
  ok(G.every((x,i)=>i===0||x.f>G[i-1].f)&&Math.abs(G[5].f-niv(28))<1e-9,'l\'effet grandit avec le groupe, plein à 6 ('+G.map(x=>x.f.toFixed(2)).join(' → ')+')');
  const T={auto:{}};P.forEach((a,i)=>P.slice(i+1).forEach(b=>{T.auto[cle(a.id,b.id)]=K.lien-.5}));ok(info(T,P).f===0&&info(T,P).g===0,'sous le seuil ('+K.lien+' matchs ensemble) : pas encore de lien');
  const R=JSON.parse(JSON.stringify({auto:{}}));P.forEach((a,i)=>P.slice(i+1).forEach(b=>{R.auto[cle(a.id,b.id)]=28}));delete R.auto[cle(1,6)];ok(info(R,P).g===5,'un lien manquant : le groupe tombe à 5')}
/* 5) la vraie ligue : migration et confidentialité */
let L=null;try{L=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat}catch(e){log('  (fichier de la vraie ligue absent)')}
if(L){const S=JSON.parse(JSON.stringify(L));delete S.autoV1;S.teams.forEach(T=>delete T.auto);ok(ev('migrerAutomatismes')(S)===true,'migration faite');const av=JSON.stringify(S.teams.map(T=>T.auto));
  ok(ev('migrerAutomatismes')(S)===false&&JSON.stringify(S.teams.map(T=>T.auto))===av,'une seule fois');
  const tout=S.teams.flatMap(T=>Object.values(T.auto));ok(tout.length>0&&Math.max(...tout.map(niv))<=K.depart+1e-6,'plafonnées à mi-chemin (niveau max '+Math.max(...tout.map(niv)).toFixed(2)+')');
  const V=ev('vuePour')(S,0);ok(V.teams.every(T=>T.id===0||!T.auto)&&V.teams[0].auto,'vuePour : mes automatismes, jamais ceux des autres');
  log('  Automatismes de départ (moyenne des paires parmi les titulaires) : '+S.teams.map(T=>T.court+' '+ev('autoMoy')(T,T.joueurs.filter(p=>p.titulaire)).toFixed(2)).join(' · '))}
/* 6) une ligue neuve : à zéro, et une saison sans erreur */
{const S=ev('nouvelleLigue')({nom:'P',taille:6,reglages:{amical:false},clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain'][i]}))});ok(S.autoV1===1,'ligue neuve : migration inutile')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : automatismes (montée, érosion, effet, Pourquoi, Barnabus, confidentialité, migration)\n');process.exit(err?1:0);
