/* Ce que rapporte le terrain d'entraînement en progrès : chaque effectif réel (après la nouvelle échelle des cadres) s'entraîne 19 matchs
   (une saison : amical, ligue, coupe, Semaine du Gourdin), entraînement conseillé, forme tenue à 80, avec le terrain au niveau 0 à 5.
   On compare la note au poste gagnée par les 6 meilleurs joueurs. Moyenne sur 40 tirages par club.  node labo10/analyse/q3_terrain.js [dossier] */
const E=require('./lib.js')(process.argv[2]||'/home/claude/wood-bowl');const ev=E.ev;
const S=E.lireLigue('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json');ev('courant')(S);try{ev('releverPlafonds')(S)}catch(e){}
const entrainer=ev('entrainer'),conseilEntr=ev('conseilEntr'),notePoste=ev('notePoste'),graine=ev('graine');
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const res={};
S.teams.filter(T=>T.humain).forEach(T0=>{res[T0.court]=[];for(let n=0;n<=5;n++){const g=[];for(let k=0;k<40;k++){E.setR(graine(k*977+T0.id));const T=JSON.parse(JSON.stringify(T0));T.stade=Object.assign({},T.stade,{terrain:n});
  const top=T.joueurs.filter(p=>!p.mort).sort((a,b)=>notePoste(b)-notePoste(a)).slice(0,6),av=top.map(p=>notePoste(p));
  for(let m=0;m<19;m++){T.joueurs.forEach(p=>{p.forme=80;p.blesse=0;p.entr=conseilEntr(p)});entrainer(T)}
  g.push(moy(top.map((p,i)=>notePoste(p)-av[i])))}res[T0.court].push(moy(g))}});
console.log('Note au poste gagnée en une saison par les 6 meilleurs joueurs, selon le niveau du terrain (0 → 5) :');
Object.entries(res).forEach(([c,L])=>console.log(c.padEnd(28)+' '+L.map(x=>'+'+x.toFixed(2)).join('  ')));
const m=[0,1,2,3,4,5].map(n=>moy(Object.values(res).map(L=>L[n])));
console.log('moyenne'.padEnd(28)+' '+m.map(x=>'+'+x.toFixed(2)).join('  ')+'   → le niveau 2 ajoute '+(m[2]-m[0]).toFixed(2)+' point de note au poste par titulaire et par saison');
