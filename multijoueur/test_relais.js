// 29/12 (Juju) : la cible visée ou marquée n'est pas (ou plus) sur le terrain → le plus fort des leurs au même poste. node test_relais.js [racine]
const fs=require('fs'),RC=(process.argv[2]||__dirname+'/..')+'/';
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')(),ev=X.ev;
let n=0,ko=0;const v=(c,q)=>{n++;if(!c){ko++;console.log('  ÉCHEC :',q)}};
X.setR(ev('graine')(3));const S0=ev('nouvellePartie')('T','humain');const js=JSON.stringify(S0),PO=['Cogneur','Cogneur','Coureur','Coureur','Passeur','Pilier'];
const puis=ev('puissance');
// une partie neuve à graine fixée : six titulaires, banc = un coureur, réserve = une star coureuse
function monter(g,f){const S=JSON.parse(js);ev('courant')(S);X.setR(ev('graine')(g));const N=(po,x)=>{const p=ev('nouveauJoueur')(S,'humain',14,{poste:po});Object.assign(p,{forme:90,trait:'aucun',don:null,pv:null,sp:0},x);p.f=p.v=p.t=x&&x.q||50;return p};
  const A=S.teams[0],B=S.teams[1];[A,B].forEach(T=>{T.humain=true;T.strat={};T.staff={};T.auto={};T.brassard=null;T.joueurs=PO.map(p=>N(p)).concat([N('Coureur')]);T.joueurs.slice(0,6).forEach(p=>p.titulaire=true);T.joueurs[6].auBanc=true});
  B.joueurs[2].v=B.joueurs[2].t=60;B.joueurs.push(N('Coureur',{q:85}));const st=B.joueurs[7];st.reserve=true;A.joueurs[0].f=90;if(f)f(A,B,st,S);return{S,A,B,st}}
function jouer(M,o,c){X.setR(ev('graine')(c.g));const b={consigne:'normal',plan:1,tactique:'equilibre',ordres:{}};return ev('simMatch')(M.S,M.A,M.B,[Object.assign({},b,{consigne:'brutal'},o),Object.assign({},b,c.eux)])}
const meilleur=(T,po,sauf)=>T.joueurs.filter(p=>p.titulaire&&p.poste===po&&p.id!==sauf).sort((a,b)=>puis(b)-puis(a)||a.id-b.id)[0];
// 1. la star est en réserve : viser et marquer passent au meilleur coureur titulaire
{const M=monter(1),m=meilleur(M.B,'Coureur');const r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'cible',id:M.st.id}}},{g:5});const x=r.reports.find(z=>z.c===0&&z.k==='cible'&&z.m===0);
 v(x&&x.a===m.nom&&x.de===M.st.nom&&!x.parti,'viser un joueur en réserve : report sur le meilleur coureur dès le coup d\'envoi');
 const M2=monter(1),m2=meilleur(M2.B,'Coureur'),r2=jouer(M2,{marque:M2.st.id,marqueur:M2.A.joueurs[1].id},{g:5});v(r2.marques[0]&&r2.marques[0].id===m2.id&&r2.marques[0].par===M2.A.joueurs[1].id,'marquer un joueur en réserve : même marqueur, meilleur coureur')}
// 2. le coup part vraiment sur le remplaçant de mission : autant de coups visés qu'en le visant directement
{let a=0,b=0,c=0;for(let g=0;g<1500;g++){const go=f=>{const M=monter(2),d=meilleur(M.B,'Coureur'),o={ordres:{[M.A.joueurs[0].id]:{k:'cible',id:f(M,d)}}};return jouer(M,o,{g}).ev.filter(e=>e.c===0&&e.vise&&e.v===d.nom).length};a+=go((M,d)=>d.id);b+=go(M=>M.st.id);c+=go(()=>-1)}
 console.log('  victimes sur ordre, meilleur coureur : visé',a,'· par report',b,'· sans ordre',c);v(b>a*.8&&b>c*1.5+5,'le report frappe comme un ordre direct')}
// 3. en cours de match : la cible sort, on passe au suivant ; elle ne revient pas ; tous les effets de marquage sont retirés à la fin
{let relM=0,relC=0,faux=0,sale=0,libre=0,autre=0;for(let g=0;g<800;g++){const M=monter(4,(A,B)=>{B.joueurs[2].trait='verre';B.joueurs[2].f=20}),d=M.B.joueurs[2],nomP=Object.fromEntries(M.B.joueurs.map(p=>[p.nom,p]));
  const r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'cible',id:d.id}},marque:d.id,marqueur:M.A.joueurs[1].id},{g});
  r.reports.filter(x=>x.c===0).forEach(x=>{if(x.k==='marque')relM++;else relC++;if(!nomP[x.a]||x.a===x.de||!x.parti)faux++;else if(nomP[x.a].poste!=='Coureur')autre++});
  M.A.joueurs.concat(M.B.joueurs).forEach(p=>{if(p._marque||p._mcible||p._mde||p._marqueur)sale++});libre+=r.sig.filter(x=>x.k==='marqLibre').length;
  r.marques.forEach(x=>{if(x.b<0||x.occ<0||x.pd<0)faux++})}
 console.log('  reports en cours de match : marquage',relM,'· visée',relC,'· marqueur libéré',libre);v(relM>30&&relC>30,'la mission se reporte en cours de match');v(autre<=(relM+relC)*.03,'un autre poste seulement quand il n\'y a plus de coureur ('+autre+')');v(!faux,'toujours sur un joueur présent, jamais sur le sortant ('+faux+')');v(!sale,'rien ne reste collé aux joueurs après le match')}
