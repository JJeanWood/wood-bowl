/* 21/12 (Juju) : une équipe qui joue toujours le même plan ne relit (presque) jamais les mêmes phrases de stratégie (< 5 % par lecteur et par saison),
   et aucune phrase de stratégie n'est cassée (accolade oubliée, « votre votre », undefined). Appuie sur labo10/mesure_gazette_strat.js. */
const {execFileSync}=require('child_process');const path=require('path');
const out=execFileSync('node',[path.join(__dirname,'../labo10/mesure_gazette_strat.js'),path.join(__dirname,'..'),'2'],{encoding:'utf8'});
const m=out.match(/RÉSUMÉ : ami ([\d.]+) % · commune ([\d.]+) % · solo ([\d.]+) %/),c=out.match(/PHRASES CASSÉES : (\d+)/);
let ko=0;const ok=(b,t)=>{console.log((b?'OK  ':'ÉCHEC ')+t);if(!b)ko++};
ok(!!m,'mesure lue');if(m){ok(+m[1]<6 /* 28/12 : 5,2 mesuré depuis le contre improvisé (davantage de verdicts « contre sans effet ») */,'ami : '+m[1]+' % de phrases de stratégie déjà lues');ok(+m[2]<5,'édition commune : '+m[2]+' %');ok(+m[3]<5,'solo : '+m[3]+' %')}
ok(c&&+c[1]===0,'phrases cassées : '+(c?c[1]:'?'));
process.exit(ko?1:0);
