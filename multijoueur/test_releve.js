// 30/12 (Juju) : l'enfant d'un joueur doit être plausible (16 ans au moins, 17 ans d'écart au moins). node test_releve.js [fichier de ligue]
const fs=require('fs'),RC=__dirname+'/../';
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')(),ev=X.ev;
let n=0,ko=0;const v=(c,q)=>{n++;if(!c){ko++;console.log('  ÉCHEC :',q)}};
X.setR(ev('graine')(7));const S=ev('nouvellePartie')('T','humain');ev('courant')(S);const T=S.teams[0],R=ev('VEST').releve,P=()=>ev('parentsPossibles')(S,T);
S.saison=4;S.fame=[];S.morts=[];S.cimetiere=[];while(T.joueurs.length>9)T.joueurs.pop();T.joueurs.forEach(p=>{p.age=25;if(p.race==='mastodonte')p.race='humain'});const p=T.joueurs[0];p.nom='Bruno Tape-Dur';p.leg=null;
v(!R.cond(S,T),'personne en âge : pas d\'enfant');p.age=32;v(!R.cond(S,T),'32 ans : trop jeune pour un enfant de 16 ans');
S.fame.push({titre:'Joueur de la saison',nom:'Aelira Vive-Main',race:'elfe',club:T.court,moi:true,saison:1,poste:'Passeur',detail:'moyenne 8'});T.joueurs[1].nom='Aelira Vive-Main';v(!R.cond(S,T),'un trophée ne fait pas une ancienne gloire');
const tirer=()=>{const L=[];for(let i=0;i<300;i++){X.setR(ev('graine')(100+i));L.push(R.cree(S,T))}return L};
for(const[a,min,max]of[[33,16,16],[34,16,17],[36,16,19]]){p.age=a;v(R.cond(S,T),a+' ans : possible');const L=tirer(),A=L.map(e=>e.p.age);v(Math.min(...A)===min&&Math.max(...A)===max,a+' ans : enfant de '+min+' à '+max+' ('+Math.min(...A)+'-'+Math.max(...A)+')');v(L.every(e=>e.p.nom.endsWith('Tape-Dur')&&e.p.race===p.race&&e.texte.includes('à '+a+' ans')&&e.texte.includes(e.p.age+' ans, même')),'nom, peuple et texte');if(a===33)console.log(' ',L[0].texte)}
p.age=25;S.fame.push({titre:'Jubilé',nom:'Olga Casse-Noix',race:'nain',club:T.court,moi:true,saison:3,poste:'Pilier',detail:'34 ans, 5 saisons au club'});v(P().anciens.length===1&&P().anciens[0].age===35,'retraitée : son âge avance avec les saisons');v(tirer().every(e=>e.p.age>=16&&e.p.age<=18),'enfant de la retraitée');
S.fame.pop();const m=JSON.parse(JSON.stringify(p));m.nom='Igor Sans-Peur';m.age=24;S.cimetiere.push({p:m,club:T.id,s:4});v(!R.cond(S,T),'mort à 24 ans cette saison : pas d\'enfant de 16 ans');m.age=33;v(R.cond(S,T)&&!P().anciens[0].actif,'mort à 33 ans : possible');
(ev('G')(S,T).releves=[]).push('Igor Sans-Peur');v(!R.cond(S,T),'un seul enfant par parent');
if(process.argv[2]){const D=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),E=D.etat||D;ev('humains')(E).forEach(t=>{const q=ev('parentsPossibles')(E,t);console.log('  '+t.nom+' :',q.actifs.concat(q.anciens).map(x=>x.nom+' '+x.age+' ans').join(', ')||'personne pour l\'instant')})}
console.log((ko?'✗ ':'✓ ')+(n-ko)+' vérifications sur '+n);process.exit(ko?1:0);
