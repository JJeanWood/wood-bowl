"""python3 finir.py <dossier> : colle les morceaux dans un seul mp3, chacun après 0,25 s de silence et suivi de sa réverbération (2,2 s) ; écrit places.json (début de chaque morceau) pour son.js."""
import json,subprocess,sys,numpy as np
D=sys.argv[1]; SR=44100; AV,AP=.25,2.2; out=[]; t=0; P={}
for nom,d in json.load(open(D+'/durees.json')).items():
    a=np.fromfile(D+'/'+nom+'.f32',dtype=np.float32).reshape(-1,2); L=round((d+AP)*SR); b=np.zeros((L,2),np.float32); m=min(L,len(a)); b[:m]=a[:m]; f=round(.4*SR); b[-f:]*=np.linspace(1,0,f)[:,None]
    if nom=='C': b*=.75
    out+=[np.zeros((round(AV*SR),2),np.float32),b]; P[nom]=[round(t+AV,4),round(d*144/240)]; t+=(round(AV*SR)+L)/SR
x=np.concatenate(out); x*=.8/np.abs(x).max(); x.tofile(D+'/x.f32'); json.dump(P,open(D+'/places.json','w')); print(json.dumps(P),round(t,1),'s')
gain=sys.argv[2] if len(sys.argv)>2 else '5dB'
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i',D+'/x.f32','-af','highpass=f=32,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=.9:g=1.5,treble=g=1.5:f=9000,acompressor=threshold=-20dB:ratio=2.2:attack=14:release=160:knee=6,volume=%s,alimiter=limit=.82:attack=3:release=60:level=0:latency=1'%gain,'-ar','44100','-b:a','160k',D+'/match1.mp3'],check=True)
