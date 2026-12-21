/* 19/12 (solo trop facile) : la barre « Vos chances » et le « meilleur réglage » de Barnabus ne lisent plus les choix secrets de l'ordinateur.
   node multijoueur/test_prono_secret.js */
const fs=require('fs');const dir='.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,pronostic,leviersPronostic,prochainMatch,graine,setR:f=>{R=f},getR:()=>R,courant,PRONO_K,TACTIQUE_IDS,G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
let bouge=0,bougeVrai=0,n=0;
for(let g=1;g<=6;g++){E.setR(E.graine(g*31+5));const S=E.nouvellePartie('Test',['humain','orque','nain'][g%3]);E.courant(S);const T=S.teams[0];
  for(let j=0;j<4;j++){const pm=E.prochainMatch(S,T);if(pm){const o=S.opts[pm.adv.id];const t0=o.tactique,c0=o.consigne;const R0=E.getR();
      const v=()=>E.pronostic(S,{consigne:'normal',tactique:'sol'},60).v;
      const a=v();o.tactique=t0==='aerien'?'mur':'aerien';o.consigne=c0==='brutal'?'prudent':'brutal';const b=v();
      E.PRONO_K.vrai=true;const a2=(o.tactique=t0,o.consigne=c0,v());o.tactique=t0==='aerien'?'mur':'aerien';o.consigne=c0==='brutal'?'prudent':'brutal';const b2=v();E.PRONO_K.vrai=false;
      o.tactique=t0;o.consigne=c0;E.setR(R0);n++;if(a!==b)bouge++;if(a2!==b2)bougeVrai++}
    E.jouerJournee(S)}}
ok(n>=20,'assez de matchs ('+n+')');
ok(bouge===0,'la barre ne dépend pas du plan secret de l\'ordinateur ('+bouge+' sur '+n+')');
ok(bougeVrai>=n/2,'contrôle : avec PRONO_K.vrai, elle en dépendait ('+bougeVrai+' sur '+n+')');
/* le stratège garde son rôle : sa prédiction (avec confiance 1) entre dans la barre */
{E.setR(E.graine(77));const S=E.nouvellePartie('Test','orque');E.courant(S);const T=S.teams[0];const pm=E.prochainMatch(S,T);const g=E.G(S,T);
  g.rapport={adv:pm.adv.id,conf:1,prediction:'brutal',tacPrediction:'mur',niv:2};const a=E.pronostic(S,{consigne:'normal',tactique:'sol'},40).v;
  g.rapport.tacPrediction='aerien';const b=E.pronostic(S,{consigne:'normal',tactique:'sol'},40).v;ok(a!==b,'le stratège sûr de lui oriente la barre')}
/* Barnabus : ses leviers ne bougent pas non plus avec le vrai plan secret */
{E.setR(E.graine(91));const S=E.nouvellePartie('Test','nain');E.courant(S);const T=S.teams[0];const pm=E.prochainMatch(S,T);const o=S.opts[pm.adv.id];
  const L=()=>E.leviersPronostic(S,{consigne:'normal',tactique:'equilibre'},40).leviers.map(x=>x.nom+Math.round(x.v*100)).join();const a=L();o.tactique=o.tactique==='sol'?'pressing':'sol';const b=L();ok(a===b,'le meilleur réglage de Barnabus ne lit pas le plan secret')}
console.log=log;console.log(err?'ÉCHEC : '+err+' erreur(s)':'OK : la barre et Barnabus ne lisent pas les choix secrets de l\'ordinateur');process.exit(err?1:0);
