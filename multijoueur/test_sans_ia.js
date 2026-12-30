/* 30/12 (Juju) : la ligue sans les clubs de l'ordinateur. node multijoueur/test_sans_ia.js [ligue.json]
   Retirés à la reprise, ou en début de saison (le championnat repart de zéro), vraie ligue et ligues neuves de 4, 5 et 6 amis ; puis plusieurs saisons jouées. */
const fs=require('fs');const{charger}=require('./construire.js');const{fausseBase}=require('./fausse_base.js');const J=charger();
let ko=0,n=0;const ok=(c,m)=>{n++;if(!c){ko++;if(ko<30)console.log('  ✗ '+m)}};const H=3600000;
const f=process.argv[2]||'/tmp/ligue2912.json';
function casse(x,ch,L){if(L.length>3)return L;if(typeof x==='number'){if(!Number.isFinite(x))L.push(ch)}else if(x&&typeof x==='object')for(const k in x)casse(x[k],ch+'.'+k,L);return L}
function sain(S,q){const L=casse(S,'S',[]);ok(!L.length,q+' : nombre cassé '+L);S.calendrier.forEach((r,i)=>{const v=r.flat();ok(new Set(v).size===v.length&&v.every(x=>S.teams[x]),q+' : journée '+i+' '+v)});
  (S.hist||[]).forEach(h=>ok(S.teams[h.d]&&S.teams[h.e],q+' : historique '+h.d+'-'+h.e));
  S.teams.forEach(T=>{if(T.humain){const V=J.vuePour(S,T.id);ok(V.teams.length===S.teams.length,q+' : vue du club '+T.id)}})}
function base(){const x=JSON.parse(fs.readFileSync(f,'utf8')),S=x.etat,db=fausseBase(),B=db.B,id='L1',s=S.srv;
  B.ligues.push({id,code:'SANSIA',nom:x.nom,commissaire:'u0',reglages:S.reglages||{},phase:s.phase,etape:s.etape,echeance:new Date(s.echeance).toISOString(),version:s.version,etat:null});B.etats[id]={etat:S,rev:1};s.pause=null;
  S.teams.forEach(T=>{if(T.humain)B.clubs.push({ligue_id:id,club_index:T.id,user_id:'u'+T.id,pseudo:'Ami'+T.id,adjoint:false,dernier_passage:null})});return{db,B,id}}
async function avance(X,fin,q){let k=0;while(!fin(X.B.etats[X.id].etat)&&k++<120){const L=X.B.ligues[0];X.now=Math.max(X.now||0,Date.parse(L.echeance)||0)+30000;
  const S=X.B.etats[X.id].etat;if(S.phase==='inter')for(const T of S.teams)if(T.humain){const g=T.gest,a=g&&g.inter&&(g.inter.arrivees||[]).find(a=>!a.rep);if(a&&k%2)await J.demande(X.db,'u'+T.id,{action:'gestion',ligue:X.id,geste:{k:'arrivee',i:g.inter.arrivees.indexOf(a),oui:true}},X.now)}
  const t=await J.tick(X.db,X.now);(t||[]).forEach(r=>ok(!r.erreur,q+' : '+r.erreur));sain(X.B.etats[X.id].etat,q)}ok(fin(X.B.etats[X.id].etat),q+' : but atteint')}
