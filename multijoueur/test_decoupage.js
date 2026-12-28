/* 22/12 : l'interface (l'ancien jeu.js) est découpée en fichiers jeu-*.js. node multijoueur/test_decoupage.js [dossier du jeu]
   Vérifie que la liste de référence (jeu_fichiers.json), index.html et sw.js sont d'accord, que chaque fichier existe, se lit seul,
   commence par 'use strict'; (comme l'ancien fichier unique), et qu'aucun nom de premier niveau n'est déclaré dans deux fichiers. */
const fs=require('fs'),path=require('path');const dir=process.argv[2]||path.join(__dirname,'..');
const {fichiers,lire,STRICT}=require('./jeu_source.js');
let ko=0;const ok=(c,m)=>{if(!c){ko++;console.log('ÉCHEC : '+m)}};
const L=fichiers(dir);
ok(Array.isArray(L)&&L.length>=2&&new Set(L).size===L.length,'jeu_fichiers.json : une liste sans doublon');
ok(!fs.existsSync(path.join(dir,'jeu.js')),'jeu.js ne doit plus exister (il est découpé)');
/* tous les jeu-*.js du dossier sont dans la liste, et inversement */
const presents=fs.readdirSync(dir).filter(f=>/^jeu-.*\.js$/.test(f)).sort();
ok(JSON.stringify(presents)===JSON.stringify(L.slice().sort()),'les fichiers jeu-*.js du dossier = ceux de jeu_fichiers.json ('+presents.filter(f=>!L.includes(f)).concat(L.filter(f=>!presents.includes(f))).join(', ')+')');
/* index.html : mêmes fichiers, même ordre, d'un seul tenant, après lz-string.js et avant effets.js / ligue-ui.js */
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
const i0=scripts.indexOf(L[0]);
ok(i0>=0&&JSON.stringify(scripts.slice(i0,i0+L.length))===JSON.stringify(L),'index.html charge les fichiers de jeu_fichiers.json dans le même ordre, à la suite');
ok(scripts.filter(s=>/^jeu/.test(s)).length===L.length,'index.html ne charge aucun autre fichier jeu*');
ok(JSON.stringify(scripts.slice(0,i0))===JSON.stringify(['moteur.js','legendes.js','carriere.js','son.js','lz-string.js']),'index.html : les scripts d\'avant sont inchangés');
ok(JSON.stringify(scripts.slice(i0+L.length))===JSON.stringify(['effets.js']),'index.html : les scripts d\'après sont inchangés');
ok(html.includes("SUITE=['gazette.js','gazette2.js','multijoueur/config.js','ligue-ui.js']"),'index.html : la suite (gazette, ligue), chargée après l\'écran titre, dans cet ordre'); /* 28/12 */
/* sw.js : la liste du code hors ligne */
const sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8');const code=(sw.match(/const CODE=\[([^\]]*)\]/)||[])[1]||'';
const dansSw=[...code.matchAll(/'\.\/(jeu[^']*)'/g)].map(m=>m[1]);
ok(JSON.stringify(dansSw)===JSON.stringify(L),'sw.js (CODE) cite les fichiers de jeu_fichiers.json dans le même ordre');
/* chaque fichier : directive, syntaxe */
for(const f of L){const t=fs.readFileSync(path.join(dir,f),'utf8');
  ok(t.startsWith(STRICT),f+' commence par \'use strict\';');
  try{new Function(t)}catch(e){ok(false,f+' : erreur de syntaxe : '+e.message)}}
/* le tout recollé se lit aussi d'un bloc (aucun nom de premier niveau déclaré deux fois) */
try{new Function(lire(dir))}catch(e){ok(false,'les fichiers recollés ne se lisent pas : '+e.message)}
{const E=require('./empreinte.js');ok(E.calcule()===E.ecrite(),'sw.js : CODE_V correspond au code (sinon : node multijoueur/empreinte.js --ecrire)')} /* 28/12 */
console.log(ko?ko+' échec(s)':'Découpage de l\'interface : '+L.length+' fichiers, liste / index.html / sw.js d\'accord. Tout est bon.');
process.exit(ko?1:0);
