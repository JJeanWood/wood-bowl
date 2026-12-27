const fs=require('fs');
function moteur(dir){return new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\n/* 21/12 : sans spécialisation (SPE_K.on=false ; SPE=1 pour les laisser à l\'ordinateur) */if(typeof SPE_K!=="undefined"&&!process.env.SPE)SPE_K.on=false;\nreturn {nouvellePartie,jouerJournee,nouvelleSaison,courant,conseilEntr,choisirTitulaires,graine,setR:f=>{R=f}};')()}
function partie(E,seed){
  E.setR(E.graine(seed));const S=E.nouvellePartie('Test',['humain','orque','nain','elfe'][seed%4]);E.courant(S);
  for(let s=0;s<3;s++){while(S.phase==='saison'&&!S.fini){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}if(S.phase==='inter')E.nouvelleSaison(S)}
  /* 21/12 (lisibilité) : MATCHS=1 compare seulement le jeu (résultats, joueurs, clubs, caisses), pas les textes : la gazette, les messages et la mémoire
     anti-répétition de la gazette sont écartés (un texte reformulé ne change aucun match). Sans MATCHS : tout, textes compris. */
  if(process.env.MATCHS){const T=new Set([...(process.env.VISAGES?['tete','_recents','visagesV1','album']:[]) /* 27/12 : VISAGES=1 ne compare pas les portraits */,'gazettes','memo','memoG','memoR','memoC' /* 22/12 : les mémoires anti-répétition des rubriques, des feuilletons et des coulisses sont de la gazette, pas du match */,'gz','gzMem','GZ_LEC','echo','vestEcho','ligueNews','journal','bref','tableau','pourquoi','texte','t','titre','court']);
    /* 23/12 (pronostics) : le registre des pronostics garde le pourcentage ANNONCÉ par la gazette (v, n, d) : ce n'est pas le match. On compare
       le reste de chaque ligne (club, journée, résultat, score, adversaire), pas ces trois chiffres. */
    const sansAnnonce=L=>Array.isArray(L)?L.map(e=>e&&typeof e==='object'?Object.assign({},e,{v:undefined,n:undefined,d:undefined}):e):L;
    return JSON.stringify(S,(k,v)=>k==='regP'||k==='registre'?sansAnnonce(v):T.has(k)||/^gz|^rc|Mem$/i.test(k)?undefined:typeof v==='string'&&v.length>30&&/ /.test(v)?undefined:v)}
  return JSON.stringify(S);
}
const A=moteur(process.argv[3]||'/tmp/avant'),B=moteur(process.argv[2]||'.');let diff=0;
for(let seed=1;seed<=6;seed++){const a=partie(A,seed),b=partie(B,seed);if(a!==b){diff++;let i=0;while(a[i]===b[i])i++;console.log('graine',seed,'diffère vers',a.slice(i-80,i+40),'|',b.slice(i-80,i+40))}}
console.log(diff?'DIFFÉRENCES : '+diff:'identique sur 6 parties de 3 saisons'+(process.env.MATCHS?' (matchs, joueurs, clubs ; textes écartés)':''));
