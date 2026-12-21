/* Décision de Juju (17/12) : en ligue, les plans de chacun sont visibles APRÈS le match (comme dans l'appli) ; le stratège les apprend.
   Seule la GAZETTE ne nomme jamais explicitement le plan joué par un club ami.
   node multijoueur/test_plans_visibles.js [dossier du jeu]
   Vérifie : la vue de chaque ami (vuePour) contient les plans (et pots-de-vin) joués par les autres, sauf les formations secrètes qu'il ne connaît pas ;
   le stratège (enquete) s'appuie sur ces plans ; l'éclaireur tourne ; la gazette (personnelle et commune) ne nomme pas le plan d'un ami. */
const fs=require('fs');const dir=process.argv[2]||'.';
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvelleLigue,depouillerDraft,depouillerMercato,jouerJournee,vuePour,humains,estH,G,graine,enquete,rapportEclaireur,TACTIQUES,connaitTac,setR:f=>{R=f}}')();
let err=0;const ok=(c,m)=>{if(!c){err++;if(err<20)console.log('  ✗',m)}};
const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];
const PLANS=['sol','aerien','pressing','mur','contre'];
let nAmis=0,nStrat=0,nEcl=0,nGaz=0;
for(const seed of [11,12]){
  E.setR(E.graine(seed));
  const S=E.nouvelleLigue({nom:'T',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:PEUPLES[i],couleur:'#123456'}))});
  E.depouillerDraft(S,[]);E.depouillerDraft(S,[]);
  const H=E.humains(S);
  for(let j=0;j<6&&S.phase==='saison';j++){E.depouillerMercato(S,[]);
    /* des plans variés et nommés pour les amis */
    const ord={};H.forEach((T,i)=>{ord[T.id]={tactique:PLANS[(i+j)%PLANS.length],consigne:'normal'}});
    const n0=(S.hist||[]).length;const r=E.jouerJournee(S,ord);
    /* la gazette ne nomme pas le plan joué par un ami */
    const derniers=(S.hist||[]).slice(n0);
    const com=JSON.stringify(r&&r.commune||{});
    derniers.forEach(h=>[0,1].forEach(k=>{const cid=k?h.e:h.d,t=h.o[k].t;if(!S.teams[cid].humain||!E.TACTIQUES[t]||t==='equilibre'||h.o[1-k].t===t)return;nGaz++;
      const nom=E.TACTIQUES[t].nom,dit=x=>{const i=x.indexOf('« '+nom+' »');const j=x.toLowerCase().indexOf('plan ('+nom.toLowerCase()+')');const u=i>=0?i:j;return u>=0?x.slice(Math.max(0,u-120),u+60):null};
      let d=dit(com);ok(!d,'la gazette commune nomme le plan d\'un ami : '+d);
      /* la gazette personnelle de l'adversaire */
      const adv=k?h.d:h.e,n=r&&r.par&&r.par[adv];if(n&&S.teams[adv].humain){d=dit(JSON.stringify([n.article,n.analyse,n.pourquoi,n.tournant,n.coulisses]));ok(!d,'la gazette de l\'adversaire nomme le plan d\'un ami : '+d)}}));
  }
  ok((S.hist||[]).length>0,'des matchs joués');
  H.forEach(T=>{
    const V=E.vuePour(S,T.id),moi=V.teams.find(x=>x.id===T.id);
    (V.hist||[]).forEach((h,ih)=>[0,1].forEach(k=>{const cid=k?h.e:h.d,x=h.o[k],vrai=S.hist[ih].o[k];
      const attendu=E.TACTIQUES[vrai.t]&&E.TACTIQUES[vrai.t].secret&&!E.connaitTac(moi,vrai.t)?'?':vrai.t;
      ok(x.t===attendu,'plan visible après le match (club '+cid+' vu par '+T.id+') : '+x.t+' au lieu de '+attendu);
      if(cid!==T.id&&S.teams[cid].humain){nAmis++;ok(x.p===vrai.p,'pot-de-vin visible comme dans l\'appli')}}));
    ok(!('plansSaison' in V),'plus de bilan anonyme');
    H.forEach(A=>{if(A===T)return;const r=E.enquete(S,T,A,4);nStrat++;ok(r&&(r.traces||[]).some(x=>x.o.t&&x.o.t!=='?')||r.vide||!r.traces.length,'le stratège lit les plans d\'un ami')});
    V.teams.forEach(A=>{if(A.id===T.id)return;let r=null;try{r=E.rapportEclaireur(V,V.teams[T.id],A)}catch(e){ok(false,'éclaireur : '+e.message)}if(r){nEcl++;ok(Array.isArray(r.lignes)&&r.lignes.length>=3,'éclaireur : des lignes')}});
  });
}
console.log('plans d\'amis visibles',nAmis,'| stratège sur un ami',nStrat,'| éclaireur',nEcl,'| plans d\'amis vérifiés dans la gazette',nGaz);
ok(nAmis>50&&nStrat>20&&nEcl>20&&nGaz>20,'assez de cas vérifiés');
console.log(err?'ÉCHEC : '+err+' erreur(s)':'OK : plans visibles après le match, la gazette ne les nomme pas');process.exit(err?1:0);
