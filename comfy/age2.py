# 29/12 : LES TROIS ÂGES de tous les personnages. Départ = portrait actuel lissé ; fiches dans age_fiches.txt / age_piliers.txt
# natif(k) = l'âge que montre le portrait actuel (j / m / v) ; on dessine les deux autres.
exec(open('comfy/genres.py').read())
import cv2,numpy as np,re,sys,os
IMG='/home/claude/wood-bowl/img/'
SRC=open('/home/claude/wood-bowl/moteur.js').read()
VJ=set(re.findall(r"'(\w+)'",SRC[SRC.index('const VISAGES_JEUNES='):SRC.index('const VISAGES_AGES=')]))
VV={'nain2','nain6','nain_s11','humain_s11','gobelin_fs5'}
FI={l.split('|')[0]:l.rstrip('\n').split('|')[1:] for l in open('comfy/age_fiches.txt') if l[0]!='#'}
PI={l.split('|')[0]:l.rstrip('\n').split('|')[1:] for l in open('comfy/age_piliers.txt') if l[0]!='#'}
def natif(k):
    if k in PI:return 'm'
    if k in VV or re.search(r'_f?v\d+$',k):return 'v'
    if k=='gobelin_j4':return 'm'
    if k in VJ or re.search(r'_f?j\d+$',k):return 'j'
    return 'm'
ESP={'humain':'','orque':'orc, colored skin, green skin, small tusks, ','elfe':'elf, long pointed ears, ','elfenoir':'dark elf, colored skin, dark grey skin, long pointed ears, ','nain':'fantasy dwarf, stout, wide face, big nose, thick neck, ','gobelin':'goblin, colored skin, green skin, huge pointed ears, '}
NC=M+"dripping, slime, tears, saliva, sweat, text on helmet, child, loli, nude, cleavage, sexy, makeup, "+N0+N1+", "
ST2=", upper body portrait, looking at viewer, 1980s vintage sports illustration, retro comic art, bold black ink outlines, halftone dots, screentone shading, vivid flat colors, plain flat vivid %s background"
def fiche(k,a):
    """renvoie (positif, négatif)"""
    if k in PI:
        esp,j,v,ten,fo=PI[k];hum='chaos' in k and not re.search('bouc|m1$',k)
        ag={'j':'('+j+':1.25)','v':'('+v+':1.3)'}[a]
        return "masterpiece, best quality, solo, monster, "+ag+", "+esp+", fantasy american football player, "+ten+(", brand new shiny gear" if a=='j' else ", worn scratched dented gear")+ST2%fo, NC+("old, wrinkles, grey fur, scars, " if a=='j' else "young, smooth, cute, ")
    h,b,t,g,fo=FI[k];r=k.split('_')[0].rstrip('0123456789');f='_f' in k;nain=r=='nain'
    p="masterpiece, best quality, solo, ";n=NC
    if f:
        p+="1girl, ";n+="1boy, beard, moustache, facial hair, "
        if a=='j':p+="(young woman, fresh young face:1.2), smooth skin, big bright eyes, ";n+="old, mature, wrinkles, grey hair, scars, "
        if a=='m':p+="(mature female, adult woman:1.25), (sharp narrow eyes:1.15), high cheekbones, defined jaw, confident, small scar, ";n+="old, wrinkles, big round eyes, blush, teenager, cute, "
        if a=='v':p+="(middle-aged woman, mature female:1.25), (light wrinkles, crow's feet:1.1), narrow tired eyes, scars, ";n+="young, big round eyes, blush, teenager, cute, elderly, "
    else:
        p+="1boy, male focus, ";n+="1girl, female, breasts, long eyelashes, lipstick, "
        if a=='j':p+="(young man, fresh young face:1.2), smooth skin, bright eager eyes, ";n+="old, wrinkles, grey hair, white hair, scars, "+("long beard, " if nain else "beard, moustache, stubble, ")
        if a=='m':p+="(mature male, adult man:1.2), strong square jaw, sharp eyes, small scar, ";n+="old, grey hair, wrinkles, child, teenager, cute, "
        if a=='v':p+="(middle-aged man, veteran:1.25), (wrinkles, crow's feet:1.15), tired hard eyes, scars, ";n+="young, child, teenager, cute, smooth skin, "
    if r in('elfe','elfenoir') and a!='v':n=n.replace('white hair, ','')
    p+=ESP[r]
    blanc=re.search('white hair|silver hair|white mohawk|white braid|white topknot|white pony|white spiky|half white',h) or 'white' in h
    if a=='v':p+=("(thin faded grey hair:1.1), " if blanc else "(grey streaks in hair, greying hair:1.25), ")+h+", "
    else:
        p+=h+", "
        if not blanc:n+="grey hair, white hair, "
    if not f:
        if nain:
            if a=='j':p+="(very short stubble beard:1.2), " if b else ""
            elif b:p+=("(grey and white streaked beard:1.25), " if a=='v' else "")+b+", "
        elif a=='m':p+=(b or "light stubble")+", "
        elif a=='v':p+="greying "+(b or ("stubble" if r!='orque' else "chin stubble"))+", "
    if a=='j':t=re.sub(r'(, )?(scars?( on \w+| across \w+)?|scarred \w+|wrinkles)(?=,|$)','',t).strip(', ')
    p+=t+", fantasy american football player, "+g+(", brand new shiny gear" if a=='j' else ", worn scratched gear" if a=='v' else "")
    if 'no helmet' in h:n+="helmet, "
    if a=='m' and not b and not f:pass
    return p+ST2%fo,n
