# planches 480 px (8 par ligne) fabriquées par ComfyUI : une seule image à rapatrier par lot ; places dans comfy/age/places.json
import json,os
exec(open('comfy/age_fusion.py').read().split("for n,L in G.items()")[0])
P={}
def grille(g,srcs,nom,pre):
    n=len(srcs);g[pre+'0']={"class_type":"EmptyImage","inputs":{"width":3840,"height":(n+7)//8*480,"batch_size":1,"color":0}}
    for i,(s,k) in enumerate(srcs):
        g[pre+'r%d'%i]={"class_type":"ImageScale","inputs":{"image":s,"upscale_method":"area","width":480,"height":480,"crop":"disabled"}}
        g[pre+'%d'%(i+1)]={"class_type":"ImageCompositeMasked","inputs":{"destination":[pre+'%d'%i,0],"source":[pre+'r%d'%i,0],"x":i%8*480,"y":i//8*480,"resize_source":False}}
    g[pre+'s']={"class_type":"SaveImage","inputs":{"images":[pre+'%d'%n,0],"filename_prefix":"wb_gr_"+nom}};P[nom]=[k for _,k in srcs]
def lot(J):return [(i,d['inputs']['images'],d['inputs']['filename_prefix']) for i,d in J.items() if d['class_type']=='SaveImage']
g={}
for l in ['agh00','agh01','agh02','agh03']:
    J=json.load(open('comfy/age/%s.json'%l));S=[]
    for i,_,f in lot(J):g[l+i]={"class_type":"LoadImage","inputs":{"image":f+"_00001_.png [output]"}};S.append(([l+i,0],f))
    grille(g,S,l,l+'G')
json.dump(g,open('comfy/age/grH.json','w'))
for n in 'BCDEFG':
    J=json.load(open('comfy/age/ag%s.json'%n))
    for l in G['ag'+n]:grille(J,[(im,f) for i,im,f in lot(J) if f.startswith('wb_'+l+'_')],l,l+'G')
    json.dump(J,open('comfy/age/ag%s2.json'%n,'w'))
json.dump(P,open('comfy/age/places.json','w'));print({k:len(v) for k,v in P.items()})
# lot A interrompu : ce qui existe est relu, le reste est dessiné
F={'wb_%s_%s'%(l.split()[0],k) for l in open('/tmp/faits.txt') for k in l.split()[1:]}
J=json.load(open('comfy/age/agA.json'));L0=lot(J);R=set()
for i,im,f in L0:
    if f in F:J['x'+i]={"class_type":"LoadImage","inputs":{"image":f+"_00001_.png [output]"}};del J[i];del J[im[0]]
for l in G['agA']:grille(J,[((['x'+i,0] if f in F else im),f) for i,im,f in L0 if f.startswith('wb_'+l+'_')],l,l+'G')
vus=set();pile=[i for i,d in J.items() if d['class_type']=='SaveImage']
while pile:
    i=pile.pop()
    if i in vus:continue
    vus.add(i);pile+=[v[0] for v in J[i]['inputs'].values() if isinstance(v,list)]
J={i:J[i] for i in vus};json.dump(J,open('comfy/age/agA2.json','w'));json.dump(P,open('comfy/age/places.json','w'))
print('A2',sum(d['class_type']=='KSampler' for d in J.values()),len(F))
# lot A terminé sans planche : planches relues depuis le disque
J=json.load(open('comfy/age/agA.json'));g={}
for l in G['agA']:
    S=[]
    for i,_,f in lot(J):
        if f.startswith('wb_'+l+'_'):g[i]={"class_type":"LoadImage","inputs":{"image":f+"_00001_.png [output]"}};S.append(([i,0],f))
    grille(g,S,l,l+'G')
json.dump(g,open('comfy/age/grA.json','w'));json.dump(P,open('comfy/age/places.json','w'))
