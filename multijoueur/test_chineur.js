/* 18/12 (MAJ inter saison 1-2, étape 7) : le chineur revu. node multijoueur/test_chineur.js [dossier du jeu]
   Ses trouvailles suivent le niveau de la ligue, environ une sur quatre est une bonne affaire avec un bon chineur, il y a des flops (faux cadres voulus)
   et des pépites cachées, la fourchette d'estimation se resserre avec son niveau, le profil reste secret. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{petitAFaim,PETIT_REMISE,offrePrivee,fourchetteChine,refLigue,nouvelleLigue,depouillerDraft,demarrerSaison,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,notePoste,valeur,coefPrix,PRIX_MARCHE,marge,courant,vuePour,G,refMarchePoste};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const vv=p=>Math.max(5,Math.round(E.valeur(p)*E.PRIX_MARCHE*E.coefPrix(p))),moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
E.setR(E.graine(62));const L=E.nouvelleLigue({nom:'Chine',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach(T=>{L.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}for(let j=0;j<4;j++)E.jouerJournee(L);E.courant(L);
const ref=E.refMarchePoste(L,'tous') /* 19/12 (cap à long terme) : « le niveau de la ligue » = l'échelle ancrée (dans une ligue neuve, 5 points sous la moyenne des amis) */,T=E.humains(L)[0];const lar=[];
[[-1,'aucun'],[1,'correct'],[2,'bon'],[4,'légendaire']].forEach(([nv,nom])=>{if(nv<0)delete T.staff.chin;else T.staff.chin={nom:'X',niv:nv,prime:0,sal:0};
  const O=[];for(let k=0;k<500;k++){const p=E.offrePrivee(L,T,false,null);if(!p.leg)O.push(p)}
  const faim=E.petitAFaim(L,T)?E.PETIT_REMISE:1 /* 18/12 : la remise du petit qui a faim ne compte pas comme bonne affaire */,r=O.map(p=>p.prixP/faim/vv(p)),bon=O.filter((p,k)=>r[k]<=.8).length/O.length,flop=O.filter((p,k)=>r[k]>=1.3||E.notePoste(p)<=E.notePoste(p,p.vu)-5).length/O.length;
  const note=moy(O.map(p=>E.notePoste(p)));lar.push(moy(O.map(p=>{const f=E.fourchetteChine(T,p);return f[1]-f[0]})));
  if(nv>=1){ok(bon>=.15&&bon<=.4,nom+' : bonnes affaires '+Math.round(bon*100)+' % (vers 1 sur 4)');ok(Math.abs(note-ref)<=3,nom+' : au niveau de la ligue ('+note.toFixed(1)+' contre '+ref.toFixed(1)+')')}
  ok(flop>0,nom+' : des flops existent ('+Math.round(flop*100)+' %)');ok(O.some(p=>p.profilChine==='pepite'&&p.age<=21),nom+' : des pépites cachées');
  if(nom==='légendaire')ok(flop<.1,'légendaire : presque plus de flops')});
ok(lar[0]>lar[1]&&lar[1]>lar[2]&&lar[2]>=lar[3],'la fourchette se resserre avec le niveau ('+lar.map(x=>'±'+(x/2).toFixed(1)).join(' → ')+')');
/* la vue : fourchette envoyée, profil secret */
{T.staff.chin={nom:'X',niv:2,prime:0,sal:0};E.G(L,T).marcheP=[E.offrePrivee(L,T,false,null)];const V=E.vuePour(L,T.id);const q=V.teams.find(x=>x.id===T.id).gest.marcheP[0];
  ok(q&&Array.isArray(q.fourchette)&&!('profilChine' in q),'vue : la fourchette est envoyée, le profil reste secret')}
console.log(err?'✗ '+err+' erreur(s)':'OK : le chineur revu');process.exit(err?1:0);
