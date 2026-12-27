// 24/12 (Juju, Noël) : le CADEAU du commissaire (un bon pour un stage gratuit) : dépôt à tous les amis, déballage, stage gratuit, bon consommé.
// node multijoueur/test_cadeau.js [fichier de ligue]
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n');
const M=new Function(src+';return {happening,appliquerAction,vuePour,vueClub,bonStage,STAGES,G,estH,nouvelleLigue:typeof nouvelleLigue!=="undefined"?nouvelleLigue:null,graine,setR:f=>{R=f}}')();
let ko=0;const v=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)ko++};
const f=process.argv[2]||'/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json';
if(!fs.existsSync(f)){console.log('OK : cadeau (pas de fichier de ligue, test sauté)');process.exit(0)}
const S=JSON.parse(fs.readFileSync(f,'utf8')).etat;M.setR(M.graine(4));
const H=S.teams.filter(M.estH),IA=S.teams.filter(t=>!M.estH(t));
console.log('ligue : phase',S.phase,'· amis',H.length,'· ordinateur',IA.length);
v(M.happening(S,IA[0]||H[0],{k:'cadeau',titre:'Un cadeau sous le sapin',texte:'Joyeux Noël !'})===null,'le commissaire dépose le cadeau, même à l\'intersaison et quel que soit le club choisi');
v(H.every(T=>(M.G(S,T).cadeaux||[]).filter(c=>!c.ouvert).length===1),'chaque ami a un paquet non déballé');
v(IA.every(T=>!(T.gest&&T.gest.cadeaux)),'les clubs de l\'ordinateur n\'ont rien');
v(typeof M.happening(S,H[0],{k:'cadeau'})==='string','un second dépôt est refusé tant que les paquets ne sont pas déballés');
const pub=JSON.stringify(M.vuePour(S,-1)),autre=JSON.stringify(M.vuePour(S,H[1].id).teams[H[0].id]);
v(!pub.includes('cadeaux')&&!autre.includes('bonStage')&&!autre.includes('cadeaux'),'le paquet est privé : ni la copie publique ni un autre ami ne le voient');
v((M.vueClub(S,H[0].id).club.gest.cadeaux||[]).length===1,'l\'ami le reçoit dans sa vue de club');
const autreAvant=JSON.stringify([M.bonStage(S,H[1]),M.G(S,H[1]).cadeaux]); // 27/12 : dans la vraie ligue l'autre a pu déballer le sien
const T=H[0],g=M.G(S,T),c=g.cadeaux[0];
v(M.bonStage(S,T)===0,'avant de déballer : pas de bon');
let r=M.appliquerAction(S,T,{k:'cadeauOuvrir',id:c.id});
v(r&&!r.erreur&&M.bonStage(S,T)===1&&c.ouvert,'déballer donne un bon de stage ('+JSON.stringify(r).slice(0,60)+')');
r=M.appliquerAction(S,T,{k:'cadeauOuvrir',id:c.id});v(r&&r.erreur,'on ne déballe pas deux fois');
const J=T.joueurs.filter(p=>!p.blesse&&!p.conge&&!p.pret&&!p.temp&&p.stageS!==S.saison&&!p.leg);
const p1=J[0],or0=T.or;T.or=0; // même sans un sou
r=M.appliquerAction(S,T,{k:'stage',v:'talent',id:p1.id});
v(r&&!r.erreur&&T.or===0&&M.bonStage(S,T)===0&&p1.stageS===S.saison,'avec le bon, un stage de talent (60 po) part sans rien payer, même caisse vide : '+(r.erreur||'').slice(0,60));
v(/Bon de stage utilisé/.test(r.msg||r.texte||JSON.stringify(r)),'le compte rendu dit que le bon a servi');
r=M.appliquerAction(S,T,{k:'stage',v:'f',id:J[1].id});v(r&&r.erreur,'le bon ne sert qu\'une fois : le stage suivant redevient payant (refusé caisse vide)');
T.or=100;r=M.appliquerAction(S,T,{k:'stage',v:'f',id:J[1].id});v(r&&!r.erreur&&T.or===100-M.STAGES.f.cout,'et se paie normalement ensuite ('+T.or+' po)');
v(JSON.stringify([M.bonStage(S,H[1]),M.G(S,H[1]).cadeaux])===autreAvant,'les autres amis gardent leur paquet fermé');
console.log(ko?'ÉCHEC : '+ko+' problème(s)':'OK : cadeau du commissaire (dépôt à tous, déballage, stage gratuit une fois)');process.exit(ko?1:0);
