/* 21/12 (Juju) : la répétition des phrases de STRATÉGIE pour un club qui joue le MÊME plan toute la saison (le but de la maîtrise).
   node labo10/mesure_gazette_strat.js [dossier] [graines=3]
   1. Ligue de 8 clubs : chaque ami joue toujours le même plan (consignes permanentes : Mur, Jeu au sol, Pressing, Jeu aérien, Contre, Équilibré),
      une saison complète ; on lit SA gazette (rubriques de l'ami) et l'édition commune.
   2. Solo : le même plan à chaque match (Mur, Jeu au sol, Pressing selon la graine), une saison.
   Phrase de stratégie = phrase qui parle de plan, tableau noir, craie, stratège, rodage, maîtrise, automatismes, évolution/style, variante, contre…
   Répétée = déjà lue par le même lecteur dans la saison (noms et nombres remplacés par #). Cible de Juju : < 5 %. */
const fs=require('fs');const dir=process.argv[2]||'.',NG=+process.argv[3]||3;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},humains,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,courant,choisirTitulaires,G,conseilEntr};')();
const IGN2=new Set(['tag','avenir','prec','sig','de','lieu','nom','tete','race','poste','couleur','cd','ce','dom','ext','nomDom','nomExt']);
const IGN=new Set(['mini','classement','saison','jour','solde','pop','victoire','analyseK','score','histo','comptes','infirmerie','prochain','notes','po','poFin','final','coupe']);
const STRAT=/\bplans?\b|tableau noir|tableaux noirs|\bcraie|stratège|\brod(é|ée|és|age|er)|maîtris|automatism|évolution|\bstyle|variante|contre-attaque|\b(un|le|leur|votre|du|ce|son) contre\b|contré|contrer|pressing|\bmur\b|rempart|ras du sol|jeu au sol|au sol\b|aérien|équilibré|lecture du jeu|\bchaos\b|signature|carnet|éclaireur|schéma|flèches?|partition|recette|répertoire|les yeux fermés/i;
function noms(S){const L=[];S.teams.forEach(T=>{[T.nom,T.court].forEach(n=>n&&L.push(n));T.joueurs.forEach(p=>{if(p.nom){L.push(p.nom);p.nom.split(' ').forEach(x=>x.length>3&&L.push(x))}})});
  if(S.staffMarche)[];return[...new Set(L.filter(x=>typeof x==="string"&&x.length>1))].sort((a,b)=>b.length-a.length)}
const echap=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function normer(t,re){return t.replace(re,'#').replace(/\d+([,.]\d+)?/g,'0').replace(/\s+/g,' ').trim()}
function phrases(o,rub,out,vus){if(o==null)return;if(typeof o==='string'){o.replace(/<[^>]+>/g,' ').split(/(?<=[.!?…»])\s+/).forEach(s=>{s=s.trim();if(s.length>=25)out.push([rub,s])});return}
  if(typeof o!=='object'||vus.has(o))return;vus.add(o);if(Array.isArray(o)){o.forEach(x=>phrases(x,rub,out,vus));return}
  Object.keys(o).forEach(k=>{if(rub===null&&IGN.has(k))return;if(IGN2.has(k))return;phrases(o[k],rub===null?k:rub,out,vus)})}
const TOPS={},CASSE=[];const lecteur=()=>({vus:new Set(),tot:0,rep:0,rub:{}});
function lire(L,gaz,re,rubFixe){const out=[];phrases(gaz,rubFixe||null,out,new Set());const ed=new Set();
  out.forEach(([r,s])=>{if(!STRAT.test(s))return;if(/\{\w+\}|\b(leur|votre|vos|leurs) (leur|votre|vos|leurs)\b|\bundefined\b|\bnull\b/i.test(s))CASSE.push(s);const n=normer(s,re);if(ed.has(n))return;ed.add(n);L.tot++;const R0=L.rub[r]||(L.rub[r]={t:0,p:0});R0.t++;
    if(L.vus.has(n)){L.rep++;R0.p++;TOPS[r+' | '+n]=(TOPS[r+' | '+n]||0)+1}else L.vus.add(n)})}
