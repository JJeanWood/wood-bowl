"""contrôle : niveau de chaque couche par partie, timbre comparé à l'ancien hymne, accords entendus mesure par mesure"""
import sys,subprocess,numpy as np
D,F=sys.argv[1],sys.argv[2];SR=44100;g=[float(x) for x in sys.argv[3:6]]
SEC=[('intro',0,4),('A',4,8),('B',12,8),('pont',20,2),('A2',22,8),('fin',30,8),('coda',38,6)];db=lambda x:round(10*np.log10((x**2).mean()+1e-12),1)
S={k:np.load(D+'/'+k+'.npy')*10**(q/20) for k,q in zip(('orch','choeur','perc'),g)}
lit=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ar','44100','-ac','2','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
x=lit(F);i=lambda b:int((1+b*2.4)*SR)
print('partie   orch choeur perc | mixé');[print('%-7s'%n,*[db(S[k][i(b):i(b+c)]) for k in S],'|',db(x[i(b):i(b+c)])) for n,b,c in SEC]
def bandes(y):
    m=y.mean(1);P=np.abs(np.fft.rfft(m))**2;f=np.fft.rfftfreq(len(m),1/SR);T=P.sum();return[round(10*np.log10(P[(f>=a)&(f<b)].sum()/T),1) for a,b in((30,90),(90,250),(250,700),(700,2000),(2000,5000),(5000,12000))]
print('bandes 30-90-250-700-2k-5k-12k :',bandes(x));[print(o,bandes(lit('/home/claude/wood-bowl/mus/'+o+'.mp3'))) for o in('titre1','match1')]
def coups(y):
    e=np.abs(y.mean(1));k=441;e=e[:len(e)//k*k].reshape(-1,k).max(1);d=np.diff(20*np.log10(e+1e-3));return round(float(np.percentile(d,98)),1),round(20*np.log10(np.abs(y).max()/np.sqrt((y**2).mean())),1)
print('frappe (montée, crête/moyenne) :',coups(x),'ancien',coups(lit('/home/claude/wood-bowl/mus/titre1.mp3')),'match',coups(lit('/home/claude/wood-bowl/mus/match1.mp3')))
N='do do# ré mib mi fa fa# sol lab la sib si'.split()
H=S['orch']+S['choeur'];out=[]
for b in range(44):
    m=H[i(b)+4000:i(b+1)].mean(1);P=np.abs(np.fft.rfft(m*np.hanning(len(m))));f=np.fft.rfftfreq(len(m),1/SR);c=np.zeros(12);o=(f>60)&(f<2000);np.add.at(c,np.round(69+12*np.log2(f[o]/440)).astype(int)%12,P[o]**2);r=np.argsort(-c);out.append('/'.join(N[k] for k in r[:3]))
print('notes dominantes :',' | '.join(out))
