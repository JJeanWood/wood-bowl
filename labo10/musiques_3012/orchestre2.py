"""30/12 (Juju : « une version pour toutes les musiques refaites proprement avec les instruments ») : les cinq morceaux du jeu joués par le même orchestre que le match
(VSCO 2 Community Edition, CC0). Mêmes notes, mêmes durées, même niveau sonore que les anciens fichiers : ils les remplacent tels quels (mus/<nom>.mp3, une seconde de recouvrement de chaque côté).
python3 orchestre2.py <copie de VSCO-2-CE> <dossier de sortie> [morceau…]"""
import sys,os,subprocess,json,re
ICI=os.path.dirname(os.path.abspath(__file__)); V_,OUT=sys.argv[1],sys.argv[2]; QUI=sys.argv[3:]
sys.argv=['x',OUT,V_]; exec(open(ICI+'/../match_anime/musique/orchestre.py',encoding='utf-8').read().split("def phrase(N)")[0])
from partitions import *
W='Woodwinds/'; VC='Strings/Viola Section/'; CB='Strings/Solo Contrabass/'
# pupitres : (banque courte, banque tenue, gain, place, salle, retard, écart de justesse en centièmes, octave)
ORCH={
 # la cornemuse : deux hautbois qui se frottent, une clarinette dessous ; droit, sans vibrato, comme une anche
 'cornemuse':[(W+'Oboe/Stacc',W+'Oboe/Sus',.62,-.10,.30,0,-5,0),(W+'Oboe/Stacc',W+'Oboe/Sus',.52,.06,.34,.008,7,0),(W+'Clarinet/stac',W+'Clarinet/susLong',.34,0,.30,.004,0,0)],
 'cors':[(BR+'F Horn/stac',BR+'F Horn/sus',.80,-.28,.44,0,0,0),(BR+'F Horn/stac',BR+'F Horn/sus',.62,-.08,.46,.012,4,0)],
 'cuivres':[(BR+'Tenor Trombone/stac',BR+'Tenor Trombone/sus',.70,.30,.40,.004,0,0),(BR+'Trumpet/stac',BR+'Trumpet/sus',.50,.16,.40,0,0,0)],
 'trompette':[(BR+'Trumpet/stac',BR+'Trumpet/sus',.90,.05,.30,0,0,0)],
 'tuba':[(BR+'Tuba/stac',None,.92,.22,.24,0,0,0)],
 'violoncelles':[(CE+'spic',CE+'susvib',.74,.40,.26,0,0,0),(CB+'Spic',CB+'SusNV',.46,.52,.22,.004,0,-12)],
 'contrebasse':[(CB+'Pizz',None,.95,.18,.18,0,0,0)],
 'cordes':[(VC+'spic',VC+'susvib',.50,.22,.40,.006,0,0),(VS+'Spic',VS+'susVib',.44,-.45,.40,0,0,12)],
 'violon':[(SV+'spic',SV+'Arco Vib',.95,-.16,.22,0,0,0),(VS+'Spic',VS+'susVib',.42,-.45,.34,.006,0,0)],
 'flute':[(W+'Flute/stac',W+'Flute/susvib',.92,-.06,.32,0,0,0)],
 'basson':[(W+'Bassoon/stac',W+'Bassoon/sus',1.0,-.04,.20,0,0,0)],
 'luth':[('Strings/Harp',None,.62,-.32,.26,0,0,0)],
 'glock':[('Percussion/Glock',None,.24,.35,.40,0,0,0)],
 'pizz':[(VS+'Pizz',None,.60,-.38,.28,0,0,0),('Strings/Viola Section/pizz',None,.50,.10,.28,.004,0,0)],
 # le chœur de novembre était synthétique : un petit orgue portatif, tout doux, tient les mêmes accords
 'choeur':[('Keys/Organ/Quiet','Keys/Organ/Quiet',.36,0,.62,0,0,0)],
}
TESS.update({'Oboe':(58,91),'Clarinet':(50,89),'Bassoon':(34,72),'Harp':(28,100),'Glock':(67,108),'Pizz':(28,96),'pizz':(48,88),'Viola':(48,84),'Organ':(36,90)})
TESS[CB]=(23,60); TESS[VC]=(48,84); TESS[VS]=(55,96); TESS[W+'Flute']=(60,96)
def dans(dos,p):
    a,b=next(v for k,v in sorted(TESS.items(),key=lambda x:-len(x[0])) if k in dos)
    while p<a: p+=12
    while p>b: p-=12
    return p