const A={ami:{tot:0,rep:0,rub:{}},com:{tot:0,rep:0,rub:{}},solo:{tot:0,rep:0,rub:{}}};
const cumul=(X,L)=>{X.tot+=L.tot;X.rep+=L.rep;Object.keys(L.rub).forEach(r=>{const a=X.rub[r]||(X.rub[r]={t:0,p:0});a.t+=L.rub[r].t;a.p+=L.rub[r].p})};
const PLANS=['mur','sol','pressing','aerien','contre','equilibre'];
for(let g=1;g<=NG;g++){
  E.setR(E.graine(700+g));const S=E.nouvelleLigue({nom:'G',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'Club '+'ABCDEF'[i],peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
  if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
  const H=E.humains(S),lec={},com=lecteur();H.forEach((T,k)=>{lec[T.id]=lecteur();E.G(S,T).permanentes={plan:PLANS[(k+g)%PLANS.length],regles:[],rotation:true}});let k=0;
  while(!S.fini&&k++<40){const r=E.jouerJournee(S);const re=new RegExp(noms(S).map(echap).join('|'),'g');if(r&&r.par)H.forEach(T=>r.par[T.id]&&lire(lec[T.id],r.par[T.id],re));if(r&&r.commune)lire(com,r.commune,re,'commune')}
  H.forEach(T=>cumul(A.ami,lec[T.id]));cumul(A.com,com);
  E.setR(E.graine(500+g));const S2=E.nouvellePartie('Gaz',['humain','orque','nain'][g%3]);E.courant(S2);const L2=lecteur();k=0;const plan=['mur','sol','pressing'][g%3];
  while(!S2.fini&&k++<30){if(S2.evt)S2.evt=null;S2.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S2.teams[0]);S2.choix=Object.assign(S2.choix||{},{tactique:plan});const r=E.jouerJournee(S2);const re=new RegExp(noms(S2).map(echap).join('|'),'g');if(r)lire(L2,r,re)}
  cumul(A.solo,L2)}
const pc=X=>(100*X.rep/(X.tot||1)).toFixed(1);
const det=X=>Object.keys(X.rub).sort((a,b)=>X.rub[b].t-X.rub[a].t).map(r=>'    '+r.padEnd(14)+String(X.rub[r].t).padStart(5)+' phrases, '+(100*X.rub[r].p/X.rub[r].t).toFixed(1).padStart(5)+' % déjà lues').join('\n');
console.log('Phrases de STRATÉGIE déjà lues dans la saison, club qui joue toujours le même plan ('+NG+' graines)\n');
console.log('  LIGUE, gazette de chaque ami : '+A.ami.tot+' phrases, '+pc(A.ami)+' % déjà lues\n'+det(A.ami));
console.log('  LIGUE, édition commune : '+A.com.tot+' phrases, '+pc(A.com)+' % déjà lues');
console.log('  SOLO : '+A.solo.tot+' phrases, '+pc(A.solo)+' % déjà lues\n'+det(A.solo));
console.log('\nPHRASES CASSÉES : '+CASSE.length+(CASSE.length?'\n  '+[...new Set(CASSE)].slice(0,10).join('\n  '):''));
console.log('\nRÉSUMÉ : ami '+pc(A.ami)+' % · commune '+pc(A.com)+' % · solo '+pc(A.solo)+' %');
if(process.env.TOP)console.log('\nLES PLUS RÉPÉTÉES :\n'+Object.entries(TOPS).sort((a,b)=>b[1]-a[1]).slice(0,+process.env.TOP).map(([k,v])=>String(v).padStart(4)+'  '+k.slice(0,200)).join('\n'));
