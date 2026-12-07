/* Fausse base en mémoire qui remplace Supabase dans les tests (Node et navigateur). Mêmes méthodes que supabase/functions/_shared/base.ts. */
function fausseBase(){
  const B={comptes:[],reprises:[],ligues:[],clubs:[],etats:{},ordres:[],encheres:[],gazettes:[],vues:{},echanges:[],courrier:[],n:0};
  const copie=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
  const db={B,
    async ligue(id){return copie(B.ligues.find(l=>l.id===id)||null)},
    async ligueParCode(code){return copie(B.ligues.find(l=>l.code===code)||null)},
    async liguesDues(isoNow){return copie(B.ligues.filter(l=>l.echeance&&l.echeance<=isoNow&&['draft','saison','inter'].includes(l.phase)))},
    async creerLigue(row){if(B.ligues.some(l=>l.code===row.code))return null;const L=Object.assign({id:'L'+(++B.n),etape:null,etat:null,version:0,echeance:null},copie(row));B.ligues.push(L);return copie(L)},
    async majLigue(id,ch){Object.assign(B.ligues.find(l=>l.id===id),copie(ch))},
    async clubs(id){return copie(B.clubs.filter(c=>c.ligue_id===id))},
    async ajouterClub(row){B.clubs.push(Object.assign({dernier_passage:null},copie(row)))},
    async majClub(l,idx,ch){Object.assign(B.clubs.find(c=>c.ligue_id===l&&c.club_index===idx),copie(ch))},
    async supprimerLigue(l){B.ligues=(B.ligues||[]).filter(x=>x.id!==l);B.clubs=B.clubs.filter(c=>c.ligue_id!==l);delete B.etats[l];B.reprises=B.reprises.filter(r=>r.ligue_id!==l);['ordres','encheres','gazettes','echanges','courrier'].forEach(k=>{if(Array.isArray(B[k]))B[k]=B[k].filter(x=>x.ligue_id!==l)})},
    async supprimerClub(l,idx){B.clubs=B.clubs.filter(c=>!(c.ligue_id===l&&c.club_index===idx))},
    async reprise(code){return copie(B.reprises.find(r=>r.code===code)||null)},
    async poserReprise(l,idx,code){B.reprises=B.reprises.filter(r=>!(r.ligue_id===l&&r.club_index===idx));B.reprises.push({code,ligue_id:l,club_index:idx})},
    async oterReprise(l,idx){B.reprises=B.reprises.filter(r=>!(r.ligue_id===l&&r.club_index===idx))},
    async etat(id){const e=B.etats[id];return e?{etat:copie(e.etat),rev:e.rev}:{etat:null,rev:0}},
    async creerEtat(id,etat){if(B.etats[id])return false;B.etats[id]={etat:copie(etat),rev:1};return true},
    async sauverEtat(id,etat,rev){const e=B.etats[id];if(!e||e.rev!==rev)return false;e.etat=copie(etat);e.rev++;return true},
    async ordres(l,j){const o={};B.ordres.filter(x=>x.ligue_id===l&&x.journee===j).forEach(x=>{o[x.club_index]=copie(x.contenu)});return o},
    async encheres(l,tour){return B.encheres.filter(x=>x.ligue_id===l&&x.tour===tour).map(x=>({club:x.club_index,joueur:x.joueur_id,montant:x.montant}))},
    async viderEncheres(l,tour){B.encheres=B.encheres.filter(x=>!(x.ligue_id===l&&x.tour===tour))},
    async config(cle){return copie((B.config||{})[cle]||null)},
    async poserConfig(cle,v){B.config=B.config||{};if(B.config[cle])return false;B.config[cle]=copie(v);return true},
    async abonnements(uids){return copie((B.abos||[]).filter(a=>uids.includes(a.user_id)))},
    async poserAbonnement(uid,endpoint,cles){B.abos=(B.abos||[]).filter(a=>!(a.user_id===uid&&a.endpoint===endpoint));B.abos.push({user_id:uid,endpoint,cles:copie(cles)})},
    async oterAbonnement(uid,endpoint){B.abos=(B.abos||[]).filter(a=>!(a.user_id===uid&&a.endpoint===endpoint))},
    async liguesProches(de,a){return copie(B.ligues.filter(l=>l.echeance&&l.echeance>de&&l.echeance<=a&&['draft','saison','inter'].includes(l.phase)))},
    async marquerEnvoi(cle){B.envois=B.envois||[];if(B.envois.includes(cle))return false;B.envois.push(cle);return true},
    async sauvegarder(l,cle,etat){B.sauv=B.sauv||[];B.sauv=B.sauv.filter(x=>!(x.l===l&&x.cle===cle));B.sauv.push({l,cle,etat:copie(etat),cree:Date.now()+B.sauv.length});const m=B.sauv.filter(x=>x.l===l).sort((a,b)=>b.cree-a.cree);m.filter(x=>!x.cle.startsWith('jour-')).slice(10).concat(m.filter(x=>x.cle.startsWith('jour-')).slice(30)).forEach(x=>{B.sauv.splice(B.sauv.indexOf(x),1)})},
    async sauvegardes(l){return(B.sauv||[]).filter(x=>x.l===l).sort((a,b)=>b.cree-a.cree).map(x=>({cle:x.cle,cree:new Date(x.cree).toISOString()}))},
    async sauvegarde(l,cle){const x=(B.sauv||[]).find(x=>x.l===l&&x.cle===cle);return x?copie(x.etat):null},
    async publierGazettes(l,rows){rows.forEach(r=>B.gazettes.push(Object.assign({ligue_id:l},copie(r))))},
    async majVues(l,rows){rows.forEach(r=>{B.vues[l+':'+r.club_index]=copie(r.vue)})},
    async echange(id){return copie(B.echanges.find(e=>e.id===id)||null)},
    async majEchange(id,ch){Object.assign(B.echanges.find(e=>e.id===id),ch)},
    async courrier(l){return B.courrier.filter(c=>c.ligue_id===l).map(c=>({club:c.club_index,texte:c.texte}))},
    async viderCourrier(l){B.courrier=B.courrier.filter(c=>c.ligue_id!==l)},
    async vestiaire(uid){return copie((B.vest||[]).filter(v=>v.user_id===uid).sort((a,b)=>b.maj-a.maj).map(v=>({id:v.id,nom:v.nom,resume:v.resume,maj:new Date(v.maj).toISOString()})))},
    async copieVestiaire(uid,id){const v=(B.vest||[]).find(v=>v.user_id===uid&&v.id===id);return v?copie(v.club):null},
    async rangerVestiaire(uid,id,row){B.vest=(B.vest||[]).filter(v=>!(v.user_id===uid&&v.id===id));B.vest.push(Object.assign({user_id:uid,id,maj:Date.now()+B.vest.length},copie(row)))},
    async oterVestiaire(uid,id){B.vest=(B.vest||[]).filter(v=>!(v.user_id===uid&&v.id===id))},
    async compteParHash(h){const c=B.comptes.find(x=>x.hash===h);return c?c.uid:null},
    async poserCompte(uid,h){B.comptes=B.comptes.filter(x=>x.uid!==uid);B.comptes.push({uid,hash:h})},
    async transfererCompte(ancien,nouveau){
      const mes=B.clubs.filter(c=>c.user_id===nouveau).map(c=>c.ligue_id);if(B.clubs.some(c=>c.user_id===ancien&&mes.includes(c.ligue_id)))return false;
      B.clubs.forEach(c=>{if(c.user_id===ancien)c.user_id=nouveau});(B.vest||[]).forEach(v=>{if(v.user_id===ancien)v.user_id=nouveau});B.ligues.forEach(l=>{if(l.commissaire===ancien)l.commissaire=nouveau});
      B.comptes=B.comptes.filter(x=>x.uid!==nouveau);B.comptes.forEach(x=>{if(x.uid===ancien)x.uid=nouveau});return true},
  };
  return db;
}
if(typeof module!=='undefined')module.exports={fausseBase};
