const d=require('./d.js'),ev=d.ev,E=ev('ETATS');const go=l=>{for(const c of [[6,0,0,0],[5,1,0,0],[4,1,1,0],[3,2,1,0],[2,2,2,0]]){let s=0,n=0;for(const k of['contre','pressing','mur','equilibre']){s+=d.mesure(c,k,1200,8e6).v;n++}d.log(l,c.join(''),(s/n).toFixed(1))}};
go('actuel');['mur','brutes','rouleau'].forEach(i=>{const e=E.find(x=>x.id===i);e.att=1;e.def=1});go('sans bonus');
E.find(x=>x.id==='rouleau').att=.94;E.find(x=>x.id==='rouleau').def=1.0;E.find(x=>x.id==='brutes').att=.95;E.find(x=>x.id==='mur').att=.97;go('essai malus');
