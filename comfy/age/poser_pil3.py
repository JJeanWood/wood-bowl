# 29/12 : pose 296 (n4, j0, v0) et 377 (n2, j0, v0)
from PIL import Image,ImageDraw
U='/mnt/user-data/uploads/output/wb_rpC_%s_00001_.png';D='/home/claude/wood-bowl/img/'
def plaque(a):
    b=a.resize((4096,4096),Image.LANCZOS);d=ImageDraw.Draw(b);q=lambda P:[(1600+x,480+y) for x,y in P]
    d.polygon(q([(168,160),(240,134),(330,122),(700,122),(800,134),(862,176),(862,304),(804,352),(520,330),(222,356),(162,300)]),fill=(12,12,14))
    d.polygon(q([(186,170),(240,148),(330,138),(700,138),(800,150),(845,186),(845,298),(800,336),(520,315),(222,340),(180,294)]),fill=(160,162,170))
    d.polygon(q([(200,178),(330,152),(700,152),(826,182),(826,206),(700,180),(330,180),(200,206)]),fill=(206,208,214))
    for x in(250,780):d.ellipse(q([(x-26,222),(x+26,274)]),fill=(96,98,108),outline=(14,12,14),width=9)
    return b.resize((1024,1024),Image.LANCZOS)
A='/home/claude/outils-comfy/comfy/age/'
for k,t,box in(('296','pilier_crapaud2',(44,8,984,948)),('377','pilier_ogre3',(70,0,890,820))):
    for z,f in(('m',D+t+'.jpg'),('j',D+'age/'+t+'_j.jpg'),('v',D+'age/'+t+'_v.jpg')):
        a=Image.open(A+'wb_dep_c%s.jpg'%k if z=='m' else U%(k+z+'0')).convert('RGB')
        if k=='296' and z!='m':a=plaque(a)
        a.crop(box).resize((480,480),Image.LANCZOS).save(f,quality=88)
