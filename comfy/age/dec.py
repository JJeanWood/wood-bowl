# découpe les planches wb_gr_* en /tmp/age/<cle>_<a><v>.jpg puis feuilles par personnage
import json,glob,os,sys
from PIL import Image,ImageDraw,ImageFont
P=json.load(open('/home/claude/outils-comfy/comfy/age/places.json'));os.makedirs('/tmp/age',exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
for l in sys.argv[1:]:
    g=sorted(glob.glob('/mnt/user-data/uploads/output/wb_gr_%s_*.png'%l))[-1];im=Image.open(g).convert('RGB');K={}
    for i,f in enumerate(P[l]):
        c=im.crop((i%8*480,i//8*480,i%8*480+480,i//8*480+480));k=f.split('_',2)[2];c.save('/tmp/age/'+k+'.png');K.setdefault(k[:-3],[]).append(k[-2:])
    s=196;KS=list(K);W=2 if max(map(len,K.values()))<4 else 1;n=5 if W==1 else 3
    def ligne(k):
        R=Image.new('RGB',(n*s,s+16),'white');d=ImageDraw.Draw(R)
        for j,(p,t) in enumerate([('/home/claude/wood-bowl/img/'+k.replace('chaos-','chaos/')+'.jpg',k)]+[('/tmp/age/%s_%s.png'%(k,a),a) for a in K[k]]):
            R.paste(Image.open(p).convert('RGB').resize((s-2,s-2),Image.LANCZOS),(j*s,0));d.text((j*s+2,s-2),t,font=F,fill='black')
        return R
    L=[ligne(k) for k in KS];C=2;S=Image.new('RGB',(C*(n*s+8),(len(L)+1)//C*(s+16)),'white')
    for i,r in enumerate(L):S.paste(r,(i%C*(n*s+8),i//C*(s+16)))
    S.save('/tmp/pl/F_%s.jpg'%l,quality=88);print(l,S.size)
