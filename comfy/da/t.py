import json
from PIL import Image,ImageDraw,ImageFont
N={int(k):v for k,v in json.load(open('/tmp/da/n.json')).items()}
H={'Humains':[9,10,16,17,18,23,28,29,30,33,34,40,41,42],'Orques':[55,56,57,63,64,65,66,67,75,78,79,80,88],'Elfes':[101,102,103,109,110,111,112,120,121,128,129,130,131],
'Elfes noirs':[144,145,146,152,153,154,159,160,161,162,163,166,167,168,176,178,179,180],'Nains':[190,191,195,196,197,198,201,202,203,208,211,212,213,221,226],'Gobelins':[236,237,243,244,245,246,255,258,265,266,268,269],
'Chaos':list(range(270,291)),'Piliers créatures':list(range(291,313)),'Légendes':[349,352,353,358,359]}
json.dump(H,open('/tmp/da/hors.json','w'))
print({k:len(v) for k,v in H.items()},sum(map(len,H.values())))
e=json.load(open('/mnt/user-data/uploads/9e0581b6-wood-bowl-la-ligue-hein-2026-12-27.json'))['etat']
inv={v.replace('img/','').replace('.jpg',''):k for k,v in N.items()}
hs={n for v in H.values() for n in v};U={};tot=0;unk=[]
for T in e['teams']:
  for p in T['joueurs']:
    t=p.get('tete');c=t if isinstance(t,str) and '/' in t else None
    for k in ([c] if c else [])+[str(t),f"{p['race']}{t}",f"{p['race']}_{t}"]:
      if k in inv: n=inv[k];break
    else: unk.append((p['race'],t));continue
    tot+=1
    if n in hs:U.setdefault(T['nom'],[]).append((n,p['nom'],bool(T.get('humain'))))
print(tot,'inconnus',unk[:10],len(unk));n=0
for k,v in U.items():print(k,v);n+=len(v)
print(n)
used={x[0] for v in U.values() for x in v}
F=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",s)
def sheet(gs,out):
  s=170;c=9;g=6;hh=0
  for k in gs:hh+=46+((len(H[k])-1)//c+1)*(s+30)
  im=Image.new('RGB',(c*(s+g)+g,hh+10),(245,238,220));d=ImageDraw.Draw(im);y=6
  for k in gs:
    d.text((8,y+6),f'{k} : {len(H[k])}',font=F(26),fill=(60,30,20));y+=46
    for i,n in enumerate(H[k]):
      x=g+i%c*(s+g);yy=y+i//c*(s+30);im.paste(Image.open(N[n]).convert('RGB').resize((s,s),Image.LANCZOS),(x,yy+24))
      d.text((x,yy),str(n)+(' ★' if n in used else ''),font=F(19),fill=(150,20,20))
    y+=((len(H[k])-1)//c+1)*(s+30)
  im.save(out,quality=90)
sheet(['Humains','Orques','Elfes'],'/tmp/portraits-a-refaire-1.jpg');sheet(['Elfes noirs','Nains','Gobelins'],'/tmp/portraits-a-refaire-2.jpg');sheet(['Chaos','Piliers créatures','Légendes'],'/tmp/portraits-a-refaire-3.jpg')
