/* 18/12 (MAJ inter saison 1-2, étape 1) : le pouvoir secret de La Jambe (et tout pouvoir « secret ») reste « ??? » partout, sauf pour son club.
   node multijoueur/test_pouvoir_secret.js [dossier du jeu] — on extrait pvCache / pvVu / legLigne des fichiers jeu-*.js et on les essaie avec un faux état. */
const fs=require('fs');const dir=process.argv[2]||'.';const src=require('./jeu_source.js').lire(dir),leg=fs.readFileSync(dir+'/legendes.js','utf8');
const prend=(re)=>{const m=src.match(re);if(!m)throw new Error('introuvable : '+re);return m[0]};
const code=prend(/const PV_SECRET=[^\n]*\n/)+prend(/function pvCache\([\s\S]*?\n[^\n]*\n/)+prend(/function pvVu\([^\n]*\n/)+prend(/function legLigne\([^\n]*\n/);
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else console.log('  ✓',m)};
const POU=new Function(leg.replace(/^export /gm,'')+'\nreturn POUVOIRS;')();
const secrets=Object.keys(POU).filter(k=>POU[k].secret);ok(secrets.includes('maitre'),'le pouvoir de La Jambe est marqué secret');
const fab=new Function('POUVOIRS','S','moiT','esc','aide',code+'\nreturn{pvVu,legLigne,pvCache};');
const jambe={id:42,nom:'La Jambe',leg:'A02',pv:'maitre'},autre={id:7,nom:'Krak',leg:'L01',pv:Object.keys(POU).find(k=>!POU[k].secret)};
const esc=x=>String(x),aide=t=>' data-aide="'+t+'"';
/* 1. chez un autre club (marché, enchères, vivier, échange, fiche d'un adversaire, album) */
{const S={teams:[{joueurs:[{id:1}]}]};const F=fab(POU,S,()=>S.teams[0],esc,aide);
  ok(F.pvVu('maitre',jambe).nom==='???','fiche d\'un autre club : « ??? »');
  ok(!/Toujours un coup|esquive/.test(F.legLigne(jambe))&&/\?\?\?/.test(F.legLigne(jambe)),'ligne de marché / enchères / vivier : « ??? » (ni nom ni description)');
  ok(F.pvVu('maitre',{leg:'A02'}).nom==='???','album des légendes : « ??? »');
  ok(F.pvVu(autre.pv,autre).nom===POU[autre.pv].nom,'un pouvoir ordinaire reste visible');}
/* 2. chez son club */
{const S={teams:[{joueurs:[{id:42,leg:'A02'}]}]};const F=fab(POU,S,()=>S.teams[0],esc,aide);
  ok(F.pvVu('maitre',jambe).nom===POU.maitre.nom,'son club voit le vrai pouvoir');ok(/Toujours un coup/.test(F.legLigne(jambe)),'son club le voit aussi dans les listes');}
/* 3. sans état (écrans de ligue avant « Mon club ») : caché */
{const F=fab(POU,null,()=>null,esc,aide);ok(F.pvVu('maitre',jambe).nom==='???','sans club connu : caché')}
/* 4. aucun texte de la gazette ni de la ligue ne nomme le pouvoir */
{const nom=POU.maitre.nom;['gazette.js','gazette2.js','ligue.js','moteur.js','ligue-ui.js'].forEach(f=>ok(!fs.readFileSync(dir+'/'+f,'utf8').includes(nom),f+' ne nomme jamais « '+nom+' »'))}
console.log(err?'✗ '+err+' erreur(s)':'✓ pouvoir secret masqué partout');process.exit(err?1:0);
