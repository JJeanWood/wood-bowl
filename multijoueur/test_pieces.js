/* 19/12 (décision de Juju) : les six pièces de Krom ne touchent plus au match ; chacune a un DON et une MALÉDICTION hors du terrain (PIECES_K).
   node multijoueur/test_pieces.js [dossier du jeu]
   1. aucune pièce ne change un score à graine égale (simMatch et première journée, avec ou sans pièces) ;
   2. chaque don et chaque malédiction se déclenche ;
   3. le murmure du Casque n'est envoyé qu'au détenteur (vuePour). */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{PIECES_K,RELIQUES,relique,simMatch,jouerJournee,nouvellePartie,nouvelleLigue,depouillerDraft,demarrerSaison,humains,graine,setR:f=>{R=f},getR:()=>R,plancherDe,courant,G,vuePour,'+
  'piecesAuCoupDeSifflet,piecesApresMatch,guerisonPiece,funeraillesPiece,gainPiece,espoirPiece,staffPiece,murmureCasque,enterrer,releverCimetiere,detient,EPITAPHES_LEG,'+
  'choisirTitulaires,onzeDe,migrer,expliquerMatch,attribuerRelique,classement,depouillerEspoirs,creerDraftEspoirs,CAP_K,STATS,suitesReliques};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
const cp=o=>JSON.parse(JSON.stringify(o));
function ligue(seed){E.setR(E.graine(seed));const L=E.nouvelleLigue({nom:'K',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain','gobelin','elfenoir'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%6===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
  if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}E.courant(L);return L}
const donner=(L,map)=>{L.reliques={liste:Object.entries(map).map(([k,id],i)=>({k,club:id,nom:L.teams[id].court,t:i+1})),prochaine:6,n:6,reveils:0,log:[]}};
ok(E.RELIQUES.length===6&&E.RELIQUES.every(r=>r.don&&r.mal&&!r.att&&!r.def),'six pièces, chacune un don et une malédiction, plus aucun bonus att/def');
ok(!E.RELIQUES.some(r=>/%\s*en (défense|attaque)/.test(r.don+r.mal)),'aucun texte « % en défense / attaque »');

/* ---------- 1. aucun effet sur le match ---------- */
{let n=0,diff=0,facteurs=0;
  for(let s=1;s<=12;s++){const L0=ligue(100+s);const H=E.humains(L0);const ids=L0.teams.map(T=>T.id);
    const A=cp(L0),B=cp(L0);donner(B,{casque:ids[0],buste:ids[1],brasg:ids[2],brasd:ids[3],jambeg:ids[4],jambed:ids[5]});
    /* simMatch direct, même graine */
    [A,B].forEach(X=>{E.courant(X);X.teams.forEach(T=>E.choisirTitulaires(T))});
    for(let k=0;k<4;k++){const sc=[];[A,B].forEach(X=>{const Y=cp(X);E.courant(Y);E.setR(E.graine(9000+s*31+k));const r=E.simMatch(Y,Y.teams[ids[k]],Y.teams[ids[(k+1)%ids.length]],[{},{}]);sc.push(JSON.stringify([r.score,r.ev.length,E.getR()()]));
      const f=JSON.stringify(r.pourquoi||r.fac||'');if(/reliques|casque/i.test(f))facteurs++});n++;if(sc[0]!==sc[1])diff++}
    /* première journée complète, avec ou sans pièces */
    const a=cp(L0),b=cp(L0);donner(b,{casque:ids[0],buste:ids[1],brasg:ids[2],brasd:ids[3],jambeg:ids[4],jambed:ids[5]});
    E.courant(a);E.setR(E.graine(777+s));const ra=E.jouerJournee(a);E.courant(b);E.setR(E.graine(777+s));const rb=E.jouerJournee(b);n++;
    const scores=X=>X.hist.filter(h=>h.s===X.saison).map(h=>h.sc.join('-')).join(',');if(scores(a)!==scores(b))diff++;
    if(/Les reliques de Krom|Le Casque de Krom/.test(JSON.stringify(rb&&rb.par&&Object.values(rb.par).map(g=>g.pourquoi)||'')))facteurs++}
  ok(!diff,'même graine, mêmes scores et même hasard consommé avec ou sans pièces ('+n+' comparaisons, '+diff+' différences)');
  ok(!facteurs,'les pièces n\'apparaissent jamais dans les facteurs du match (page « Pourquoi ? »)')}
{const src=fs.readFileSync(dir+'/moteur.js','utf8');ok(!/X\('reliques'|X\('casque'/.test(src)&&!/reliques:'Les reliques de Krom'/.test(src),'moteur : plus de facteur « reliques » ni « casque »')}

/* ---------- 2. dons et malédictions ---------- */
const L=ligue(7);const H=E.humains(L);const [A,B,C]=H;E.courant(L);
/* Casque : Cauchemars + murmure (privé) */
{donner(L,{casque:A.id});const avant={};A.joueurs.forEach(p=>avant[p.id]=p.forme);E.G(L,A).lignesGaz=[];
  E.piecesApresMatch(L,[]);const bas=A.joueurs.filter(p=>p.forme===Math.max(5,avant[p.id]-E.PIECES_K.cauchemar)&&avant[p.id]!==p.forme);
  ok(bas.length===1,'Casque, malédiction : un joueur perd '+E.PIECES_K.cauchemar+' de forme');ok((E.G(L,A).lignesGaz||[]).some(t=>/forme/.test(t)),'Casque : la ligne des cauchemars dans la gazette');
  E.murmureCasque(L);{const m0=E.G(L,A).murmure,adv=m0&&L.teams.find(T=>T.court===m0.advNom);if(adv){(L.hist=L.hist||[]).push({s:L.saison,j:0,d:adv.id,e:A.id,o:[{t:'sol'},{t:'mur'}],sc:[0,0]},{s:L.saison,j:0,d:B.id,e:adv.id,o:[{t:'mur'},{t:'sol'}],sc:[0,0]});delete E.G(L,A).murmure;E.murmureCasque(L)}}const m=E.G(L,A).murmure;ok(m&&m.advNom&&m.note&&m.note.mot&&m.plan==='sol'&&m.planN===2,'Casque, don : le crâne murmure (plan favori '+(m&&m.plan)+', note « '+(m&&m.note&&m.note.q)+' »)');
  const vA=E.vuePour(L,A.id),vB=E.vuePour(L,B.id);const TA=vA.teams.find(T=>T.id===A.id),TB=vB.teams.find(T=>T.id===A.id);
  ok(TA.gest&&TA.gest.murmure&&TA.gest.murmure.note,'vuePour : le détenteur reçoit le murmure');ok(!TB.gest&&!JSON.stringify(vB).includes('"murmure"'),'vuePour : les autres amis ne le voient pas');
  donner(L,{casque:B.id});E.murmureCasque(L);ok(!E.G(L,A).murmure,'Casque volé : plus de murmure pour l\'ancien détenteur')}
/* Buste : offrande + miracle (une fois par saison) */
{const mk=(T,p)=>{p.mort=true;p.mortInfo={par:'X'};const i=0;return{dom:T.id,ext:(T.id+1)%L.teams.length,score:[0,1],ev:[{k:'mort',c:1,vid:p.id}],joueurs:[[{id:p.id,perf:{mort:1}}],[]]}};
  donner(L,{buste:B.id});B.or=50;const p=B.joueurs[0];const res=mk(B,p);E.piecesAuCoupDeSifflet(L,[res]);
  ok(!p.mort&&p.blesse===E.PIECES_K.busteBlesse&&res.ev[0].k==='grave','Buste, don : le mort survit, blessure grave ('+p.blesse+' matchs)');
  ok((B._rev||[]).some(x=>x.po===-E.PIECES_K.offrande),'Buste, malédiction : l\'offrande dans les comptes');B._rev=[];
  const q=B.joueurs[1];E.piecesAuCoupDeSifflet(L,[mk(B,q)]);ok(q.mort,'Buste : une seule fois par saison');q.mort=false;delete q.mortInfo;
  L.reliques.liste[0].sauve=0;B.or=0;B._rev=[];const r2=B.joueurs[2];E.piecesAuCoupDeSifflet(L,[mk(B,r2)]);ok(r2.mort&&!(B._rev||[]).length,'Buste : caisse vide, pas d\'offrande, pas de miracle');r2.mort=false;delete r2.mortInfo;B.or=50;B._rev=[];delete L._detPieces}
/* Bras gauche : ferveur arrachée + billetterie */
{donner(L,{brasg:A.id});A.pop=50;B.pop=50;E.piecesApresMatch(L,[{dom:A.id,ext:B.id,score:[2,1]}]);ok(A.pop===51&&B.pop===49,'Bras gauche, don : +1 de ferveur pour le vainqueur, −1 pour le vaincu');
  A.pop=50;B.pop=50;E.piecesApresMatch(L,[{dom:A.id,ext:B.id,score:[0,1]}]);ok(A.pop===50&&B.pop===50,'Bras gauche : rien en cas de défaite du détenteur');
  donner(L,{brasg:A.id});const r=E.jouerJournee(L);const g=r&&r.par&&r.par[A.id];const txt=JSON.stringify(g||{});ok(/Les supporters ont peur/.test(txt),'Bras gauche, malédiction : billetterie amputée dans les comptes')}
/* Bras droit : guérison + préparateur */
{donner(L,{brasd:C.id});const p=C.joueurs[0];p.blesse=2;p.frais=true;E.guerisonPiece(L,C,p);ok(p.blesse===1,'Bras droit, don : une blessure dure un match de moins');p.blesse=0;delete p.frais;
  const q=A.joueurs[0];q.blesse=2;q.frais=true;E.guerisonPiece(L,A,q);ok(q.blesse===2,'Bras droit : rien pour les autres clubs');q.blesse=0;delete q.frais;
  C.staff=C.staff||{};const sv=C.staff.prep;C.staff.prep={sal:8};ok(E.staffPiece(L,C)===2,'Bras droit, malédiction : préparateur +25 %');C.staff.prep={sal:1};ok(E.staffPiece(L,C)===1,'Bras droit : 1 po au moins');
  if(sv)C.staff.prep=sv;else delete C.staff.prep;ok(E.staffPiece(L,A)===0,'Bras droit : rien pour les autres')}
/* Jambe gauche : épitaphe de légende, premiers relevés, funérailles */
{donner(L,{jambeg:A.id});const p=A.joueurs[A.joueurs.length-1],q=B.joueurs[B.joueurs.length-1];L.cimetiere=[];
  E.enterrer(L,B,q,3);E.enterrer(L,A,p,3);const c=L.cimetiere.find(x=>x.p.id===p.id);ok(c&&c.legende&&E.EPITAPHES_LEG.includes(c.ep),'Jambe gauche, don : épitaphe de légende');
  ok(!L.cimetiere.find(x=>x.p.id===q.id).legende,'Jambe gauche : pas pour les autres');
  const M=cp(L);M.mvDebloques=true;const rel=E.releverCimetiere(M,false)||[];ok(rel.length===2&&rel[0].id===p.id,'Jambe gauche, don : ses morts se relèvent les premiers');
  A._rev=[];E.funeraillesPiece(L,A,p);ok((A._rev||[]).some(x=>x.po===-E.PIECES_K.funerailles),'Jambe gauche, malédiction : funérailles '+E.PIECES_K.funerailles+' po');A._rev=[];
  const ia=L.teams.find(T=>!T.humain);if(ia){donner(L,{jambeg:ia.id});const o=ia.or||0;E.funeraillesPiece(L,ia,ia.joueurs[0]);ok(ia.or===o-E.PIECES_K.funerailles,'Jambe gauche : l\'ordinateur paie aussi')}}
/* Jambe droite : espoirs + entraînement */
{donner(L,{jambed:C.id});const q=cp(C.joueurs[0]);q.cap={};E.STATS.forEach(k=>{q[k]=40;q.cap[k]=60});E.espoirPiece(L,C,q);ok(E.STATS.every(k=>q.cap[k]===60+E.PIECES_K.espoirCap)&&q.capPiece,'Jambe droite, don : +'+E.PIECES_K.espoirCap+' de plafond à l\'espoir');
  const q2=cp(q);q2.cap={};E.STATS.forEach(k=>q2.cap[k]=60);E.espoirPiece(L,A,q2);ok(E.STATS.every(k=>q2.cap[k]===60),'Jambe droite : rien pour les autres');
  E.courant(L);
  const tri=C.joueurs.filter(p=>!p.mort&&!p.temp&&!p.krom&&!p.mercenaire);const res=tri.map(p=>E.gainPiece(C,p,3));ok(res.filter(x=>x===2).length===E.PIECES_K.lourds&&res.filter(x=>x===3).length===tri.length-E.PIECES_K.lourds,'Jambe droite, malédiction : les 2 meilleurs progressent 30 % moins vite');
  ok(E.gainPiece(A,A.joueurs[0],3)===3,'Jambe droite : rien pour les autres')}
/* les brèves : plus de « % en défense », le don et le prix sont dits */
{const M=cp(L);M.reliques={liste:[],prochaine:0,n:0,reveils:0,log:[]};M.coupe=null;delete M.po;E.courant(M);E.attribuerRelique(M);const t=(M.reliques.log||[]).join(' ');
  ok(/Don : /.test(t)&&/Prix : /.test(t)&&!/% en défense/.test(t),'brève de remise : don et prix, sans bonus de match')}
/* une saison entière avec les six pièces dispersées, puis l'intersaison : sans erreur */
{const M=ligue(31);const ids=M.teams.map(T=>T.id);donner(M,{casque:ids[0],buste:ids[1],brasg:ids[2],brasd:ids[3],jambeg:ids[4],jambed:ids[5]});E.courant(M);let k=0,e=null;
  try{while(!M.fini&&M.phase==='saison'&&k++<40)E.jouerJournee(M)}catch(x){e=x}ok(!e,'une saison complète avec les six pièces ('+(e&&e.stack)+')');
  ok(!M._detPieces,'pas de trace temporaire dans la sauvegarde');ok(E.migrer(cp(M)),'sauvegarde rechargée')}
console.log=log;console.log(err?'✗ '+err+' erreur(s)':'OK : pièces de Krom (dons et malédictions, aucun effet sur le match)');process.exit(err?1:0);
