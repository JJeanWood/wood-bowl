/* Combien vaut 1 point de note ? Chaque club ami, ses 6 titulaires relevés de +1 / +3 (sur les trois notes), joue aller-retour contre les 7 autres
   (plans neutres, forme 80, 200 tirages par match, moteur au choix). Résultat en points sur une saison de 14 matchs.  node labo10/analyse/q_valeur_note.js [dossier] */
const E=require('./lib.js')(process.argv[2]||'/home/claude/wood-bowl');const ev=E.ev;
const S=E.lireLigue('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json');ev('courant')(S);
const simMatch=ev('simMatch'),graine=ev('graine'),choisir=ev('choisirTitulaires'),onzeDe=ev('onzeDe');E.setExpl(true);
const prep=T=>{const X=JSON.parse(JSON.stringify(T));X.joueurs=X.joueurs.filter(p=>!p.mort);X.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=80});choisir(X);return X};
const N=200,op={consigne:'normal',tactique:'equilibre',plan:1,pression:false};
const out=[];
S.teams.filter(T=>T.humain).forEach(T=>{const r=[0,1,3].map(b=>{let pts=0;S.teams.forEach(U=>{if(U===T)return;[0,1].forEach(c=>{
  const A0=prep(T);onzeDe(A0).tit.forEach(p=>{['f','v','t'].forEach(k=>p[k]=Math.min(99,p[k]+b))});const a=JSON.stringify(A0),u=JSON.stringify(prep(U));
  for(let k=0;k<N;k++){E.setR(graine(k*131+c*7+U.id*1009));const A=JSON.parse(a),B=JSON.parse(u);const s=c?simMatch(S,B,A,[op,op]).score.slice().reverse():simMatch(S,A,B,[op,op]).score;pts+=(s[0]>s[1]?3:s[0]===s[1]?1:0)/N}})});return pts});
  out.push(r);console.log(T.court.padEnd(28)+' pts sur 14 matchs : '+r.map(x=>x.toFixed(1)).join(' / ')+'  → +1 note aux 6 titulaires = '+(r[1]-r[0]>=0?'+':'')+(r[1]-r[0]).toFixed(2)+' pts ; +3 = +'+(r[2]-r[0]).toFixed(2))});
const m=k=>out.reduce((s,r)=>s+r[k]-r[0],0)/out.length;console.log('moyenne : +1 note aux 6 titulaires ≈ +'+m(1).toFixed(2)+' pts par saison ; +3 notes ≈ +'+m(2).toFixed(2));
