// Relecture de la gazette : affiche toute la gazette solo d'une journée, champ par champ.
// usage : node lire_gazette.js <dossier> <graine> <journées séparées par des virgules> [nom du club] [peuple]
//   <dossier> = . (version courante) ou /home/claude/gazette-avant (version du 16/12)
//   Chaque journée affiche le score et, pour les joueuses citées, un « ♀ » dans l'en-tête (pour vérifier les accords).
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},courant,choisirTitulaires};')();
E.setR(E.graine(+process.argv[3]||311));const S=E.nouvellePartie(process.argv[5]||'Les Guiboles',process.argv[6]||'humain');E.courant(S);
const IGN=new Set(['mini','classement','saison','jour','solde','pop','victoire','analyseK','score','histo','comptes','infirmerie','notes','po','poFin','tag','tete','race','poste','couleur','cd','ce','nomDom','nomExt','img','ico','k','id']);
const J=(process.argv[4]||'3,4').split(',').map(Number);
function dump(o,p,vus,out){if(o==null)return;if(typeof o==='string'){const t=o.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(t.length>=(out.min||30))out.push([p,t]);return}if(typeof o!=='object'||vus.has(o))return;vus.add(o);if(Array.isArray(o)){o.forEach((x,i)=>dump(x,p,vus,out));return}Object.keys(o).forEach(k=>{if(IGN.has(k))return;dump(o[k],p?p+'.'+k:k,vus,out)})}
module.exports={E,S,dump};
if(require.main===module)for(let j=1;j<=Math.max(...J);j++){if(S.evt)S.evt=null;E.choisirTitulaires(S.teams[0]);const r=E.jouerJournee(S);if(J.includes(j)){
  const F=S.teams.flatMap(T=>T.joueurs.filter(p=>p.sexe==='f').map(p=>p.nom));
  console.log('\n======== JOURNÉE '+j+' ======== '+(r.nomDom||'')+' '+(r.score?r.score.join('-'):'')+' '+(r.nomExt||'')+'   [joueuses : '+F.slice(0,40).join(', ')+']');const out=[];dump(r,'',new Set(),out);out.forEach(([p,t])=>console.log('['+p+'] '+t))}}