# l'orgue : les fichiers portent un numéro de touche ; la hauteur est mesurée, le décalage est le même partout
def orgue(dos):
    B={};br=[]
    for f in sorted(glob.glob(V+'/'+dos+'/*Man3*.wav')):
        a=lire(f); k=int(re.search(r'_(\d+)_rr',f)[1]); m=a.mean(1)[int(.3*SR):int(1.6*SR)]; S_=np.abs(np.fft.rfft(m*np.hanning(len(m)),1<<18)); fr=np.fft.rfftfreq(1<<18,1/SR); br.append((k,69+12*np.log2(max(30,fr[np.argmax(S_*(fr>30))])/440),a))
    d=[round(h-k) for k,h,_ in br]; dec=max(set(x%12 for x in d),key=[x%12 for x in d].count); base=max(set(x for x in d if x%12==dec),key=d.count); print('orgue décalage',base,d)
    for k,h,a in br: n_=k+base; B[n_]={1:[(justesse(a,n_),a,parle(a))]}
    return B
for _d in ('Keys/Organ/Quiet',): banque.__defaults__[0][_d]=orgue(_d)
# le glockenspiel : ses lames n'ont pas d'harmoniques régulières, on lit donc la note fondamentale
def glock(dos):
    B={}
    for f in sorted(glob.glob(V+'/'+dos+'/*.wav')):
        a=lire(f); m=a.mean(1)[:int(.6*SR)]; S_=np.abs(np.fft.rfft(m*np.hanning(len(m)),1<<18)); h=69+12*np.log2(np.fft.rfftfreq(1<<18,1/SR)[np.argmax(S_)]/440); n_=round(h); B[n_]={1:[(100*(h-n_),a,parle(a))]}
    return B
banque.__defaults__[0]['Percussion/Glock']=glock('Percussion/Glock')
# timbales : on mesure la note de chaque peau
TIM={}
for k in range(1,6):
    f=coups('Timpani/Timpani%d_Hit_v3_rr1*'%k)
    if not f: continue
    a=lire(f[0]).mean(1)[int(.08*SR):int(.9*SR)]; S_=np.abs(np.fft.rfft(a*np.hanning(len(a)),1<<18)); fr=np.fft.rfftfreq(1<<18,1/SR); m_=(fr>60)&(fr<260); TIM[k]=69+12*np.log2(fr[m_][np.argmax(S_[m_])]/440)
print('timbales',{k:round(v,2) for k,v in TIM.items()})
TIMF={k:[c for c in (coups('Timpani/Timpani%d_Hit_v%d_*'%(k,v)) for v in(1,3,4)) if c] for k in TIM}
def timbale(p,v):
    k=min(TIM,key=lambda k:min(abs(TIM[k]-q) for q in(p-12,p,p+12))); q=min((p-12,p,p+12),key=lambda q:abs(q-TIM[k])); return frappe(TIMF[k],v,2**((q-TIM[k])/12))
