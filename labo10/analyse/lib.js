/* Analyse saison 1 (18/12) : chargement du moteur (dossier au choix : le Labo ou une copie de main) avec accès à tout son contenu.
   const E=require('./lib.js')(dossier); E.ev('nomDeFonction') ; E.setR(graine) ; E.lireLigue(fichier) */
const fs=require('fs');
module.exports=function(dir,avecLigue){dir=dir||'/home/claude/wood-bowl';
  const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].concat(avecLigue===false?[]:['ligue.js']);
  const src=F.map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
  const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},getR:()=>R,setExpl:v=>{EXPL_OFF=v}};')();
  E.lireLigue=f=>{const x=JSON.parse(fs.readFileSync(f,'utf8'));return x.etat||x};
  return E};
