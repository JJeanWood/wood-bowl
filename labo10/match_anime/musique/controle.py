"""Contrôle à la mesure (je n'entends pas) : justesse de chaque pupitre joué seul, équilibre, attaques. python3 controle.py <dossier> <vsco>"""
import json,sys,numpy as np
import orchestre as O
N=json.load(open(O.D+'/notes.json')); T=json.load(open(O.D+'/durees.json')); SR=O.SR
nom={0:'violons',1:'cors',2:'tambours',3:'basses',4:'trompettes+trombones',5:'flûte',6:'trombone+tuba',7:'roulement',9:'percussions'}
print('ÉQUILIBRE (dB, à sec + salle), par morceau')
for s in ('A1','A2','P1','B1','T1','F'):
    r={}
    for c in nom:
        L=[n for n in N[s] if n[0]==c]
        if L: y=O.morceau(s,L,T[s]); r[nom[c]]=float(round(20*np.log10(np.sqrt((y**2).mean())+1e-9),1))
    print(s,r)
print('JUSTESSE (cents, note jouée seule 0,35 s, médiane et pire) ; ATTAQUE (ms jusqu\'à la moitié de la crête)')
for c,P in O.PUP.items():
    ps=sorted({n[1] for s in N for n in N[s] if n[0]==c})
    for court,tenu,*_ in P:
        for dos in (court,tenu):
            if not dos: continue
            E=[];A=[]
            for p in ps:
                q=O.dans(court,p); y=O.jouer(dos,q,.8,.35,.1).mean(1); e=np.abs(y); k=np.convolve(e,np.ones(200)/200,'same'); A.append((np.argmax(k>k.max()*.5)/SR-O.AV[0])*1000)
                w=y[int(.05*SR):int(.4*SR)]; S=np.abs(np.fft.rfft(w*np.hanning(len(w)),1<<18)); df=SR/(1<<18); f=440*2**((q-69)/12); best=None
                for h in(1,2,3):   # l'harmonique la plus forte
                    a,b=int(f*h*2**(-1/12)/df),int(f*h*2**(1/12)/df); j=a+np.argmax(S[a:b]); z=(S[j]*(1 if h==1 else .8),1200*np.log2(j*df/(f*h)))
                    if best is None or z[0]>best[0]: best=z
                bas=S[int(f*.47/df):int(f*.53/df)].max(); E.append((round(best[1]),q,round(20*np.log10(bas/best[0]))))
            x=[abs(e[0]) for e in E]; print('%-22s %-32s med %3d pire %4s  attaque %3d ms | octave dessous > -8 dB : %s'%(nom[c],dos,np.median(x),max(E,key=lambda e:abs(e[0]))[:2],np.median(A),[e[1] for e in E if e[2]>-8]))
