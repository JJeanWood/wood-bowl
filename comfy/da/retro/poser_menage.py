# pose les choix de Juju (28/12) ; cadre (x, y, côté) sur 500 ; numéros en argument, sinon tous
import json,sys,cv2,numpy as np
from PIL import Image
sys.path.insert(0,'comfy/da');from pl_menage import src,MAIN
d=json.load(open('comfy/da/numeros.json'));CH={int(k):v for k,v in json.load(open('comfy/da/choix_menage.json')).items()}
K={59:(10,0,480),60:(30,15,440),67:(20,10,460),105:(5,0,480),116:(25,0,465),125:(20,0,470),147:(10,0,480),148:(10,0,480),149:(20,10,470),171:(15,0,470),172:(20,5,460),173:(20,0,470),193:(10,0,480),235:(5,0,480),260:(50,28,405),364:(20,5,470),323:(15,10,470),340:(15,0,475),342:(20,15,460),367:(15,5,475),11:(0,0,490),18:(60,35,420),20:(20,0,470),21:(5,0,480),22:(15,0,470),24:(5,0,480),25:(25,0,460),26:(66,36,380),27:(0,0,480),29:(50,25,420),36:(20,5,470),37:(5,0,485),44:(10,0,480),45:(5,10,480),46:(10,0,480),53:(30,0,455),70:(34,38,425),71:(5,0,480),72:(15,0,470),73:(10,10,475),84:(10,0,480),86:(15,0,475),87:(5,0,485),89:(15,0,475),90:(35,60,435),91:(15,0,475),92:(15,0,475),93:(10,0,480),102:(5,0,480),106:(15,0,470),107:(15,0,470),114:(15,10,460),117:(20,0,460),118:(25,10,450),119:(20,5,460),123:(15,10,470),124:(15,0,470),126:(5,0,480),132:(5,10,480),133:(30,0,450),134:(15,0,470),135:(15,5,475),137:(8,20,465),155:(10,0,475),156:(5,0,485),158:(15,10,460),170:(5,0,485),184:(5,0,480),187:(25,0,450),188:(15,5,470),189:(20,0,470),199:(20,10,460),200:(20,10,460),205:(25,0,450),210:(20,5,460),215:(15,5,470),216:(15,5,470),236:(20,15,460),240:(35,20,430),249:(10,5,470),250:(15,5,460),258:(30,10,440),292:(5,0,470),293:(68,15,378),294:(10,5,400),297:(45,15,400),301:(20,0,450),302:(95,15,340),304:(65,0,410),308:(30,15,440),309:(20,0,460),310:(20,0,460)}
def gris(im,h0,h1,smin,vmin,y1=.8):
    a=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2BGR);H=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);m=(((H[...,0]>=h0)|(H[...,0]<=h1))&(H[...,1]>=smin)&(H[...,1]<=125)&(H[...,2]>vmin)&(H[...,2]<190)).astype(np.uint8);m[int(y1*a.shape[0]):]=0
    v=H[...,2].astype(float);r=np.percentile(v[m>0],80);t=np.clip(v/r,0,1.2)[...,None]*np.array((128,116,120.));w=cv2.GaussianBlur(m.astype(np.float32),(3,3),0)[...,None]
    return Image.fromarray(cv2.cvtColor(np.clip(a*(1-w)+t*w,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB))
def image(n):
    v=CH[n]
    if v=='d' and n in MAIN:return Image.open(f'/tmp/ret/{n}.jpg').convert('RGB').resize((480,480),Image.LANCZOS)
    im=Image.open(src(n,v)).convert('RGB')
    if n==172:im=gris(im,150,8,25,60)
    x,y,c=K.get(n,(15,5,470));k=1024/500;return im.crop([round(q*k) for q in (x,y,x+c,y+c)]).resize((480,480),Image.LANCZOS)
if __name__=='__main__':
    N=[int(a) for a in sys.argv[2:]] or sorted(CH);C=6;W=Image.new('RGB',(C*300,(len(N)+C-1)//C*300))
    for i,n in enumerate(N):
        im=image(n);W.paste(im.resize((296,296)),(i%C*300,i//C*300))
        if sys.argv[1]=='poser':
            im.save('/home/claude/wood-bowl/'+d[str(n)],quality=90)
            if n==367:im.crop((70,0,430,360)).resize((192,192),Image.LANCZOS).save('/home/claude/wood-bowl/img/guide_barnabus.jpg',quality=90)
    W.save('/tmp/ret/pose.jpg',quality=88);print(N)
