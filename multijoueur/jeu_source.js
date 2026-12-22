/* L'interface du jeu (l'ancien jeu.js) est découpée en plusieurs fichiers jeu-*.js, chargés dans l'ordre de jeu_fichiers.json
   (à la racine : LA liste de référence ; index.html et sw.js la recopient, test_decoupage.js vérifie qu'ils sont d'accord).
   Pour les tests qui lisent le texte de l'interface :
     const {lire,fichiers}=require('./jeu_source.js');  lire(dossier) -> tout le texte, recollé dans l'ordre (comme l'ancien jeu.js)
   Chaque fichier après le premier commence par la ligne 'use strict'; (un script = une directive) : lire() l'enlève en recollant. */
const fs=require('fs'),path=require('path');
const STRICT="'use strict';\n";
function fichiers(dir){return JSON.parse(fs.readFileSync(path.join(dir||'.','jeu_fichiers.json'),'utf8'))}
function lire(dir){return fichiers(dir).map((f,i)=>{let t=fs.readFileSync(path.join(dir||'.',f),'utf8');if(i&&t.startsWith(STRICT))t=t.slice(STRICT.length);return t}).join('')}
module.exports={lire,fichiers,STRICT};
