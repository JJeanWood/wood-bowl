/* Temps d'attente simulé avec le VRAI serveur (fausse base) : node labo10/mesure_attente.js
   6 amis (+2 clubs de l'ordinateur), une saison. À l'ouverture de chaque étape, chaque ami passe après un délai tiré au sort
   (profils : rapide → lent, médianes 1 h, 2 h, 3 h, 5 h, 8 h, 14 h ; un passage sur 10 sans valider), puis valide s'il le fait.
   On mesure : durée de la saison, heures par journée, attente moyenne d'un ami entre sa validation et la fin de l'étape. */
const J=require('../multijoueur/construire.js').charger();
const{fausseBase}=require('../multijoueur/fausse_base.js');
const H=3600000,MED=[1,2,3,5,8,14];
async function saison(nomMode,reg,graine,soir){
  const db=fausseBase(),B=db.B;let now=J.instantLocal(2027,1,4,9,0,'Europe/Paris');const D=(u,q)=>J.demande(db,u,q,now);
  const a=J.graine(graine),gauss=()=>{let u=0,v=0;while(!u)u=a();while(!v)v=a();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const c=await D('u0',{action:'creer',nom:'M',pseudo:'A',club:{nom:'C0'},reglages:Object.assign({amical:false,heure:20,taille:8},reg)});
  for(let i=1;i<6;i++)await D('u'+i,{action:'rejoindre',code:c.code,pseudo:'P'+i,club:{nom:'C'+i}});
  const L=c.ligue;await D('u0',{action:'demarrer',ligue:L});await D('u0',{action:'lancer',ligue:L});await D('u0',{action:'lancer',ligue:L});
  const pub=()=>B.ligues[0],priv=()=>B.etats[L].etat,uid=i=>B.clubs.find(x=>x.club_index===i).user_id;
  const t0=now;let attente=0,nAtt=0,etapes=0,avance=0,gard=0;const v0=pub().version;
  while(pub().phase==='saison'&&gard++<200){
    const deb=now,cle=pub().etape+'-'+pub().version,ech=Date.parse(pub().echeance);
    const quand=[0,1,2,3,4,5].map(i=>a()<.9?deb+Math.exp(Math.log(soir?MED[i]/12:MED[i])+.8*gauss())*H:Infinity).map((t,i)=>({i,t})).sort((x,y)=>x.t-y.t);
    const faits=[];
    for(const q of quand){const e=Date.parse(pub().echeance);if(!(q.t<e)||pub().etape+'-'+pub().version!==cle)break;now=q.t;const r=await D(uid(q.i),{action:'valider',ligue:L,etape:pub().etape});if(r.ok)faits.push(q.t);if(r.avance)break}
    if(pub().etape+'-'+pub().version===cle){now=Math.max(now,Date.parse(pub().echeance))+1000;await J.tick(db,now)}
    const fin=now;etapes++;if(fin<ech-60000)avance++;faits.forEach(t=>{attente+=fin-t;nAtt++});
  }
  const nj=pub().version-v0;
  return{mode:nomMode,jours:(now-t0)/(24*H),hParJournee:(now-t0)/H/nj,attente:attente/nAtt/H,etapesAvancees:avance/etapes};
}
(async()=>{
  const modes=[['fixe (actuel)',{mode:'fixe',jours:[1,3,5],anticipe:false}],['normal (fixe + départ anticipé, 2 h min.)',{mode:'fixe',jours:[1,3,5],anticipe:true,departMinH:2}],
    ['tranquille (mar.+ven., anticipé 12 h min.)',{mode:'fixe',jours:[2,5],anticipe:true,departMinH:12}],['dès que tout le monde a validé (24 h max.)',{mode:'valid',delaiH:24,anticipe:false}],['soirée (tous présents, 1 h max.)',{mode:'valid',delaiH:1,nuit:false,uneEtape:true},true]];
  for(const[n,r,soir]of modes){const L=[];for(let g=1;g<=4;g++)L.push(await saison(n,r,g*101,soir));const m=k=>L.reduce((s,x)=>s+x[k],0)/L.length;
    console.log(n.padEnd(46),'saison :',m('jours').toFixed(1),'j · par journée :',m('hParJournee').toFixed(1),'h · attente moyenne après validation :',m('attente').toFixed(1),'h · étapes parties en avance :',Math.round(100*m('etapesAvancees'))+' %')}
})();
