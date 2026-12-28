/* node rendu.js <dossier des .mid> <banque de sons> : rend chaque .mid en .f32 (stéréo entrelacée, 44,1 kHz) avec fluidsynth (js-synthesizer) */
const fs=require('fs'),path=require('path'),D=process.argv[2],R=process.env.NM||'/home/claude/musique/node_modules';
const M=require(R+'/js-synthesizer/externals/libfluidsynth-2.4.6-with-libsndfile.js'),J=require(R+'/js-synthesizer');J.Synthesizer.initializeWithFluidSynthModule(M);
(async()=>{await J.waitForReady();for(const n of Object.keys(JSON.parse(fs.readFileSync(D+'/durees.json')))){const s=new J.Synthesizer();s.init(44100,{reverbActive:true,reverbRoomSize:.55,reverbLevel:.45,reverbDamp:.35,reverbWidth:.9,chorusActive:false,polyphony:256});s.setGain(.5);
 const b=fs.readFileSync(process.argv[3]);await s.loadSFont(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const m=fs.readFileSync(D+'/'+n+'.mid');await s.addSMFDataToPlayer(m.buffer.slice(m.byteOffset,m.byteOffset+m.length));await s.playPlayer();
 const N=8192,out=[];let q=0;while(s.isPlayerPlaying()||q++<20){const L=new Float32Array(N),Rr=new Float32Array(N);s.render([L,Rr]);const I=new Float32Array(2*N);for(let i=0;i<N;i++){I[2*i]=L[i];I[2*i+1]=Rr[i]}out.push(Buffer.from(I.buffer))}
 fs.writeFileSync(D+'/'+n+'.f32',Buffer.concat(out));console.log(n,out.length*N/44100);s.close()}process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
