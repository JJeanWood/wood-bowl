/* 21/12 (Juju) : les exécutants du plan (EXE_K). node multijoueur/test_executants.js [dossier] */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};E.setR(ev('graine')(31));const exe=ev('executants'),K=ev('EXE_K');
const J=(po,n)=>{const p={id:Math.random(),poste:po,f:n,v:n,t:n,forme:80};return p};
/* relatif : des coureurs meilleurs que le reste → Contre solide ; le même effectif, tout relevé de 20 points, reste presque au même niveau (petite part absolue seulement) */
const P=[J('Coureur',70),J('Coureur',70),J('Cogneur',55),J('Cogneur',55),J('Cogneur',55),J('Passeur',55)];
const e=exe({},'contre',P,P);ok(e.txt==='solides'&&e.f>1,'coureurs au-dessus du reste : Contre « solides » ('+e.s+', ×'+e.f.toFixed(2)+')');
const p2=exe({},'pressing',P,P);ok(p2.txt==='faibles'&&p2.f<1,'cogneurs en dessous : Pressing « faibles » ('+p2.s+')');
const Q=P.map(p=>Object.assign({},p,{f:p.f+20,v:p.v+20,t:p.t+20}));const e2=exe({},'contre',Q,P);ok(Math.abs(e2.f-e.f)<=.11&&e2.f>=e.f,'le même effectif 20 points plus fort ne gagne qu\'un peu (×'+e.f.toFixed(2)+' → ×'+e2.f.toFixed(2)+')');
ok(exe({},'equilibre',P,P).f===1,'Équilibré : pas de postes clés');ok(exe({},'verrou',P,P).f===exe({},'mur',P,P).f,'une variante hérite de sa couleur');
ok(exe({},'lecture',[J('Passeur',40),J('Cogneur',80),J('Cogneur',80),J('Coureur',80),J('Coureur',80),J('Cogneur',80)],P).f===1,'la Lecture n\'est jamais diminuée');
const b=exe({},'contre',P.map((p,i)=>i<2?Object.assign({},p,{f:99,v:99,t:99}):p),P);ok(b.f<=K.max&&exe({},'contre',[J('Cogneur',60)],P).f>=K.min,'bornes ×'+K.min+' à ×'+K.max);
/* en match : la page « Pourquoi ? » peut citer les exécutants */
{const S=ev('nouvellePartie')('FC E','nain');const A=S.teams[0],B=S.teams[1];ev('choisirTitulaires')(A);ev('choisirTitulaires')(B);let vu=0;
  for(let s=0;s<80;s++){E.setR(ev('graine')(900+s));const r=ev('simMatch')(S,A,B,[{consigne:'normal',plan:1,tactique:'pressing',ordres:{}},{consigne:'normal',plan:1,tactique:'sol',ordres:{}}]);const x=ev('expliquerMatch')(S,r,0);
    if(r.facteurs&&r.facteurs[0].executants)vu++}ok(vu>0,'le facteur « exécutants » est noté au coup d\'envoi ('+vu+'/80)')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : exécutants du plan (postes clés, relatif, bornes, Lecture intacte)\n');process.exit(err?1:0);
