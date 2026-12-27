# Hugo 36 : barbichette et pattes dessinées à l'encre (le générateur ajoute toujours une barbe entière). Repère : zone (280,260)-(780,760) agrandie 3 fois.
import random,math
from PIL import Image,ImageDraw
random.seed(7)
a=Image.open('/home/claude/outils-comfy/comfy/choix/wb_ami11_hugo_2.jpg').convert('RGB')
Z=a.crop((280,260,780,760)).resize((3000,3000),Image.LANCZOS);d=ImageDraw.Draw(Z);K=2
def spl(P,n=14):
    o=[];m=len(P)
    for i in range(m):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%m],P[(i+2)%m]
        for j in range(n):
            t=j/n;o.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t**3) for k in(0,1)))
    return o
def pl(P,c):d.polygon([(x*K,y*K) for x,y in P],fill=c)
def poil(x,y,ang,L,w,c=(0,0,0)):
    ca,sa=math.cos(ang),math.sin(ang);b=.18*L
    pl([(x-sa*w/2,y+ca*w/2),(x+ca*L*.55-sa*b*.3,y+sa*L*.55+ca*b*.3),(x+ca*L,y+sa*L),(x+ca*L*.5+sa*w*.4,y+sa*L*.5-ca*w*.4),(x+sa*w/2,y-ca*w/2)],c)
def bord(P,ang,L,w,pas=11):
    for (x0,y0),(x1,y1) in zip(P,P[1:]):
        n=max(1,int(math.hypot(x1-x0,y1-y0)/pas))
        for i in range(n):
            t=i/n;poil(x0+(x1-x0)*t,y0+(y1-y0)*t,ang(t)+random.uniform(-.12,.12) if callable(ang) else ang+random.uniform(-.12,.12),L*random.uniform(.8,1.2),w)
GR=(120,120,120);PEAU=(217,132,104)
# --- barbichette
C=[(884,800),(925,880),(968,960),(985,1030),(955,1100),(918,1150),(888,1200),(858,1150),(818,1100),(792,1030),(808,960),(848,880)]
S=spl(C);cx,cy=886,1010
bas=[(x,y) for x,y in S if y>1078];lis=[(cx+(x-cx)*1.10,y+(8 if y>1080 else 0)) for x,y in S if y>1076]
pl(lis,PEAU)                # liseré clair : la pointe se détache de l'ombre du cou
pl(S,(0,0,0))
bord([(808,960),(792,1030)],math.pi*.62,26,9);bord([(968,960),(985,1030)],math.pi*.38,26,9)
bord([(848,880),(808,960)],math.pi*.66,22,8);bord([(925,880),(968,960)],math.pi*.34,22,8)
for x,y,an,L in [(850,930,1.75,60),(872,960,1.65,75),(900,950,1.5,75),(925,945,1.35,55),(838,1010,1.6,55),(866,1055,1.6,60),(905,1050,1.5,62),(938,1010,1.45,55)]:poil(x,y,an,L,4,GR)
# --- patte gauche (à l'image)
P=[(196,300),(262,235),(282,310),(292,390),(312,470),(345,545),(372,602),(300,622),(236,640),(222,560),(219,470),(214,380)]
pl(spl(P),(0,0,0))
bord([(282,310),(292,390),(312,470),(345,545),(372,602)],1.15,24,9);bord([(236,634),(300,618),(368,598)],1.45,26,10)
for x,y,an,L in [(246,330,1.45,60),(262,400,1.4,65),(240,440,1.5,60),(278,470,1.3,65),(252,530,1.45,60),(300,540,1.2,50)]:poil(x,y,an,L,4,GR)
# --- patte droite (vue de biais)
P=[(1378,350),(1345,420),(1300,490),(1262,550),(1226,612),(1262,632),(1300,640),(1318,560),(1335,480),(1385,400)]
pl(spl(P),(0,0,0));bord([(1345,420),(1300,490),(1262,550),(1226,612)],2.05,22,9);bord([(1226,610),(1262,630),(1300,638)],1.75,24,9)
for x,y,an,L in [(1330,470,1.95,50),(1300,530,2.0,50),(1278,580,1.95,38)]:poil(x,y,an,L,4,GR)
r=a.copy();r.paste(Z.resize((500,500),Image.LANCZOS),(280,260))
r.save('/tmp/da/hugo38.png');r.save('/home/claude/outils-comfy/comfy/choix/hugo38.jpg',quality=95)
im=Image.new('RGB',(2048,1024));im.paste(a,(0,0));im.paste(r,(1024,0));im.save('/tmp/da/h2.jpg',quality=92)
