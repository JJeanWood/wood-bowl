/* 17/12 : le TROIS-QUARTS et la RECONVERSION. node multijoueur/test_troisquarts.js [dossier du jeu]
   Vérifie : le poste existe partout (tables, squelettes, marché) ; jamais de 3/4 mastodonte ; le 3/4 prend le poste qui manque (titulaire absent,
   sinon le plus gros manque), à TROISQ_K.eff d'un spécialiste ; il efface le malus « sans passeur » ; il ne compte JAMAIS pour les conditions de
   poste des signatures, mais compte pour les peuples, l'âge, l'ancienneté et le banc ; le remplaçant automatique le prend pour un poste manquant,
   après un spécialiste ; la reconversion (une seule fois, coût, un match de stage, malus −15 % qui fond sur 4 matchs, refus) ; le geste de ligue. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n').replace('const TROISQ_EN_PAUSE=true,COHESION_EN_PAUSE=true;','const TROISQ_EN_PAUSE=false,COHESION_EN_PAUSE=false;')+ /* 21/12 : le poste et le stage sont mis de côté ; le test lève les interrupteurs */
  '\nreturn{TQ,TROISQ_K,POSTES,POSTE_IDS,MIN_POSTE,DEMANDE,MV_POSTE,POIDS_POSTE,DONS_POSTE,SUPER_POSTE,NOTE_MARCHE,RECONV,nouvellePartie,nouvelleLigue,nouveauJoueur,rolesTQ,etatsDe,SCHEMAS,onzeDe,camp,apport,apport0:typeof apport0!=="undefined"?apport0:null,'+
  'reconvertir,reconvRefus,coutReconv,postesReconv,appliquerAction,jourCoupe,jouerJournee,choisirTitulaires,graine,courant,migrer,RACE_IDS,setR:f=>{R=f},humains,G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
const TQ=E.TQ;
/* 1) le poste existe partout */
ok(E.POSTE_IDS.includes(TQ),'POSTE_IDS');ok(E.POSTES[TQ].court==='3/4','court « 3/4 »');ok(E.MIN_POSTE[TQ]===0,'MIN_POSTE 0');ok(E.MV_POSTE[TQ]==='coureur','squelette de coureur');
ok(E.DEMANDE[TQ]>0&&E.DEMANDE[TQ]<1,'demande modérée');ok(E.POIDS_POSTE[TQ]&&E.DONS_POSTE[TQ]&&E.SUPER_POSTE[TQ]&&E.NOTE_MARCHE[TQ],'tables du poste');
ok(/Bouche-trou de luxe : il prend la place qui manque/.test(E.POSTES[TQ].role)&&/aucune combinaison de postes/.test(E.POSTES[TQ].role),'infobulle du poste');
E.setR(E.graine(11));const S=E.nouvellePartie('Test','humain');E.courant(S);
{let n=0,tq=0;for(let i=0;i<3000;i++){const p=E.nouveauJoueur(S,E.RACE_IDS[i%E.RACE_IDS.length],0);n++;if(p.poste===TQ){tq++;ok(p.race!=='mastodonte','3/4 mastodonte')}}
  ok(tq/n>.08&&tq/n<.18,'part des 3/4 parmi les nouveaux joueurs : '+(100*tq/n).toFixed(1)+' %');console.log('  part des 3/4 (poste au hasard) : '+(100*tq/n).toFixed(1)+' %')}
