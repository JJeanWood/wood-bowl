/* 23/12 (pronostics) : parties solo, une ligne par camp et par match. node solo.js <dossier du jeu> <graine0> <nb parties> <sortie.json> [saisons=2]
   Le « joueur » : entraînement conseillé, composition du coach, plan et consigne variés d'un match à l'autre (tirage à part, comme un vrai joueur qui essaie).
   BARRE=N : relève aussi la barre « Vos chances » (pronostic à N tirages) avant chaque match (champ b de la ligne, voir charge.js). */
const fs=require('fs');const [dir,g0,ng,out,ns]=process.argv.slice(2);
const {E,rows,REC}=require('./charge.js')(dir,[],['nouvellePartie','jouerJournee','nouvelleSaison','courant','conseilEntr','choisirTitulaires','graine','RACES','pronostic','prochainMatch','tacPermise','TACTIQUE_IDS','onzeDe','G']);
const barre=[];
for(let g=+g0;g<+g0+(+ng);g++){REC.g=g;E.setR(E.graine(g*101+7));const alea=E.graine(g*31+5);
  const S=E.nouvellePartie('T',['humain','orque','nain','elfe','elfenoir','gobelin'][g%6]);E.courant(S);
  for(let s=0;s<(+ns||2);s++){let garde=0;
    while(S.phase==='saison'&&!S.fini&&garde++<60){const T=S.teams[0];T.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(T);
      /* plan et consigne : un tirage parmi ce qui est permis (2 fois sur 3 on garde le plan d'avant) */
      if(alea()<.34){const P=E.TACTIQUE_IDS.filter(k=>{try{return E.tacPermise(T,k,E.onzeDe(T).tit)}catch(e){return false}});if(P.length)S.choix.tactique=P[Math.floor(alea()*P.length)]}
      if(alea()<.3)S.choix.consigne=['prudent','normal','normal','brutal'][Math.floor(alea()*4)];
      try{E.jouerJournee(S)}catch(e){console.error('graine',g,e.message);break}
    }
    if(S.phase==='inter'){try{E.nouvelleSaison(S)}catch(e){console.error('inter',g,e.message);break}}}}
fs.writeFileSync(out,JSON.stringify({rows,barre}));console.log(rows.length,'lignes',barre.length,'barres');
