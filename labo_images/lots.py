import json,os
def fusion(graphes):
    out={};base=None
    for gi,g in enumerate(graphes):
        if base is None:
            base={k:g[k] for k in ('1','2','3','4','5','7','8')};out.update(base)
        p='%d'%(100+gi*10)
        out[p+'6']={"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":g['6']['inputs']['text']}}
        neg=g['7']['inputs']['text']
        nn='7'
        if neg!=base['7']['inputs']['text']:
            out[p+'7']={"class_type":"CLIPTextEncode","inputs":{"clip":["2",0],"text":neg}};nn=p+'7'
        k=dict(g['9']['inputs']);k['positive']=[p+'6',0];k['negative']=[nn,0];k['model']=["5",0];k['latent_image']=["8",0]
        out[p+'9']={"class_type":"KSampler","inputs":k}
        out[p+'10']={"class_type":"VAEDecode","inputs":{"samples":[p+'9',0],"vae":["3",0]}}
        out[p+'11']={"class_type":"SaveImage","inputs":{"images":[p+'10',0],"filename_prefix":g['11']['inputs']['filename_prefix']}}
    return out
D='/mnt/user-data/outputs/'
fait={'pilier_ogre1','pilier_troll1','pilier_minotaure1'}
pil=[f[:-5] for f in sorted(os.listdir(D+'piliers')) if f[:-5] not in fait]
por=open('portraits_liste.txt').read().split()
lots=[('lot00_piliers_a',[D+'piliers/'+n+'.json' for n in pil[:10]]),('lot01_piliers_b',[D+'piliers/'+n+'.json' for n in pil[10:]])]
for i in range(0,len(por),11):lots.append(('lot%02d_portraits'%(2+i//11),[D+'portraits/'+n+'.json' for n in por[i:i+11]]))
for nom,fs in lots:
    json.dump(fusion([json.load(open(f)) for f in fs]),open(D+'lots/'+nom+'.json','w'),ensure_ascii=False)
print(len(lots),[ (n,len(f)) for n,f in lots][:3])
W='D:\\\\Comfy-Desktop\\\\ComfyUI-Installs\\\\ComfyUI\\\\ComfyUI\\\\user\\\\default\\\\workflows\\\\woodbowl_lots\\\\'
print(json.dumps([{'devicePath':W.replace('\\\\\\\\','\\\\')+n+'.json','stagedPath':D+'lots/'+n+'.json'} for n,f in lots]))