ok(E.nouveauJoueur(S,'mastodonte',0,{poste:TQ}).poste==='Pilier','un mastodonte reste pilier');
/* une équipe d'essai : on fabrique les titulaires à la main */
const mk=(poste,o)=>Object.assign(E.nouveauJoueur(S,'humain',0,{poste:poste===TQ?TQ:poste,trait:'aucun'}),{poste,blesse:0,suspendu:0,conge:0,forme:90,titulaire:true},o||{});
const club=L=>{const T={id:50,nom:'Essai',court:'Essai',joueurs:L,liens:[],staff:{},or:100,pop:40,humain:false};return T};
/* 2) le rôle : plus gros manque, puis titulaire absent */
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk(TQ)];const r=E.rolesTQ(P,club(P));ok(r[P[5].id]==='Passeur','sans passeur : le 3/4 joue passeur ('+r[P[5].id]+')')}
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk('Passeur'),mk(TQ)];const r=E.rolesTQ(P,club(P));ok(r[P[5].id]==='Cogneur','deux cogneurs : le 3/4 joue cogneur ('+r[P[5].id]+')')}
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Passeur'),mk(TQ)];const abs=mk('Coureur',{blesse:2});const r=E.rolesTQ(P,club(P.concat([abs])));ok(r[P[5].id]==='Coureur','coureur titulaire blessé : le 3/4 joue coureur ('+r[P[5].id]+')')}
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk('Passeur'),mk(TQ)];const abs=mk('Passeur',{blesse:2});const r=E.rolesTQ(P,club(P.concat([abs])));ok(r[P[6].id]==='Passeur','rien ne manque, le passeur titulaire est absent : le 3/4 joue passeur ('+r[P[6].id]+')')}
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk(TQ),mk(TQ)];const r=E.rolesTQ(P,club(P));ok(Object.values(r).sort().join()==='Coureur,Passeur','deux 3/4 : passeur et coureur ('+Object.values(r)+')')}
/* 3) le malus « sans passeur » disparaît, les signatures de poste restent fermées */
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk(TQ)];const T=club(P);ok(!E.etatsDe(T,P).some(e=>e.id==='sanspas'),'le 3/4 passeur efface « sans passeur »');
  const Q=P.slice(0,5).concat([mk('Cogneur')]);ok(E.etatsDe(club(Q),Q).some(e=>e.id==='sanspas'),'sans 3/4 : « sans passeur »')}
const sig=(k,P,T)=>E.SCHEMAS[k].test(P,{T:T||club(P)});
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk('Passeur'),mk(TQ)];ok(!sig('lecture',P),'Lecture (2 passeurs) : le 3/4 ne compte pas');
  const P2=[mk('Cogneur'),mk('Cogneur'),mk('Passeur'),mk('Coureur'),mk('Coureur'),mk(TQ)];ok(!sig('commando',P2),'Commando (3 coureurs) : le 3/4 ne compte pas');
  const P3=[mk('Cogneur'),mk('Cogneur'),mk(TQ),mk('Coureur'),mk('Coureur'),mk('Passeur')];ok(!sig('belier',P3),'Bélier (3 cogneurs + pilier) : le 3/4 ne compte pas');
  ok(!sig('pelote',[mk('Passeur'),mk(TQ),mk('Coureur'),mk('Coureur'),mk('Cogneur'),mk('Cogneur')]),'Pelote (2 passeurs, 2 coureurs) : le 3/4 ne compte pas');
  ok(!sig('bouclier',[mk(TQ),mk(TQ),mk('Coureur'),mk('Coureur'),mk('Cogneur'),mk('Passeur')]),'Bouclier (2 piliers) : les 3/4 ne comptent pas')}
{const h=(poste,o)=>mk(poste,Object.assign({race:'humain'},o||{}));
  ok(sig('septieme',[h('Cogneur'),h(TQ),mk('Coureur',{race:'orque'}),mk('Coureur',{race:'orque'}),mk('Passeur',{race:'orque'}),mk('Cogneur',{race:'orque'})]),'peuple : un 3/4 humain compte pour 2 humains');
  ok(sig('ballet',[mk(TQ,{race:'elfe'}),mk('Coureur',{race:'elfe'}),mk('Cogneur'),mk('Cogneur'),mk('Passeur'),mk('Coureur')]),'peuple : un 3/4 elfe compte pour le Ballet');
  ok(sig('academie',[mk(TQ,{age:19}),mk('Coureur',{age:20}),mk('Cogneur',{age:19}),mk('Cogneur',{age:21}),mk('Passeur'),mk('Coureur')]),'âge : un 3/4 de 19 ans compte pour l\'Académie');
  ok(sig('vieillegarde',[mk(TQ,{age:33}),mk('Coureur',{age:31}),mk('Cogneur',{age:30}),mk('Cogneur'),mk('Passeur'),mk('Coureur')]),'âge : un 3/4 de 33 ans compte pour la Vieille Garde');
  ok(sig('capitaine',[mk(TQ,{matchs:25}),mk('Coureur',{matchs:1}),mk('Cogneur',{matchs:0}),mk('Cogneur',{matchs:0}),mk('Passeur',{matchs:0}),mk('Coureur',{matchs:0})].map(p=>Object.assign(p,{matchs:p.matchs}))),'ancienneté : un 3/4 de 25 matchs porte le brassard');
  {const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk('Passeur')];const B=[mk(TQ,{titulaire:false}),mk(TQ,{titulaire:false}),mk(TQ,{titulaire:false})];ok(sig('banc',P,club(P.concat(B))),'banc : trois 3/4 remplaçants font chanter le banc')}}