def lire(k):
    a=cv2.resize(cv2.imread(IMG+k+'.jpg'),(1024,1024),interpolation=cv2.INTER_LANCZOS4)
    return cv2.medianBlur(cv2.bilateralFilter(a,9,40,7),5)
def travail(L,nom,forces,graine=291200):
    """L=[(cle,age)], au plus 12 portraits par planche de départ ; forces(k,a)=[(lettre,denoise)]"""
    KS=list(dict.fromkeys(k for k,_ in L));C=4;pl=np.zeros(((len(KS)+C-1)//C*1024,C*1024,3),np.uint8)
    for i,k in enumerate(KS):pl[i//C*1024:i//C*1024+1024,i%C*1024:i%C*1024+1024]=lire(k)
    os.makedirs('comfy/age',exist_ok=True);cv2.imwrite('comfy/age/wb_dep_%s.jpg'%nom,pl,[1,93])
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},"2":{"class_type":"LoadImage","inputs":{"image":"wb_dep_%s.jpg"%nom}}}
    for i,k in enumerate(KS):
        g['c%d'%i]={"class_type":"ImageCrop","inputs":{"image":["2",0],"width":1024,"height":1024,"x":i%C*1024,"y":i//C*1024}}
        g['e%d'%i]={"class_type":"VAEEncode","inputs":{"pixels":['c%d'%i,0],"vae":["1",2]}}
    n=0
    for k,a in L:
        i=KS.index(k);p,q=fiche(k,a);b=k.replace('/','-')+'_'+a
        g['p'+b]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":p}};g['q'+b]={"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":q}}
        for j,(v,d) in enumerate(forces(k,a)):
            g['k'+b+v]={"class_type":"KSampler","inputs":{"model":["1",0],"positive":['p'+b,0],"negative":['q'+b,0],"latent_image":['e%d'%i,0],"seed":graine+sum(map(ord,b))*7+j*101,"steps":28,"cfg":5.5,"sampler_name":"euler_ancestral","scheduler":"normal","denoise":d}}
            g['d'+b+v]={"class_type":"VAEDecode","inputs":{"samples":['k'+b+v,0],"vae":["1",2]}}
            g['s'+b+v]={"class_type":"SaveImage","inputs":{"images":['d'+b+v,0],"filename_prefix":"wb_%s_%s"%(nom,b+v)}};n+=1
    json.dump(g,open('comfy/age/%s.json'%nom,'w'));return n
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='test':
    T=['humain_fj1','elfe_fj0','orque_j0','humain_v1','nain3','humain_s5','elfe_fs1','gobelin_fs3']
    L=[(k,a) for k in T for a in 'jmv' if a!=natif(k)];print([(k,natif(k)) for k in T])
    print(travail(L,'ag2t',lambda k,a:[('a',.6),('b',.7)]));print(fiche('humain_v1','j'));print(fiche('humain_fj1','m'))
