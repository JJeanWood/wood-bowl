/* 17/12 : le graphe complet des plans (pierre-feuille-ciseaux-lézard-Spock).
   node multijoueur/test_graphe.js [dossier du jeu]
   Vérifie : chaque plan de base bat exactement 2 plans de base et en craint 2, à pleine force ; aucune paire ne se bat mutuellement ;
   les jokers ont leurs liens à demi-bonus (Chaos bat Lecture et Mur, craint Sol et Équilibré ; Lecture craint Chaos et Équilibré ;
   Équilibré ne touche à aucun plan de base mais bat les deux jokers) ; les signatures héritent de leur couleur ; contreDe reste celui du tour. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{TACTIQUES,SCHEMA_IDS,FAMILLE,ETOILE,JOKER_K,forceBat,batT,contreDe,CONTRE_BONUS};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
const BASE=['sol','contre','pressing','aerien','mur'],JOK=['equilibre','chaos','lecture'],TOUS=Object.keys(E.TACTIQUES);
BASE.forEach(a=>{const b=BASE.filter(x=>E.forceBat(a,x)>0),c=BASE.filter(x=>E.forceBat(x,a)>0);
  ok(b.length===2,a+' bat '+b.length+' plans de base ('+b+')');ok(c.length===2,a+' craint '+c.length+' plans de base ('+c+')');
  b.forEach(x=>ok(E.forceBat(a,x)===1,a+'>'+x+' à pleine force'));
  ok(b.includes(E.TACTIQUES[a].bat)&&b.includes(E.ETOILE[a]),a+' : le tour et l\'étoile');
  ok(E.TACTIQUES[E.contreDe(a)].bat===a,'contreDe('+a+') reste celui du tour')});
TOUS.forEach(a=>TOUS.forEach(b=>{if(E.batT(a,b)&&E.batT(b,a))ok(false,'lien mutuel '+a+' <-> '+b);if(a===b)ok(!E.batT(a,b),a+' ne se bat pas lui-même')}));
const h=E.JOKER_K;ok(h===.5,'demi-bonus');
const L=(a,b,f)=>ok(E.forceBat(a,b)===f,a+'>'+b+' : '+E.forceBat(a,b)+' au lieu de '+f);
L('chaos','lecture',h);L('chaos','mur',h);L('sol','chaos',h);L('equilibre','chaos',h);L('equilibre','lecture',h);
L('lecture','chaos',0);L('mur','chaos',0);L('chaos','sol',0);L('lecture','equilibre',0);L('chaos','equilibre',0);
BASE.forEach(x=>{ok(!E.forceBat('equilibre',x)&&!E.forceBat(x,'equilibre'),'Équilibré neutre face à '+x);
  if(x!=='sol')ok(!E.forceBat(x,'chaos'),x+' ne bat pas le Chaos');if(x!=='mur')ok(!E.forceBat('chaos',x),'le Chaos ne bat pas '+x);
  ok(!E.forceBat(x,'lecture')&&!E.forceBat('lecture',x),'Lecture neutre face à '+x)});
/* les signatures colorées : 14, mêmes liens que leur couleur (contre les plans de base, les jokers et entre elles) */
const SIG=E.SCHEMA_IDS.filter(k=>E.FAMILLE[k]);ok(SIG.length===20,'20 signatures colorées ('+SIG.length+')');
BASE.forEach(f=>{const L=SIG.filter(k=>E.FAMILLE[k]===f);ok(L.length===4,'4 signatures pour '+f+' ('+L+')')});
['pelote','feinte','capitaine','banc','catapulte','bouclier'].forEach(k=>ok(E.TACTIQUES[k]&&E.TACTIQUES[k].secret,'nouvelle signature '+k));
const ATT={sol:['septieme','orchestre','pelote','belier'],contre:['ballet','feinte','commando','ombres'],pressing:['curee','capitaine','banc','pacte'],aerien:['catapulte','cousins','nuee','academie'],mur:['verrou','troupeau','vieillegarde','bouclier']};
Object.keys(ATT).forEach(f=>ATT[f].forEach(k=>ok(E.FAMILLE[k]===f,k+' rangé dans '+f)));
SIG.forEach(s=>{const f=E.FAMILLE[s];
  BASE.concat(JOK).forEach(x=>{ok(E.forceBat(s,x)===(x===f?0:E.forceBat(f,x)),s+'>'+x);ok(E.forceBat(x,s)===(x===f?0:E.forceBat(x,f)),x+'>'+s)});
  SIG.forEach(t=>{if(t!==s)ok(E.forceBat(s,t)===(E.FAMILLE[t]===f?0:E.forceBat(f,E.FAMILLE[t])),s+'>'+t)});
  ok((E.TACTIQUES[s].bats||[]).length===BASE.concat(JOK).filter(x=>E.forceBat(s,x)>0).length,s+' : liste « bats » complète');
  ok(E.contreDe(s)===E.contreDe(f),'contreDe('+s+') = celui de sa couleur')});
ok(E.contreDe('chaos')==='sol'&&E.contreDe('lecture')==='equilibre','contreDe des jokers');
console.log(err?'ÉCHEC : '+err+' erreur(s)':'OK : graphe complet (5 plans de base à 2 victoires / 2 défaites, jokers à demi-bonus, 20 signatures héritées, 4 par sommet)');process.exit(err?1:0);
