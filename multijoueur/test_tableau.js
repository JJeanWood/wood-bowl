/* 18/12 (MAJ inter saison 1-2, étape 4) : le tableau noir (chronique des stratégies). node multijoueur/test_tableau.js [dossier du jeu]
   Ligue de 8 (6 amis aux plans variés + 2 ordinateurs), 2 saisons : chaque gazette d'ami a sa page « tableau noir » ; elle ne nomme JAMAIS le plan
   d'un club ami (ni l'adversaire du soir, ni le prochain adversaire), ni l'édition commune ; on y trouve le duel, l'éclaireur, les signatures, le bilan, le stratège. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{schemasPossibles,onzeDe,nouvelleLigue,depouillerDraft,jouerJournee,nouvelleSaison,depouillerMercato,humains,estH,graine,setR:f=>{R=f},plancherDe,TACTIQUES,PLANS_BASE,nomTacPour,possPlan};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
E.setR(E.graine(17));const S=E.nouvelleLigue({nom:'T',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach((X,i)=>{S.draft.vivier.filter((p,j)=>j%6===i).slice(0,11).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
const H=E.humains(S),alea=E.graine(5);const nomsDe=k=>{const n=(E.TACTIQUES[k]||{}).nom;return n?[n.toLowerCase().replace(/^(le|la|les|l') ?/,'')]:[]};
const vu={page:0,gaz:0,duel:0,eclaireur:0,signature:0,bilan:0,stratege:0,commune:0};
for(let s=0;s<2;s++){
  while(S.phase==='saison'&&!S.fini){const j=S.jour;const O={};H.forEach(T=>{const sg=E.schemasPossibles(T,E.onzeDe(T).tit,{dom:true});O[T.id]={tactique:sg.length&&alea()<.3?sg[Math.floor(alea()*sg.length)]:E.PLANS_BASE[Math.floor(alea()*6)],consigne:'normal'}});
    if(s===0&&j===0)H.forEach(T=>{T.staff.strat=T.staff.strat||{nom:'Maître Craie',niv:1,prime:0,sal:0}});
    const out=E.jouerJournee(S,O);if(S.jour===j&&S.phase==='saison')break;if(!out||!out.par)continue;
    const res=(S.hist||[]).filter(h=>h.s===S.saison&&h.j===j);
    H.forEach(T=>{const g=out.par[T.id];if(!g||g.amical)return;vu.gaz++;const tb=g.tableau;if(!tb||!tb.paras.length)return;vu.page++;
      const h=res.find(x=>x.d===T.id||x.e===T.id);const k=h&&(h.d===T.id?0:1);const adv=h&&S.teams[k===0?h.e:h.d],mien=h&&h.o[k].t,leur=h&&h.o[1-k].t;
      tb.paras.forEach(p=>{vu[p.k]=(vu[p.k]||0)+1;const t=p.t.toLowerCase().replace(/\b(votre|vos|mien) [^,.:;!?]+/g,' '); /* votre propre plan peut être nommé */
        if(p.k==='duel'&&adv&&E.estH(adv)&&leur!==mien)nomsDe(leur).forEach(n=>ok(!t.includes(n),'duel : le plan de l\'ami '+adv.court+' n\'est pas nommé (« '+n+' ») : '+p.t));
        if(p.k==='eclaireur'){const m=(S.calendrier[S.jour]||[]).find(z=>z.includes(T.id));const N=m&&S.teams[m[0]===T.id?m[1]:m[0]];
          if(N&&E.estH(N))(S.hist||[]).filter(x=>x.d===N.id||x.e===N.id).slice(-4).forEach(x=>nomsDe(x.o[x.d===N.id?0:1].t).forEach(n=>ok(!t.includes(n),'éclaireur : le plan de l\'ami '+N.court+' n\'est pas nommé (« '+n+' ») : '+p.t)))}
        ok(!/undefined|\{\w+\}|null/.test(p.t),'texte propre : '+p.t)})});
    const C=out.commune;if(C&&C.tableau)C.tableau.forEach(t=>{vu.commune++;Object.keys(E.TACTIQUES).forEach(k=>nomsDe(k).forEach(n=>{if(n.length>4)ok(!t.toLowerCase().includes(n),'édition commune : aucun plan nommé (« '+n+' ») : '+t)}))})}
  if(s===0){E.depouillerMercato(S,[]);E.nouvelleSaison(S)}}
console.log=log;
ok(vu.page>=vu.gaz*.9,'la page « tableau noir » est dans presque toutes les gazettes ('+vu.page+' sur '+vu.gaz+')');
['duel','eclaireur','bilan','stratege','commune'].forEach(k=>ok(vu[k]>0,'rubrique « '+k+' » vue ('+vu[k]+')'));
ok(vu.signature>0,'signatures nouvellement au carnet : '+vu.signature);
ok(E.possPlan('les ombres','votre')==='vos ombres'&&E.possPlan('le verrou','leur')==='leur verrou'&&E.possPlan('équilibré','votre')==='votre plan équilibré','« vos ombres », « leur verrou » (plus de « votre les ombres »)');
process.stdout.write((err?'✗ '+err+' erreur(s)':'OK : le tableau noir ('+JSON.stringify(vu)+')')+'\n');process.exit(err?1:0);
