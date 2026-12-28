'use strict';
/* 28/12 : l'empreinte de tout le code servi par sw.js (CODE_V). node multijoueur/empreinte.js = vérifie ; --ecrire = met sw.js à jour. À lancer après TOUTE modification du code. */
const fs=require('fs'),path=require('path'),cr=require('crypto');const dir=path.join(__dirname,'..'),f=path.join(dir,'sw.js');
const h=x=>cr.createHash('sha256').update(x).digest('hex');
function calcule(){const s=fs.readFileSync(f,'utf8'),L=[...s.match(/const CODE=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);return h(L.map(u=>h(fs.readFileSync(path.join(dir,u)))).join('')).slice(0,16)}
const ecrite=()=>(fs.readFileSync(f,'utf8').match(/const CODE_V='([^']*)'/)||[])[1];
module.exports={calcule,ecrite};
if(require.main===module){const v=calcule();if(process.argv.includes('--ecrire')){fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/const CODE_V='[^']*'/,"const CODE_V='"+v+"'"));console.log('CODE_V =',v)}
  else if(v!==ecrite()){console.log('✗ sw.js : CODE_V est périmé, les joueurs ne recevraient pas la mise à jour. Lancer : node multijoueur/empreinte.js --ecrire');process.exit(1)}else console.log('Empreinte à jour :',v)}
