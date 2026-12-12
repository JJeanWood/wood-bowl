/* Garde-fou du « double chemin » solo / ligue (lancer : node multijoueur/test_double_chemin.js)
   1. Chaque geste envoyé au serveur par ligue-ui.js (geste({k:'…'})) doit avoir son cas dans appliquerAction (ligue.js).
   2. Chaque action du solo (jeu.js) qui touche à la caisse ou à l'effectif doit être interceptée par LigueSolo.action,
      ou figurer dans la liste SANS_SERVEUR ci-dessous avec la raison. Sinon, en ligue, elle ne changerait que l'écran du joueur. */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
const ui=fs.readFileSync(path.join(dir,'ligue-ui.js'),'utf8'),lg=fs.readFileSync(path.join(dir,'ligue.js'),'utf8'),jeu=fs.readFileSync(path.join(dir,'jeu.js'),'utf8');
let err=0;const ko=m=>{console.log('✗ '+m);err++};
/* 1 */
const gestes=new Set([...ui.matchAll(/geste\(\{k:'([a-zA-Z]+)'/g)].map(m=>m[1]));
const debut=lg.indexOf('function appliquerAction');const corps=lg.slice(debut,lg.indexOf('\nfunction ',debut+10));
const casSrv=new Set([...corps.matchAll(/case'([a-zA-Z]+)'/g)].map(m=>m[1]));
gestes.forEach(k=>{if(!casSrv.has(k))ko('geste « '+k+' » envoyé par ligue-ui.js, mais aucun cas dans appliquerAction')});
/* 2 : les fonctions du moteur qui changent la caisse ou l'effectif, et les actions du solo qui les appellent */
const mo=fs.readFileSync(path.join(dir,'moteur.js'),'utf8'),mut=new Set();
[...mo.matchAll(/\nfunction (\w+)\(/g)].forEach(m=>{const d=m.index+m[0].length,f=mo.indexOf('\nfunction ',d),b=mo.slice(d,f<0?mo.length:f);if(/\b\w+\.or\s*[-+]=|\.joueurs\s*=\s|\.joueurs\.(push|splice)\(/.test(b))mut.add(m[1])});
const a0=jeu.indexOf('function action0');const act=jeu.slice(a0,jeu.indexOf('\nfunction ',a0+10));
const intercept=new Set([...ui.slice(ui.indexOf('window.LigueSolo')).matchAll(/case'([a-zA-Z-]+)'/g)].map(m=>m[1]));
const SANS_SERVEUR={ /* action du solo : pourquoi elle n'a pas besoin du serveur en ligue */
  offreClub:'les offres d\'autres clubs n\'existent qu\'en solo (blocOffresClub)',
  'chine-go':'le chineur en mission n\'existe qu\'en solo (blocChine)','chine-signer':'idem',
  'rival-acheter':'acheter chez un rival est refusé en ligue (achatRivalPossible)',
  acheterBonus:'le colporteur de minuit n\'apparaît qu\'en solo',
  laboHapp:'happenings du Labo, solo seulement',
  tjdecide:'passe par LigueSolo.depart quand on est en ligue',
};
let n=0;[...act.matchAll(/case'([a-zA-Z-]+)':([\s\S]*?)(?=\n\s*case'|\n\s*default:)/g)].forEach(([,k,b])=>{const f=[...mut].filter(x=>new RegExp('\\b'+x+'\\(').test(b));if(!f.length)return;n++;
  if(!intercept.has(k)&&!SANS_SERVEUR[k])ko('action solo « '+k+' » appelle '+f.join(', ')+' (caisse ou effectif) sans passer par LigueSolo.action ni figurer dans SANS_SERVEUR')});
if(!/LigueSolo\.depart/.test(jeu)||!casSrv.has('depart'))ko('la décision de départ (tjdecide) ne passe plus par le serveur en ligue');
console.log(err?err+' problème(s).':'Tout est bon : '+gestes.size+' gestes de ligue ont leur cas au serveur, '+n+' actions du solo qui touchent à la caisse ou à l\'effectif sont couvertes.');
process.exit(err?1:0);
