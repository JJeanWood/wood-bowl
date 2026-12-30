const j=require('./jambe.js'),d=require('./d.js'),ev=d.ev,N=4000;ev("globalThis.__calN=calerNote");ev("calerNote=(p,c)=>{if(c===70.5){p.f=91;p.v=39;p.t=51;p.sp=38;p.age=20;return p}if(c===78.5){p.f=95;p.v=52;p.t=57;p.sp=45;return p}return globalThis.__calN(p,c)}");
const E1=['Pilier',70.5],E2=['Pilier',78.5],r=(t,n,x)=>d.log(t.padEnd(40),['contre','mur','lecture'].map(k=>k==='lecture'&&n.filter(q=>/LaJ|Rur|Lir/.test(q)).length<2?'':k+' '+j.run(n,x,k,{},N)).join(' '));
r('actuelle (Nakka)',['Frida','Urzha','Lirian','Rurik','LaJambe','Nakka'],[]);r('sans pilier, Faelys 1-3-2',['Frida','Urzha','Lirian','LaJambe','Nakka','Faëlys'],[]);
r('Ecrase-Tout + Lirian',['Frida','Urzha','Nakka','Lirian','LaJambe'],[E1]);r('Ecrase-Tout + Faelys',['Frida','Urzha','Nakka','Faëlys','LaJambe'],[E1]);
r('grandi 78 + Lirian',['Frida','Urzha','Nakka','Lirian','LaJambe'],[E2]);r('grandi 78 + Faelys',['Frida','Urzha','Nakka','Faëlys','LaJambe'],[E2]);