// 4. personne à ce poste au coup d'envoi : le plus fort de tous
{const M=monter(6,(A,B,st)=>{st.poste='Passeur';B.joueurs[4].poste='Cogneur'}),fort=M.B.joueurs.filter(p=>p.titulaire).sort((a,b)=>puis(b)-puis(a)||a.id-b.id)[0],r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'cible',id:M.st.id}},marque:M.st.id,marqueur:M.A.joueurs[1].id},{g:9}),L=r.reports.filter(x=>x.c===0&&x.m===0);v(L.length===2&&L.every(x=>x.a===fort.nom),'aucun joueur à ce poste : le plus fort de tous')}
// 4 bis. le seul passeur sort : plus personne à ce poste → celui qui l'a remplacé (un coureur du banc)
{let n1=0,bon=0;for(let g=0;g<900;g++){const M=monter(10,(A,B)=>{B.joueurs[4].trait='verre';B.joueurs[4].f=15}),pa=M.B.joueurs[4],b=M.B.joueurs[6],r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'cible',id:pa.id}}},{g}),x=r.reports.find(z=>z.c===0&&z.de===pa.nom);if(x){n1++;const autres=r.ev.filter(e=>e.c===0&&e.v&&e.v!==pa.nom&&['blesse','grave','mort'].includes(e.k)).length;if(x.a===b.nom||autres)bon++}}console.log('  passeur sorti :',n1,'· vers son remplaçant (ou un autre si le banc a déjà servi) :',bon);v(n1>20&&bon===n1,'à défaut du poste : le remplaçant')}
// 4 ter. protéger : le protégé sort, le garde du corps passe à un coéquipier du même poste
{let n1=0,f=0;for(let g=0;g<900;g++){const M=monter(11,(A,B)=>{A.joueurs[2].trait='verre';A.joueurs[2].f=15}),p=M.A.joueurs[2],r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'garde',id:p.id}}},{g,eux:{consigne:'brutal'}});r.reports.filter(x=>x.c===0).forEach(x=>{if(x.k==='garde'&&x.de===p.nom){n1++;const q=M.A.joueurs.find(z=>z.nom===x.a);if(!q||q.poste!=='Coureur'||q===M.A.joueurs[0])f++}else f++})}console.log('  protégé sorti :',n1);v(n1>20&&!f,'protéger se reporte aussi ('+f+')')}
// 5. la cible est sur le banc et entre : on revient sur elle
{let ret=0,tot=0;for(let g=0;g<800;g++){const M=monter(7,(A,B)=>{B.joueurs[2].trait='verre';B.joueurs[2].f=15}),b=M.B.joueurs[6],r=jouer(M,{marque:b.id,marqueur:M.A.joueurs[1].id},{g});if(r.marques.length>1){tot++;if(r.marques.some(x=>x.id===b.id))ret++}}v(tot>10&&ret>0,'la cible entrée du banc est marquée à son tour ('+ret+' / '+tot+')')}
// 6. La Jambe est une cible comme une autre ; Filou, qu'on ne peut pas viser, est sauté
[['maitre',2],['filou',3]].forEach(([pv,k])=>{const M=monter(8,(A,B)=>{B.joueurs[2].pv=pv}),r=jouer(M,{ordres:{[M.A.joueurs[0].id]:{k:'cible',id:M.st.id}}},{g:4}),x=r.reports.find(z=>z.c===0&&z.m===0);v(x&&x.a===M.B.joueurs[k].nom,'report, '+pv)});
// 7. l'ordre du joueur n'est pas modifié
{const M=monter(9),O={[M.A.joueurs[0].id]:{k:'cible',id:M.st.id}},av=JSON.stringify(O);jouer(M,{ordres:O},{g:3});v(JSON.stringify(O)===av,'les réglages du joueur ne bougent pas')}
// 8. gazette : la ligne existe et dit vrai
{const M=monter(1);M.S.teams.forEach(ev('choisirTitulaires'));const L=ev('choixComptes')(M.S,Object.assign(jouer(monter(1),{marque:M.st.id},{g:5}),{}),0).map(x=>x[1]).filter(t=>/à la place/.test(t));console.log('  ',L.join(' | '));v(L.length>=1,'dit dans la gazette')}
{const M=monter(4),r={dom:0,ext:1,score:[0,0],tactique:['equilibre','equilibre']},P=[true,false].map(deb=>ev('phraseSig')(M.S,r,{m:20,c:0,k:'marqRelais',j:'Anna',v:'Bob',w:'Cid',deb}));console.log('  ',P.join(' | '));v(P.every(t=>/Anna/.test(t)&&/Bob/.test(t)&&/Cid/.test(t)&&!/[{}]/.test(t)),'phrases du marquage')}
console.log((n-ko)+' vérifications réussies, '+ko+' en échec');process.exit(ko?1:0);