def joue(nom):
    s,bars=MORCEAUX[nom](); BT=60/s.bpm; L=bars*s.bpb*BT; A0=1.0; Q=3.0; M=int((A0+L+Q)*SR); sec=np.zeros((M,2),np.float32); env=np.zeros((M,2),np.float32); random.seed(nom); np.random.seed(len(nom)*7+3); mes=2*s.bpb
    def pose(y,t,g,pan,r): ajoute(sec,y,A0+t,g,pan); ajoute(env,y,A0+t,g*r,pan)
    vus=set(); N=sorted(s.N,key=lambda x:x[2]); melo={'cornemuse','cors','cuivres','trompette','violon','flute','basson'}
    for i,p,t,d,v in N:
        x=(t%mes)/mes; vv=max(1,min(127,v*(1+(.09 if i in melo else .04)*np.sin(np.pi*x))*(1.04 if t%s.bpb==0 else 1 if t%1==0 else .94)))/127; ts=t*BT
        if i=='perc':
            for y,g,pan,r in perc(p,vv): pose(y,ts+random.gauss(0,.003),g*(.8 if nom=='club1' else 1),pan,r)
            continue
        if i=='taiko': pose(frappe(GC,vv,1.0,1.4),ts+random.gauss(0,.003),1.75,-.12,.34); pose(frappe(TUM,vv,.5,.9),ts,.62,.15,.36); continue
        if i=='timbales': pose(timbale(p,vv),ts+random.gauss(0,.002),.62 if d>.5 else .40,.30,.38); continue
        for j,(court,tenu,g,pan,r,av,ce,oc) in enumerate(ORCH[i]):
            q=dans(court,p+oc); c=(i,j,q,round(t,2))
            if c in vus: continue
            vus.add(c); tt=ts+av+random.gauss(0,.006 if i in melo else .004); al=ce+random.gauss(0,2.5); u=max(.05,min(1,vv+random.uniform(-.06,.06))); ds=d*BT
            if i=='cornemuse' and j==0 and t%1==0 and d>=.95*.9:   # l'ornement du sonneur : une petite note au-dessus, juste avant
                y=jouer(court,dans(court,p+2),u*.7,.045,.03,alea=al); pose(y,tt-AV[0]-.055,g*.6,pan,r)
            if i=='luth': y=jouer(court,q,u,max(.5,ds),.9,alea=al); pose(y,tt-AV[0],g,pan,r); continue
            if not tenu or (ds<.34 and court!=tenu): y=jouer(court,q,u,max(.10,ds*1.05)+.03,.18 if tenu else .5,alea=al); pose(y,tt-AV[0],g,pan,r); continue
            if i in('choeur','cordes'):   # les nappes : aucune attaque, elles respirent
                y=jouer(tenu,q,u,ds,.45,alea=al); m=len(y); y*=np.clip(np.arange(m)/SR/.28,0,1)[:,None]**.7; pose(y,tt-.05,g,pan,r); continue
            if court!=tenu: y=jouer(court,q,u,.14,.12,alea=al); pose(y,tt-AV[0],g*.55,pan,r)
            y=jouer(tenu,q,u,ds*.97,.16,alea=al); m=len(y); xx=np.arange(m)/SR; y*=(np.clip(xx/.03,0,1)*(.82+.18*np.clip(xx/max(.3,ds*.7),0,1)))[:,None]; pose(y,tt-AV[0]*.6,g*.9,pan,r)
    w=np.stack([fftconvolve(env[:,k],IR[:,k])[:M] for k in(0,1)],1); y=sec+w*.95
    a,b=int(A0*SR),int(round((A0+L)*SR)); B=y[a:b].copy(); q=y[b:]; B[:len(q)]+=q; B[-a:]+=y[:a]; return B
def niveau(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; r=r[r.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)',r)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',r)[1])
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for nom in QUI or MORCEAUX:
        B=joue(nom); B/=np.abs(B).max()/.7; R=3*SR; x=np.concatenate([B[-R:],B,B[:R]]).astype(np.float32); x.tofile(OUT+'/x.f32'); old=ICI+'/../../mus/'+nom+'.mp3'; old=OUT+'/avant_'+nom+'.mp3' if os.path.exists(OUT+'/avant_'+nom+'.mp3') else old
        ci,_=niveau(old); g=0.0
        for _ in range(3):
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i',OUT+'/x.f32','-af','highpass=f=34,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=.9:g=1.2,treble=g=2.5:f=7000,acompressor=threshold=-20dB:ratio=1.8:attack=18:release=200:knee=6,volume=%.2fdB,alimiter=limit=.84:attack=4:release=80:level=0:latency=1,atrim=2:%f,asetpts=N/SR/TB'%(g,4+len(B)/SR),'-ar','44100','-b:a','160k',OUT+'/'+nom+'.mp3'],check=True)
            i,pk=niveau(OUT+'/'+nom+'.mp3'); g+=ci-i
            if abs(ci-i)<.3: break
        print(nom,'boucle',round(len(B)/SR,2),'s, niveau',i,'(avant',ci,') crête',pk,flush=True)
