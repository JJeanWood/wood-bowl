/* 18/12 (MAJ inter saison 1-2, étape 4) : la draft des espoirs. node multijoueur/test_espoirs.js [dossier du jeu]
   Solo et ligue : vivier (17-20 ans, gros potentiel, notes modestes), ordre inverse du classement, vœux (geste « espoirs »), passer son tour,
   pilote automatique pour l'absent, effectif complet = tour passé, salaire d'espoir, la soirée de la draft dans la gazette, vue de chaque ami. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{ESPOIRS,nouvellePartie,nouvelleLigue,jouerJournee,passerIntersaison,nouvelleSaison,depouillerDraft,demarrerSaison,appliquerAction,vuePour,humains,estH,graine,setR:f=>{R=f},plancherDe,marge,notePoste,salaire,MAX_EFFECTIF,nouveauJoueur,courant,migrer,choisirTitulaires,TROISQ_EN_PAUSE};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
/* --- solo --- */
E.setR(E.graine(12));const S=E.nouvellePartie('Espoirs','orque');E.courant(S);let k=0;while(!S.fini&&k++<40){if(S.evt)S.evt=null;E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
if(S.phase!=='inter')E.passerIntersaison(S);
const D=S.draftE;ok(D&&D.vivier.length>=S.teams.length,'solo : vivier créé ('+(D&&D.vivier.length)+' espoirs pour '+S.teams.length+' clubs)');
ok(D.vivier.every(p=>p.age>=17&&p.age<=20),'âges 17 à 20 ans');
const tous=[].concat(...S.teams.map(T=>T.joueurs)).filter(p=>!p.mort);
ok(moy(D.vivier.map(E.marge))>moy(tous.map(E.marge))+5,'gros potentiel (marge '+moy(D.vivier.map(E.marge)).toFixed(1)+' contre '+moy(tous.map(E.marge)).toFixed(1)+')');
ok(moy(D.vivier.map(p=>E.notePoste(p)))<moy(tous.map(p=>E.notePoste(p))),'notes modestes ('+moy(D.vivier.map(p=>E.notePoste(p))).toFixed(1)+' contre '+moy(tous.map(p=>E.notePoste(p))).toFixed(1)+')');
ok(JSON.stringify(D.ordre)===JSON.stringify(S.classFinal.map(x=>x.id).reverse()),'ordre : inverse du classement final');
ok(E.TROISQ_EN_PAUSE?!D.vivier.some(p=>p.poste==='Trois-quarts'):D.vivier.some(p=>p.poste==='Trois-quarts'),'trois-quarts : seulement si le poste n\'est pas en pause'); /* 21/12 */
ok(D.vivier.every(p=>p.sal<=Math.max(1,Math.round(E.salaire(p)*.5))),'salaire d\'espoir faible');
const T0=S.teams[0];while(T0.joueurs.length>E.MAX_EFFECTIF-2)T0.joueurs.pop();
const voeu=D.vivier.slice().sort((a,b)=>E.marge(b)-E.marge(a))[0];D.listes[T0.id]=[voeu.id];
const n0=T0.joueurs.length;E.nouvelleSaison(S);
ok(D.fini&&T0.joueurs.some(p=>p.id===voeu.id)||D.faits.some(f=>f.club===T0.id),'solo : votre vœu (ou un autre si pris avant vous) rejoint l\'effectif');
ok(T0.joueurs.length===n0+1,'un espoir de plus dans l\'effectif');
ok(S.teams.filter(T=>!E.estH(T)).every(T=>D.faits.some(f=>f.club===T.id)),'les clubs de l\'ordinateur choisissent aussi');
ok(D.resume&&/draft/i.test(D.resume),'la soirée de la draft est racontée');
ok(E.migrer(JSON.parse(JSON.stringify(S))),'sauvegarde rechargée');
/* --- ligue --- */
E.setR(E.graine(44));const L=E.nouvelleLigue({nom:'E',taille:6,clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,peuple:['nain','orque','elfe','humain'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((T,i)=>{L.draft.vivier.filter((p,j)=>j%4===i).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
k=0;while(L.phase==='saison'&&k++<60)E.jouerJournee(L);
ok(L.phase==='inter'&&L.draftE,'ligue : la draft des espoirs s\'ouvre à l\'intersaison');
const H=E.humains(L),DL=L.draftE;ok(DL.ordre.length===H.length&&DL.ordre.every(id=>E.estH(L.teams[id])),'ligue : seuls les amis participent, dans l\'ordre inverse');
const [a,b,c,d]=H;const pa=DL.vivier[0],pb=DL.vivier[1];
let r=E.appliquerAction(L,a,{k:'espoirs',liste:[pa.id,pb.id]});ok(r.ok,'geste « espoirs » (vœux)');
r=E.appliquerAction(L,b,{k:'espoirs',liste:[pa.id]});ok(r.ok,'deux clubs veulent le même');
r=E.appliquerAction(L,c,{k:'espoirs',passe:true});ok(r.ok,'passer son tour');
{const V=E.vuePour(L,a.id);ok(V.draftE&&V.draftE.monVoeu&&V.draftE.monVoeu[0]===pa.id&&!V.draftE.listes,'vue : chacun ne voit que ses vœux')}
while(d.joueurs.length<E.MAX_EFFECTIF)d.joueurs.push(E.nouveauJoueur(L,'humain',0,{poste:'Coureur'}));
[a,b].forEach(T=>{while(T.joueurs.length>=E.MAX_EFFECTIF){const i=T.joueurs.findIndex(p=>!p.titulaire);if(i<0)break;T.joueurs.splice(i,1)}}); /* 21/12 : de la place pour l'espoir disputé (le test ne doit pas dépendre du hasard du mercato) */
const ra=DL.ordre.indexOf(a.id),rb=DL.ordre.indexOf(b.id);
E.nouvelleSaison(L);
const fa=DL.faits.find(f=>f.club===a.id),fb=DL.faits.find(f=>f.club===b.id),fc=DL.faits.find(f=>f.club===c.id),fd=DL.faits.find(f=>f.club===d.id);
const premier=ra<rb?fa:fb,second=ra<rb?fb:fa;ok(premier&&premier.id===pa.id,'le mieux placé dans l\'ordre obtient l\'espoir disputé');
ok(second&&second.id&&second.id!==pa.id,'l\'autre reçoit son vœu suivant ou le choix automatique');
ok(fc&&fc.passe,'le club qui passe ne reçoit personne');ok(fd&&fd.passe&&fd.plein,'effectif complet : le tour passe');
ok(L.ligueNews&&L.ligueNews.some(n=>/draft/i.test(n.t)),'la soirée de la draft dans les nouvelles de la ligue');
ok(a.joueurs.some(p=>p.id===pa.id||p.id===pb.id),'l\'espoir a rejoint l\'effectif');
console.log(err?'✗ '+err+' erreur(s)':'OK : draft des espoirs');process.exit(err?1:0);
