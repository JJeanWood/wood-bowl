/* 01/01/2027 (Juju : « que la barre de la gazette soit la vraie ») : le pourcentage annoncé = le match rejoué. node multijoueur/test_vraies_chances.js */
const{charger}=require('./construire.js');const fs=require('fs'),path=require('path');
const SRC=require('./construire.js').source();const E=new Function(SRC+'\nreturn{ev:s=>eval(s)}')().ev;
let ko=0;const v=(c,t)=>{console.log((c?'  ✓ ':'  ✗ ')+t);if(!c)ko++};
E('R=graine(5)');const L=E('nouvelleLigue')({nom:'V',taille:6,clubs:['A','B','C','D','E','F'].map(x=>({nom:'FC '+x,peuple:'humain'})),reglages:{}});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E('humains')(L).forEach((T,k)=>L.draft.vivier.filter((p,i)=>i%6===k).slice(0,9).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E('plancherDe')(p)})));E('depouillerDraft')(L,M)}
if(L.phase==='draft'){L.draft=null;E('demarrerSaison')(L)}for(let j=0;j<2;j++)E('jouerJournee')(L);const brut=JSON.stringify(L),charge=()=>{const S=JSON.parse(brut);E('courant')(S);return S};
const jouer=(S,pre)=>{E('R=graine(77)');E('VRAI').pre=pre||null;try{return E('jouerJournee')(S,{})}finally{E('VRAI').pre=null}};
const S0=charge(),o0=jouer(S0),P=(()=>{const S=charge();E('R=graine(77)');const a=JSON.stringify(S),r=E('R')();E('R=graine(77)');const L=E('matchsAPrevoir')(S,{});v(JSON.stringify(S)===a,'relever les matchs ne touche pas à la ligue');v(E('R')()===r,'ni au hasard');return L})();
v(P.length===3,'trois matchs relevés');const pre={};let t=Date.now();P.forEach(q=>{const c=E('chancesMatch')(JSON.parse(JSON.stringify(q)));pre[q.cle]=c});
v(Object.values(pre).every(c=>c&&c.n===250&&c.v+c.d<=250),'chaque match rejoué 250 fois ('+Math.round((Date.now()-t)/3)+' ms par match, paquet de '+Math.round(JSON.stringify(P[0]).length/1024)+' Ko)');
const S1=charge(),o1=jouer(S1,pre);v(JSON.stringify(S1.teams.map(T=>[T.pts,T.bp,T.bc,T.joueurs.map(p=>p.forme)]))===JSON.stringify(S0.teams.map(T=>[T.pts,T.bp,T.bc,T.joueurs.map(p=>p.forme)])),'les résultats du match ne changent pas');
const K=E('VRAI_K').formule;let bons=0;Object.keys(pre).forEach(cle=>{const[h,a]=cle.split('-').map(Number),c=pre[cle],f=o0.par[h].pourquoi,q=o1.par[h].pourquoi,att=(c.v+K*f.v/100)/(c.n+K)*100;if(Math.abs(q.v-att)<=1.6&&Math.abs(q.v+q.n+q.d-100)<=1&&Math.abs(o1.par[a].pourquoi.d-q.v)<=1)bons++;else console.log(cle,c,f.v,q.v,att)});
v(bons===3,'la gazette des deux clubs annonce ce compte (les mêmes chiffres, vus de chaque côté)');
(async()=>{/* le serveur : avec, sans réponse, avec une fonction en panne */
  const F=E('prevoirChances'),S=charge();E('R=graine(3)');const r0=(()=>{const g=E('R');const x=[];return x})();
  const p1=await F({chances:async q=>E('chancesMatch')(q)},S,{}),p2=await F({},S,{}),p3=await F({chances:async()=>{throw new Error('panne')}},S,{});
  v(p1&&Object.keys(p1).length===3,'le serveur reçoit les trois comptes');v(p2===null&&p3===null,'sans la fonction, ou en panne : la formule, et la journée se joue');
  console.log(ko?'ÉCHEC : '+ko:'OK : la barre de la gazette est le match rejoué');process.exit(ko?1:0)})();
