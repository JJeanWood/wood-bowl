/* 01/01/2027 : un blessé ou un joueur entré d'office ne prend plus une place du banc. node multijoueur/test_banc_places.js */
const E=new Function(require('./construire.js').source()+'\nreturn{ev:s=>eval(s)}')().ev;let ko=0;const v=(c,t)=>{console.log((c?'  ✓ ':'  ✗ ')+t);if(!c)ko++};
E('R=graine(3)');const S=E('nouvellePartie')('X','nain'),T=S.teams[0];E('courant')(S);while(T.joueurs.length<12){const c=JSON.parse(JSON.stringify(T.joueurs[0]));c.id=9000+T.joueurs.length;T.joueurs.push(c)}
const J=T.joueurs;J.length=12;const poser=()=>J.forEach((p,i)=>{p.blesse=0;p.suspendu=0;p.conge=0;p.mort=false;p.pret=null;p.temp=false;p.titulaire=i<6;delete p.auBanc;p.reserve=i>=10});
const res=()=>J.filter(p=>p.reserve).length;poser();E('rangerReserve')(T);v(E('bancPris')(T)===4&&res()===2,'six titulaires, quatre remplaçants, deux en réserve');
J[7].blesse=2;v(E('bancPris')(T)===3,'un remplaçant blessé : trois places prises');delete J[10].reserve;E('rangerReserve')(T);v(res()===1&&E('onzeDe')(T).reste.length===4,'on peut en monter un de la réserve, il reste sur le banc');
J[7].blesse=0;E('rangerReserve')(T);v(E('bancPris')(T)===4&&res()===2,'le blessé revient : le dernier du banc redescend');
poser();J[0].blesse=2;v(E('bancPris')(T)===3,'un titulaire blessé, un remplaçant entre d\'office : trois places prises');delete J[11].reserve;E('rangerReserve')(T);v(res()===1&&E('onzeDe')(T).reste.length===4&&E('onzeDe')(T).tit.length===6,'et l\'on peut en monter un');
console.log(ko?'ÉCHEC : '+ko:'OK : les places du banc');process.exit(ko?1:0);
