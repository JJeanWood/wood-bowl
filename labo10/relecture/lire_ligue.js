// Relecture : la gazette d'un ami et l'édition commune d'une ligue (6 amis + 2 clubs de l'ordinateur).
// node labo10/relecture/lire_ligue.js <graine> <journées séparées par des virgules> [club ami = 1]
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+
  '\nreturn{jouerJournee,graine,setR:f=>{R=f},humains,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison};')();
const {dump}=(()=>{const IGN=new Set(['mini','classement','saison','jour','solde','pop','victoire','analyseK','analyseSens','score','histo','comptes','infirmerie','notes','po','poFin','tag','tete','race','poste','couleur','cd','ce','nomDom','nomExt','img','ico','k','id']);
  function dump(o,p,vus,out){if(o==null)return;if(typeof o==='string'){const t=o.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(t.length>=30)out.push([p,t]);return}if(typeof o!=='object'||vus.has(o))return;vus.add(o);if(Array.isArray(o)){o.forEach(x=>dump(x,p,vus,out));return}Object.keys(o).forEach(k=>{if(IGN.has(k))return;dump(o[k],p?p+'.'+k:k,vus,out)})}return{dump}})();
E.setR(E.graine(+process.argv[2]||701));const J=(process.argv[3]||'3').split(',').map(Number),moi=+process.argv[4]||1;
const S=E.nouvelleLigue({nom:'T',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:['Club A','Les Gros Bras','La Horde','Le Mur','Pigeons fringants','Orques de Fange'][i],peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
for(let j=1;j<=Math.max(...J)&&!S.fini;j++){const r=E.jouerJournee(S);if(!r||!J.includes(j))continue;
  console.log('\n======== LIGUE, JOURNÉE '+j+' : la gazette de « '+S.teams[moi].nom+' » ========');let out=[];dump(r.par[moi],'',new Set(),out);out.forEach(([p,t])=>console.log('['+p+'] '+t));
  console.log('\n-------- édition commune --------');out=[];dump(r.commune,'',new Set(),out);out.forEach(([p,t])=>console.log('['+p+'] '+t))}
