/* Pilote automatique de la draft : node multijoueur/test_draft_auto.js
   Un ami qui ne mise rien doit quand même repartir avec une équipe complète, payée, et sans hasard ajouté. */
const fs=require('fs');const dir=process.argv[2]||'.';
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=()=>new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn {nouvelleLigue,depouillerDraft,humains,plancherDe,valeur,graine,setR:f=>{R=f},G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
function partie(J,seed){J.setR(J.graine(seed));
  const S=J.nouvelleLigue({nom:'T',taille:8,reglages:{},clubs:['humain','orque','nain','elfe','elfenoir','gobelin'].map((p,i)=>({nom:'C'+i,pseudo:'p'+i,peuple:p,couleur:'#123'}))});
  const H=J.humains(S),oubli=H[seed%6];
  const mises=()=>{const M=[];H.forEach(T=>{if(T===oubli)return;S.draft.vivier.slice(0,14).forEach((p,k)=>{if((k+T.id)%3===0)M.push({club:T.id,joueur:p.id,montant:Math.round(J.plancherDe(p)*1.4)})})});return M};
  const r1=J.depouillerDraft(S,mises());ok(r1.auto.includes(oubli.id),'le club sans mise est repéré au 1er tour');
  J.depouillerDraft(S,mises());
  ok(oubli.joueurs.length>=6,'au moins 6 joueurs après la draft : '+oubli.joueurs.length);
  ok(oubli.or<260&&oubli.or>=0,'il a dépensé, sans dette : '+oubli.or);
  ok((J.G(S,oubli).vestEcho||[]).some(t=>t.includes('pilote automatique')),'il est prévenu');
  return JSON.stringify(S.teams.map(T=>T.joueurs.map(p=>p.id)))}
for(let s=1;s<=12;s++){const a=partie(E(),s),b=partie(E(),s);ok(a===b,'draft rejouable à l\'identique (graine '+s+')')}
console.log(err?'ÉCHECS : '+err:'Tout est bon : un club sans mise repart avec une équipe complète, payée, prévenu, et la draft reste rejouable.');
