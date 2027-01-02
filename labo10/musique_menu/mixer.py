"""Le mixage et la mise au niveau : python3 mixer.py <dossier> <sortie.mp3> [gains orch choeur perc en dB] [LUFS]"""
import sys,re,subprocess,numpy as np
from scipy.signal import butter,sosfilt
D,OUTF=sys.argv[1],sys.argv[2]; G=[float(x) for x in sys.argv[3:6]] or [0,0,0]; CIB=float(sys.argv[6]) if len(sys.argv)>6 else -13.5
SR=44100;A0=1.0;BARS=44;L=BARS*4*.6
S={k:np.load(D+'/'+k+'.npy') for k in('orch','choeur','perc')}
ho=sosfilt(butter(2,55,'high',fs=SR,output='sos'),S['orch'],axis=0); ch=sosfilt(butter(2,110,'high',fs=SR,output='sos'),S['choeur'],axis=0); pe=S['perc']
# moins de grondement (il mangeait tout le volume et ne s'entend pas sur un téléphone), plus de peau et de bois
pe=pe-.60*sosfilt(butter(1,95,'low',fs=SR,output='sos'),pe,axis=0)+.9*sosfilt(butter(1,[700,5000],'band',fs=SR,output='sos'),pe,axis=0)
ho=ho-.45*sosfilt(butter(1,110,'low',fs=SR,output='sos'),ho,axis=0)+.55*sosfilt(butter(1,2200,'high',fs=SR,output='sos'),ho,axis=0)
# les tambours se font une place : l'orchestre s'efface d'un souffle à chaque coup
env=np.abs(pe).max(1); k=int(.006*SR); env=np.maximum.reduceat(env,np.arange(0,len(env),k)); d=np.zeros(len(env)); x=0
for i,v in enumerate(env): x=max(v,x*np.exp(-.006/.11)); d[i]=x
d/=np.percentile(d,99); duc=np.interp(np.arange(len(pe)),np.arange(len(d))*k,1-.30*np.clip(d,0,1))[:,None]
y=(ho*10**(G[0]/20)+ch*10**(G[1]/20))*duc+pe*10**(G[2]/20)
a,b=int(A0*SR),int(round((A0+L)*SR)); B=y[a:b].copy(); q=y[b:]; B[:len(q)]+=q; B[-a:]+=y[:a]; B/=np.abs(B).max()/.7
R=3*SR; np.concatenate([B[-R:],B,B[:R]]).astype(np.float32).tofile(D+'/x.f32')
def niveau(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; r=r[r.rindex('Summary'):]; return [float(re.search(z,r)[1]) for z in(r'I:\s+(-?[\d.]+)',r'LRA:\s+(-?[\d.]+)',r'Peak:\s+(-?[\d.]+)')]
g=6.0
for _ in range(5):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i',D+'/x.f32','-af','highpass=f=30,equalizer=f=52:t=q:w=.8:g=-2,equalizer=f=320:t=q:w=1:g=-1,equalizer=f=2600:t=q:w=.8:g=1.8,treble=g=3:f=7500,acompressor=threshold=-22dB:ratio=2.2:attack=22:release=180:knee=6,volume=%.2fdB,alimiter=limit=.86:attack=3:release=70:level=0:latency=1,atrim=2:%f,asetpts=N/SR/TB'%(g,4+len(B)/SR),'-ar','44100','-b:a','160k',OUTF],check=True)
    n=niveau(OUTF)
    if abs(CIB-n[0])<.25: break
    g+=CIB-n[0]
print('boucle',len(B)/SR,'s · LUFS',n[0],'dynamique',n[1],'crête',n[2])