/* 4) en match : le rôle au coup d'envoi, à TROISQ_K.eff d'un spécialiste */
{const P=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),mk(TQ)];const T=club(P);const c=E.camp(T,{},true);const q=P[5];
  ok(q._role==='Passeur','au coup d\'envoi, rôle de passeur ('+q._role+')');const a=E.apport(q),b=E.apport0(q,'Passeur');ok(Math.abs(a.a/b.a-E.TROISQ_K.eff)<1e-9&&Math.abs(a.d/b.d-E.TROISQ_K.eff)<1e-9,'apport = '+E.TROISQ_K.eff+' × celui d\'un passeur aux mêmes notes');
  ok(E.TROISQ_K.eff>=.85&&E.TROISQ_K.eff<=.9,'efficacité entre 85 et 90 %')}
/* 5) le remplaçant automatique (club humain) : le 3/4 pour un poste manquant, après un spécialiste */
{const pas=mk('Passeur',{blesse:2}),cog=mk('Cogneur',{titulaire:false}),tq=mk(TQ,{titulaire:false});const L=[mk('Cogneur'),mk('Cogneur'),mk('Cogneur'),mk('Coureur'),mk('Coureur'),pas,cog,tq];const T=Object.assign(club(L),{humain:true});
  ok(E.onzeDe(T).tit.includes(tq)&&!E.onzeDe(T).tit.includes(cog),'passeur blessé : le 3/4 entre plutôt que le cogneur (placé avant lui sur le banc)');
  const pas2=mk('Passeur',{titulaire:false});T.joueurs.splice(6,0,pas2);ok(E.onzeDe(T).tit.includes(pas2)&&!E.onzeDe(T).tit.includes(tq),'un passeur remplaçant passe avant le 3/4')}
/* 6) des matchs complets avec des 3/4 partout : pas d'erreur, pas de score impossible */
{E.setR(E.graine(5));const S2=E.nouvellePartie('Essai','orque');S2.teams.forEach((T,i)=>{T.joueurs.slice(0,2+i%3).forEach(p=>{if(p.race!=='mastodonte')p.poste=TQ});E.choisirTitulaires(T)});
  let bad=0;for(let j=0;j<6;j++){try{const r=E.jouerJournee(S2);(r&&r.resultats||[]).forEach(x=>{if(!x.score.every(n=>Number.isInteger(n)&&n>=0))bad++})}catch(e){bad++;console.log(e.stack.split('\n').slice(0,3).join('\n'))}}
  ok(!bad,'six journées avec des 3/4 partout');}
