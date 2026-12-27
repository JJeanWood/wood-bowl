/* 22/12 (Juju) : une ligue entrée en intersaison avant la mise à jour reçoit sa draft des espoirs (une fois). node multijoueur/test_espoirs_rattrapage.js <fichier de ligue> */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\nreturn {ev:s=>eval(s),setR:f=>{R=f}};')();
const ev=E.ev;let ko=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)ko++};
const f=process.argv[2];if(!f||!fs.existsSync(f)){console.log('OK : pas de fichier de ligue, rien à vérifier');process.exit(0)}
const S=JSON.parse(fs.readFileSync(f,'utf8')).etat;ev('courant')(S);E.setR(ev('graine')(3));
if(S.phase!=='inter'||!S.multi){console.log('OK : la ligue n\'est pas à l\'intersaison, rien à vérifier');process.exit(0)}
const avait=!!S.draftE;ev('completerIntersaison')(S);const D=S.draftE,H=ev('humains')(S);
ok(D&&!D.fini&&D.vivier.length>=H.length,'draft ouverte : '+(D&&D.vivier.length)+' espoirs pour '+H.length+' amis'+(avait?' (elle existait déjà)':''));
ok(D.ordre.length===H.length&&D.ordre.every(id=>ev('estH')(S.teams.find(T=>T.id===id))),'seuls les amis choisissent');
ok(JSON.stringify(D.ordre)===JSON.stringify(S.classFinal.map(x=>x.id).filter(id=>ev('estH')(S.teams.find(T=>T.id===id))).reverse()),'ordre : le dernier ami du classement choisit en premier');
ok(D.vivier.every(p=>p.age>=17&&p.age<=20),'17 à 20 ans');
const n=D.vivier.length,ids=D.vivier.map(p=>p.id).join();ev('completerIntersaison')(S);ok(S.draftE.vivier.length===n&&S.draftE.vivier.map(p=>p.id).join()===ids,'pas de deuxième draft au passage suivant');
const voeuxAvant=JSON.stringify(ev('vueClub')(S,H[0].id).voeuE||null); // 27/12 : l'autre ami a peut-être déjà envoyé SES vœux : ils ne doivent pas changer
const T=H[H.length-1],v=D.vivier[0];const r=ev('appliquerAction')(S,T,{k:'espoirs',liste:[v.id]});ok(!r||!r.erreur,'un ami envoie ses vœux'+(r&&r.erreur?' : '+r.erreur:''));
const V=ev('vuePour')(S,T.id);ok(V.draftE&&V.draftE.vivier&&V.draftE.monVoeu,'il voit le vivier et son vœu');
{const C=ev('vueClub')(S,T.id),P=ev('vuePour')(S,-1),A=ev('vueClub')(S,H[0].id);ok(Array.isArray(C.voeuE)&&C.voeuE[0]===v.id,'sa vue de club porte ses vœux (22/12 : la liste s\'effaçait à chaque toucher)');ok(!P.draftE.monVoeu&&!P.draftE.listes&&JSON.stringify(A.voeuE||null)===voeuxAvant,'la copie publique et les autres clubs ne voient pas ses vœux')}
const eff=H.map(T=>T.joueurs.length);ev('depouillerMercato')(S,[]);ev('nouvelleSaison')(S);
ok(S.draftE.fini&&S.draftE.faits.length>0,'à la reprise : '+S.draftE.faits.length+' espoirs attribués');
ok(S.phase==='saison'&&S.saison===2,'la saison 2 démarre');
console.log(ko?'ÉCHEC : '+ko+' problème(s)':'OK : draft des espoirs de rattrapage');process.exit(ko?1:0);
