from PIL import Image,ImageDraw,ImageFont
import glob,os,re,json
F=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",22)
G={}
for r in ['humain','orque','elfe','elfenoir','nain','gobelin']:
    G[r]=sorted(f for f in glob.glob(f'img/{r}*.jpg') if re.match(rf'img/{r}(_[a-z]+)?\d+\.jpg',f))
G['chaos']=sorted(glob.glob('img/chaos/*.jpg'))
G['pilier']=sorted(glob.glob('img/pilier_*.jpg'))
G['legendes']=sorted(glob.glob('img/leg/*.jpg'))
G['amis']=sorted(glob.glob('img/amis/*.jpg'))
s=190;N={};n=0
for g,L in G.items():
    c=8;im=Image.new('RGB',(c*(s+6)+6,((len(L)-1)//c+1)*(s+30)+6),(245,238,220));d=ImageDraw.Draw(im)
    for i,f in enumerate(L):
        n+=1;N[n]=f;x=6+i%c*(s+6);y=6+i//c*(s+30)
        im.paste(Image.open(f).convert('RGB').resize((s,s),Image.LANCZOS),(x,y+24));d.text((x,y),str(n),font=F,fill=(120,20,20))
    im.save(f'/tmp/da/{g}.jpg',quality=88);print(g,len(L),im.size)
json.dump(N,open('/tmp/da/n.json','w'));print(n)
