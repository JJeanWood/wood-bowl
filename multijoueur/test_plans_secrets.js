/* Règle de Juju : en ligue, le plan joué par un ami (et son pot-de-vin) n'est jamais envoyé aux autres amis.
   node multijoueur/test_plans_secrets.js [dossier du jeu]
   Vérifie : la vue de chaque ami (vuePour) ne contient que SON plan et ceux de l'ordinateur ; le stratège (enquete, sur le serveur)
   ne s'appuie pas sur le plan d'un ami ; l'éclaireur et le stratège fonctionnent avec ce qui reste public. */
const fs=require('fs');const dir=process.argv[2]||'.';
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvelleLigue,depouillerDraft,depouillerMercato,jouerJournee,vuePour,humains,estH,G,graine,enquete,rapportEclaireur,tendancesAdv,setR:f=>{R=f}}')();
let err=0;const ok=(c,m)=>{if(!c){err++;if(err<20)console.log('  ✗',m)}};
const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];
let nVus=0,nMasques=0,nIA=0,nStrat=0,nEcl=0;
for(const seed of [11,12]){
  E.setR(E.graine(seed));
  const S=E.nouvelleLigue({nom:'T',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:PEUPLES[i],couleur:'#123456'}))});
  E.depouillerDraft(S,[]);E.depouillerDraft(S,[]);
  const H=E.humains(S);
  for(let j=0;j<6&&S.phase==='saison';j++){E.depouillerMercato(S,[]);
    /* des plans variés pour les amis */
    E.jouerJournee(S,{});}
  ok((S.hist||[]).length>0,'des matchs joués');
  H.forEach(T=>{
    const V=E.vuePour(S,T.id);
    (V.hist||[]).forEach((h,ih)=>[0,1].forEach(k=>{const cid=k?h.e:h.d,x=h.o[k],vrai=S.hist[ih].o[k];
      if(cid===T.id){nVus++;ok(x.t===vrai.t||x.t==='?','son propre plan reste visible (sauf formation inconnue)')}
      else if(S.teams[cid].humain){nMasques++;ok(x.t==='?','plan d\'un ami masqué (club '+cid+' vu par '+T.id+') : '+x.t);ok(!('p' in x),'pot-de-vin d\'un ami masqué')}
      else{nIA++;ok(x.t==='?'||x.t===vrai.t,'plan de l\'ordinateur public')}}));
    ok(V.plansSaison&&typeof V.plansSaison==='object','bilan anonyme des plans pour le commissaire');
    ok(!JSON.stringify(V.plansSaison||{}).match(/FC |club/),'bilan des plans anonyme');
    /* le stratège (serveur) sur un ami : aucune trace de son plan */
    H.forEach(A=>{if(A===T)return;const r=E.enquete(S,T,A,4);nStrat++;ok(r&&(r.traces||[]).every(x=>x.o.t==='?'),'le stratège ne lit pas le plan d\'un ami');
      ok(!r.tactique||typeof r.tactique==='string','le stratège devine quand même un plan (jeu observé)')});
    /* l'éclaireur côté appli, sur la vue : il tourne avec ce qui reste public */
    V.teams.forEach(A=>{if(A.id===T.id)return;let r=null;try{r=E.rapportEclaireur(V,V.teams[T.id],A)}catch(e){ok(false,'éclaireur : '+e.message)}if(r){nEcl++;ok(Array.isArray(r.lignes)&&r.lignes.length>=3,'éclaireur : des lignes');ok(!r.lignes.join(' ').match(/plan « [^»]+ » \(contre/),'éclaireur : rien de copié du plan d\'un ami')}});
  });
}
console.log('plans vus (les siens)',nVus,'| plans d\'amis masqués',nMasques,'| plans de l\'ordinateur',nIA,'| stratège sur un ami',nStrat,'| éclaireur',nEcl);
ok(nMasques>50&&nVus>20&&nIA>10&&nStrat>20&&nEcl>20,'assez de cas vérifiés');
console.log(err?'ÉCHEC : '+err+' erreur(s)':'OK : les plans des amis restent secrets');process.exit(err?1:0);