/* 7) la reconversion */
{E.setR(E.graine(21));const S3=E.nouvellePartie('Reconv','humain');const T=S3.teams[0];T.or=500;const p=T.joueurs.find(q=>q.poste==='Cogneur'&&q.race!=='mastodonte');p.blesse=0;p.conge=0;
  const c=E.coutReconv(p);ok(c>=E.RECONV.min,'coût au moins '+E.RECONV.min+' po ('+c+')');
  ok(!E.postesReconv(p).includes('Pilier'),'pas de pilier pour un non-mastodonte');ok(E.postesReconv(p).includes(TQ),'le 3/4 est possible');
  const or0=T.or;const r=E.reconvertir(S3,p.id,'Passeur');ok(r.ok,'reconversion acceptée');ok(T.or===or0-c,'payée '+c+' po');
  ok(p.poste==='Passeur'&&p.reconverti&&p.reconverti.de==='Cogneur'&&p.reconverti.vers==='Passeur'&&p.reconverti.saison===S3.saison,'marqueur reconverti {de,vers,saison}');
  ok(p.conge===1&&p.enStage&&p.apprend===E.RECONV.matchs,'un match de stage, puis '+E.RECONV.matchs+' matchs à apprendre');
  ok((S3.lignesGaz||[]).some(t=>t.includes(p.nom)),'une brève dans la gazette');
  ok(E.reconvertir(S3,p.id,'Coureur').erreur,'impossible de recommencer');
  const m=T.joueurs.find(q=>q.race==='mastodonte');if(m)ok(E.reconvertir(S3,m.id,'Cogneur').erreur&&!E.postesReconv(m).length,'un mastodonte reste pilier');
  const q=T.joueurs.find(x=>x!==p&&x.race!=='mastodonte'&&!x.reconverti);q.blesse=0;q.conge=0;ok(E.reconvertir(S3,q.id,'Pilier').erreur,'un non-mastodonte ne devient pas pilier');
  T.or=1;ok(/po/.test(E.reconvertir(S3,q.id,'Coureur').erreur||''),'caisse insuffisante');T.or=500;
  /* le malus qui fond : −15 %, −11,25 %, −7,5 %, −3,75 %, puis plus rien */
  const k=n=>{p.apprend=n;const a=E.apport(p,'Passeur'),b=E.apport0(p,'Passeur');return a.a/b.a};ok(Math.abs(k(4)-.85)<1e-9&&Math.abs(k(3)-.8875)<1e-9&&Math.abs(k(1)-.9625)<1e-9&&k(0)===1,'malus −15 % décroissant');p.apprend=4;
  /* en vrai : un match d'absence, puis 4 matchs à apprendre */
  p.titulaire=true;const seq=[];for(let j=0;j<6&&!S3.fini;j++){/* 27/12 : un jour de coupe sans match pour nous n'est pas un match d'apprentissage */{const jc=E.jourCoupe(S3);if(jc&&!jc.dans(0)){j--;if(S3.evt)S3.evt=null;E.jouerJournee(S3);continue}}p.titulaire=true;p.blesse=0;p.suspendu=0;p.forme=Math.max(p.forme,80);if(S3.evt)S3.evt=null;E.jouerJournee(S3);if(p.mort){p.mort=false;if(!T.joueurs.includes(p))T.joueurs.push(p)}seq.push((p.conge||0)+':'+(p.apprend||0))}
  ok(seq.join(' ')==='0:4 0:3 0:2 0:1 0:0 0:0','stage puis apprentissage : '+seq.join(' '));
  ok(E.migrer(JSON.parse(JSON.stringify(S3))).teams[0].joueurs.find(x=>x.id===p.id).poste==='Passeur','la sauvegarde garde le nouveau poste')}
/* 8) un 3/4 survit au chargement d'une sauvegarde (l'ancienne conversion des trois-quarts d'avant est retirée) */
{E.setR(E.graine(31));const S4=E.nouvellePartie('Charge','nain');const p=S4.teams[0].joueurs.find(q=>q.race!=='mastodonte');p.poste=TQ;const o=E.migrer(JSON.parse(JSON.stringify(S4)));ok(o.teams[0].joueurs.find(x=>x.id===p.id).poste===TQ,'un 3/4 reste un 3/4 après migrer()')}
/* 9) le geste de ligue */
{E.setR(E.graine(41));const L=E.nouvelleLigue({nom:'T',clubs:[{nom:'A',peuple:'humain'},{nom:'B',peuple:'orque'}]});const[A,B]=E.humains(L);
  [A,B].forEach(T=>{for(let i=0;i<8;i++){const p=E.nouveauJoueur(L,'humain',0,{poste:['Cogneur','Coureur','Passeur'][i%3]});T.joueurs.push(p)}T.or=200});L.phase='saison';
  const p=A.joueurs[0],q=B.joueurs[0];
  ok(E.appliquerAction(L,A,{k:'reconversion',id:q.id,v:'Coureur'}).erreur,'ligue : pas le joueur d\'un autre');
  const or0=A.or,r=E.appliquerAction(L,A,{k:'reconversion',id:p.id,v:TQ});ok(r.ok&&p.poste===TQ&&A.or===or0-E.coutReconv(p),'ligue : reconversion en 3/4 payée');
  ok(E.appliquerAction(L,A,{k:'reconversion',id:p.id,v:'Coureur'}).erreur,'ligue : une seule fois');
  ok(E.appliquerAction(L,A,{k:'reconversion',id:A.joueurs[1].id,v:'Pilier'}).erreur,'ligue : pas de pilier');
  A.or=0;ok(E.appliquerAction(L,A,{k:'reconversion',id:A.joueurs[1].id,v:'Passeur'}).erreur,'ligue : caisse vide');
  ok((L.ligueNews||[]).some(x=>x.t.includes(p.nom)),'ligue : la brève passe aux nouvelles de la ligue')}
console.log(err?err+' erreur(s)':'OK : trois-quarts et reconversion');process.exit(err?1:0);