const etat=X=>X.B.etats[X.id].etat,D=(X,u,q)=>J.demande(X.db,u,Object.assign({ligue:X.id},q),X.now||Date.now());
(async()=>{
  {const X=base();ok((await D(X,'u1',{action:'sansIA',quand:'fin'})).erreur,'réservé au commissaire');const nIA=etat(X).teams.filter(T=>!T.humain).length;
    ok((await D(X,'u0',{action:'sansIA',quand:'fin'})).ok&&etat(X).sansIA===1&&etat(X).teams.length===8,'noté, personne ne bouge encore');ok((await D(X,'u0',{action:'sansIA',quand:'non'})).ok&&!etat(X).sansIA,'on change d\'avis');
    await D(X,'u0',{action:'sansIA',quand:'fin'});const av=etat(X).teams.slice(0,6).map(T=>T.nom+T.joueurs.length);const s0=etat(X).saison;
    await avance(X,S=>S.saison>s0,'reprise');const S=etat(X);ok(nIA===2&&S.teams.length===6&&S.teams.every(T=>T.humain),'six clubs, tous à des amis');ok(S.calendrier.length===10,'dix journées ('+S.calendrier.length+')');ok(S.teams.map(T=>T.nom).join()===av.map((x,i)=>S.teams[i].nom).join(),'mêmes clubs');
    ok((await D(X,'u0',{action:'sansIA',quand:'fin'})).erreur,'plus rien à retirer');await avance(X,S=>S.saison>=s0+3&&S.jour>=2,'trois saisons de suite');console.log('à la reprise : saison '+etat(X).saison+' atteinte à 6 clubs')}
  for(const jr of [0,1,3]){const X=base(),s0=etat(X).saison;await avance(X,S=>S.saison>s0&&S.jour>=jr,'avant');const S1=etat(X),po=S1.teams.slice(0,6).map(T=>T.or),note=S1.teams[0].joueurs.map(p=>p.id+':'+p.f+p.v+p.t).join();
    const r=await D(X,'u0',{action:'sansIA',quand:'maintenant'});ok(r.ok,'maintenant, journée '+jr+' : '+r.erreur);const S=etat(X);ok(S.teams.length===6&&S.jour===0&&S.teams.every(T=>T.pts===0&&T.j===0),'classement à zéro');ok(S.teams.map(T=>T.or).join()===po.join(),'caisses gardées');ok(S.teams[0].joueurs.map(p=>p.id+':'+p.f+p.v+p.t).join()===note,'joueurs gardés');ok(!!S.rejoue===jr>0,'numéros de gazette neufs');sain(S,'après retrait');
    const nb=X.B.gazettes.length;await avance(X,S=>S.jour>=1,'journée 1');if(jr)ok(X.B.gazettes.slice(nb).every(g=>g.contenu.rej===1),'la gazette porte la marque');await avance(X,S=>S.saison>s0+1&&S.jour>=2,'saison suivante');console.log('en saison, journée '+jr+' : bon')}
  {const X=base(),s0=etat(X).saison;await avance(X,S=>S.saison>s0&&S.jour>=5,'avant');ok((await D(X,'u0',{action:'sansIA',quand:'maintenant'})).erreur,'trop tard au-delà de 4 journées');ok((await D(X,'u0',{action:'sansIA',quand:'fin'})).ok,'mais possible pour la suite')}
  for(const nb of [4,5,6]){const db=fausseBase(),X={db,B:db.B,now:Date.UTC(2026,11,4,8)};const c=await J.demande(db,'u0',{action:'creer',nom:'Neuve',pseudo:'A',club:{nom:'Club A',peuple:'orque',couleur:'#aa0000'},reglages:{budget:250}},X.now);X.id=c.ligue;
    for(let i=1;i<nb;i++)await J.demande(db,'u'+i,{action:'rejoindre',code:c.code,pseudo:'P'+i,club:{nom:'Club '+i,peuple:'humain'}},X.now);const r=await D(X,'u0',{action:'demarrer'});ok(r.ok,'départ '+r.erreur);
    const N=nb+nb%2;ok(etat(X).teams.length===N,nb+' amis → '+N+' clubs ('+etat(X).teams.length+')');await avance(X,S=>S.saison>=2&&S.jour>=2,'ligue neuve à '+nb);console.log('ligue neuve de '+nb+' amis : '+etat(X).teams.length+' clubs, saison 2 atteinte')}
  console.log((ko?'✗ ':'✓ ')+(n-ko)+' vérifications sur '+n);process.exit(ko?1:0)})().catch(e=>{console.log(e);process.exit(1)});
