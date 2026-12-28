"""python3 finir.py <dossier> : la queue de réverbération retombe sur le début, une seconde de marge de chaque côté (PAD de son.js), mp3."""
import json,subprocess,sys,numpy as np
D=sys.argv[1]; SR=44100
for nom,d in json.load(open(D+'/durees.json')).items():
    a=np.fromfile(D+'/'+nom+'.f32',dtype=np.float32).reshape(-1,2); L=round(d*SR); b=a[:L].copy(); q=a[L:2*L]; b[:len(q)]+=q; b*=.8/np.abs(b).max()
    np.concatenate([b[-SR:],b,b[:SR]]).tofile(D+'/x.f32')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i',D+'/x.f32','-af','highpass=f=35,acompressor=threshold=-16dB:ratio=2.5:attack=8:release=120,volume=%s'%(sys.argv[2] if len(sys.argv)>2 else '0dB'),'-ar','44100','-b:a','112k',D+'/'+nom+'.mp3'],check=True)
