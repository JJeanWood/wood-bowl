// 28/12 : conférence de presse et almanach. node multijoueur/test_presse_almanach.js [fichier de ligue]
const fs=require('fs'),dir=__dirname+'/..';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n').replace('const PRESSE_EN_PAUSE=true','const PRESSE_EN_PAUSE=false'); /* 28/12 : la presse est en pause, le test lève l'interrupteur */
const ev=new Function(src+'\nreturn s=>eval(s);')();console.warn=()=>{};let n=0;const ok=(c,t)=>{n++;if(!c){console.log('ÉCHEC : '+t);process.exitCode=1}};
/* solo : l'adversaire parle, sa parole est jugée, la gazette le dit ; deux saisons, un almanach par saison */
let parle=0,vrai=0,juges=0;
for(let g=1;g<=6;g++){ev('R=graine('+g+')');const S=ev('nouvellePartie')('Test','humain');ev('courant')(S);let tour=0;
  while(S.saison<=2&&tour++<60){if(S.phase==='inter'){ev('nouvelleSaison')(S);continue}ev('choisirTitulaires')(S.teams[0]);const pm=ev('prochainMatch')(S);
    const d=pm&&ev('declDe')(S,pm.adv.id),r=pm&&pm.adv.presse?pm.adv.presse.t+pm.adv.presse.b:0;if(d&&d.v==='plan'){parle++;ok(S.jour>=2||S.saison>1,'pas de presse aux deux premiers matchs');ok(!/undefined|\{/.test(d.t)&&d.par,'annonce complète')}
    const num=ev('jouerJournee')(S);S.evt=null;if(d&&d.v==='plan'){juges++;ok(pm.adv.presse&&pm.adv.presse.t+pm.adv.presse.b===r+1,'parole jugée une fois');const N=S.gazettes[S.gazettes.length-1];ok(N&&N.presse&&N.presse.length,'la gazette en parle');if(N.presse&&N.presse[0].ok)vrai++}}
  ok((S.almanachs||[]).length>=1&&S.almanachs.every(a=>a.champ.nom&&a.cl.length&&a.titres.length),'un almanach par saison finie');ok(!/undefined|NaN|Krom/.test(JSON.stringify(S.almanachs)),'almanach propre')}
console.log('solo : '+parle+' annonces, '+Math.round(100*vrai/juges)+' % de paroles tenues');ok(parle>20&&vrai>juges*.4&&vrai<juges*.9,'ni toujours vrai, ni toujours faux');
/* mon annonce : une seule, plan inchangé, l'ordinateur peut y croire */
{let cru=0,t=0;for(let g=1;g<=60;g++){ev('R=graine('+(100+g)+')');const S=ev('nouvellePartie')('Test','orque');ev('courant')(S);S.graine=g;for(let i=0;i<4;i++){ev('choisirTitulaires')(S.teams[0]);ev('jouerJournee')(S);S.evt=null}const T=S.teams[0],pm=ev('prochainMatch')(S);if(!ev('presseOuverte')(S,T))continue;const o=S.opts[pm.adv.id],av=o.tactique,ch=S.choix.tactique;
  ok(ev('annoncerPlan')(S,T,'mur')===null,'annonce acceptée');ok(!!ev('annoncerPlan')(S,T,'sol'),'une annonce ne se reprend pas');ok(S.choix.tactique===ch,'mon vrai plan reste libre');t++;if(o.tactique!==av)cru++}console.log('mes annonces changent le plan d\'en face '+cru+' fois sur '+t);ok(cru>5&&cru<t*.8,'cru parfois, pas toujours')}
/* ligue : le geste, la vue des autres, la réputation */
{const L=ev('nouvelleLigue')({nom:'Test',taille:6,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((x,i)=>({nom:'Club '+x,couleur:'#335577',peuple:'humain',pseudo:x}))});ev('courant')(L);for(let i=0;i<3&&L.phase==='draft';i++)ev('depouillerDraft')(L,[]);
  const T=L.teams[2],r=ev('appliquerAction')(L,T,{k:'presse',p:'aerien'});ok(r.ok,'geste accepté : '+(r.erreur||''));ok(ev('vuePour')(L,4).decl[0][2].p==='aerien','les autres la voient');ok(!ev('appliquerAction')(L,T,{k:'presse',p:'xx'}).ok,'plan inventé refusé');
  ev('jouerJournee')(L,{2:{tactique:'aerien',consigne:'normal'}});ok(T.presse&&T.presse.t+T.presse.b===1,'jugée après le match : '+JSON.stringify(T.presse))}
if(process.argv[2]){const S=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).etat;ev('courant')(S);ev('completerIntersaison')(S);ev('completerIntersaison')(S);ok((S.almanachs||[]).length===1&&S.almanachs[0].s===S.saison,'vraie ligue : un seul almanach');ok(ev('vuePour')(S,3).almanachs.length===1,'chaque ami le voit')}
console.log(process.exitCode?'':'Tout est bon : '+n+' vérifications.');
