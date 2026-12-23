// Relecture : inventaire des réserves de phrases de la gazette. node labo10/relecture/inventaire.js > labo10/relecture/inventaire.md
// Trois états : A = 16/12 (/home/claude/gazette-avant), B = 21/12 avant relecture (/home/claude/wood-bowl, commit 7e72c4b), N = après relecture (ce dossier).
const fs=require('fs'),path=require('path');const {parse}=require('./reserves.js');
const A='/home/claude/gazette-avant',B=process.env.BASE||'/home/claude/wood-bowl',N=path.join(__dirname,'../..');
const NOMS=['GAB','TITRES','CHAPOS','BREVES','VERDICTS','GZ_PLAN','REMPLACANT','PERSONNE','COMMENTS','COMPO','TITRES_COMPO','COMPO_BREVE','COMPO_CHAPO','ANA','GASPARD_DEBUT','GASPARD_FIN','GASPARD_COEUR','GASPARD_DETAIL','HOROSCOPE','LECTEURS','LIEUX','COURRIER','COURRIER_REP','RC_ARBITRES','RC_TXT','RC_RIV','GZ_COUP_OK','GZ_COUP_OK2','GZ_COURT','GZ_SURNOMS','GZ_SURNOM_TXT','GZ_SURNOMS_H','GZ_SURNOMS_H_TXT','GZ_JAL','GZ_VERDICTS','GZV','GZC','GZ_ITW','GZ_LET','GZ_SIGN','GZ_BR','GZ_CHIFFRES','GZ_ALLER','GZ_ENVEUT','GZ_HORO_R','GZ_DESSIN','TN_IMG','TN_SIG','TN_DUEL','TN_COMMENT','TN_ECL','TN_SIGNEW','TN_BILAN','TN_STRAT','TN_ATTR','TN_TITRES','TN_ECL_MAIT','TN_AUTO','TN_STYLE','TN_MAIT','TN_LIGUE','CAP_MOT','CAP_SORTI','CAP_INTRO','BP_TXT','GZ_SANS_CONTRE','TN_FIDELE','TN_PALIER','TN_VARIANTE','VP_DUEL_CL','VP_TOTAL','VP_MAIT','VP_TXT'];
const FONCS={'gazette.js':['analyse','choixComptes','phraseEvt','resume','phraseSig0','phraseSig','articleDe','tournantDe'],'gazette2.js':['coulisses','rubriquesGazette','rcSuite','rcRivalites','gzRaison','gzBref','gzSurnomH','tableauNoir','motCapitaine','accordsFem'],'moteur.js':['faitDuMatch','expliquerMatch','bilanPlan','textePlan']};
const RE=/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g,dec=l=>l.slice(1,-1).replace(/\\(['"`])/g,'$1');
const phrase=t=>typeof t==='string'&&t.length>=6&&/[a-zà-ÿ]{3}/i.test(t)&&/[ {]/.test(t)&&!/^\s*<|class=|\$1|\\w|=>/.test(t);
function etat(dir){const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8'));
  const tout=new Set();src.forEach(s=>(s.match(RE)||[]).forEach(l=>tout.add(dec(l))));
  const G=new Function(src.join('\n')+'\nconst __o={};'+NOMS.map(n=>'try{__o.'+n+'='+n+'}catch(e){}').join('')+'return __o')();
  const R={};const feuilles=(o,S)=>{if(typeof o==='string'){if(phrase(o))S.add(o)}else if(o&&typeof o==='object')(Array.isArray(o)?o:Object.values(o)).forEach(x=>feuilles(x,S));return S};
  NOMS.forEach(n=>{if(G[n]!==undefined)R[n]=feuilles(G[n],new Set())});
  Object.keys(FONCS).forEach(f=>{let blocs=[];try{blocs=parse(dir+'/'+f)}catch(e){}FONCS[f].forEach(n=>{const b=blocs.filter(x=>x.nom===n);if(!b.length)return;const S=new Set();b.forEach(x=>(x.txt.match(RE)||[]).map(dec).filter(phrase).forEach(t=>S.add(t)));R[n+'() dans '+f]=S})});
  return{R,tout}}
const a=etat(A),b=etat(B),n=etat(N);
const cles=[...new Set([...Object.keys(b.R),...Object.keys(n.R)])];
let T=[0,0,0,0,0,0];const L=[];
cles.forEach(k=>{const sb=b.R[k]||new Set(),sn=n.R[k]||new Set();const anc=[...sb].filter(t=>a.tout.has(t)),aj=[...sb].filter(t=>!a.tout.has(t));
  const row=[anc.length,aj.length,aj.filter(t=>sn.has(t)).length,[...sb].filter(t=>!sn.has(t)).length,[...sn].filter(t=>!sb.has(t)).length,sn.size];if(!sb.size&&!sn.size)return;
  row.forEach((x,i)=>T[i]+=x);L.push('| `'+k+'` | '+row.join(' | ')+' |')});
console.log('# Inventaire des réserves de phrases de la gazette (relecture du 22/12)\n');
console.log('Produit par `node labo10/relecture/inventaire.js`. Trois états comparés : le 16/12 (la gazette que Juju trouvait « super »), le 21/12 (après la grande mise à jour, avant relecture) et aujourd\'hui (après relecture).\n');
console.log('- **déjà là le 16/12** : phrases de la réserve du 21/12 qui existaient mot pour mot le 16/12 (où qu\'elles aient été rangées) ;\n- **ajoutées** : phrases du 21/12 absentes le 16/12 (ajoutées ou modifiées entre-temps) ;\n- **ajoutées gardées** : parmi elles, celles que la relecture a gardées telles quelles ;\n- **retirées ou réécrites** : phrases du 21/12 qui ne sont plus là (retirées, ou corrigées : dans ce cas la forme corrigée est comptée dans la colonne suivante) ;\n- **écrites ou corrigées** : phrases d\'aujourd\'hui qui n\'existaient pas le 21/12 (corrections, et les rares phrases neuves) ;\n- **aujourd\'hui** : taille de la réserve après relecture.\n');
console.log('Une « phrase » est ici une chaîne de texte (un morceau de phrase assemblée compte pour une chaîne). `GZC` : les recettes de phrases assemblées de l\'analyse, coupées puis supprimées.\n');
console.log('| réserve | déjà là le 16/12 | ajoutées | ajoutées gardées | retirées ou réécrites | écrites ou corrigées | aujourd\'hui |\n|---|---|---|---|---|---|---|');
L.forEach(l=>console.log(l));console.log('| **TOTAL** | '+T.map(x=>'**'+x+'**').join(' | ')+' |');
