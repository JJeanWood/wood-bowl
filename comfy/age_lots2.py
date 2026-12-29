exec(open('comfy/age_lots.py').read())
LG=set(A+B+C);am=set(A)
F=[k for k in ORDRE if k in FI and '_f' in k and natif(k)!='v']
V=[k for k in ORDRE if k in FI and natif(k)=='v']
P=[k for k in ORDRE if k in PI]
def fw(k,a):return [('a',.64),('b',.72)] if k in LG else [('a',.67)]
def fv(k,a):return ([('a',.74),('b',.8)] if a=='j' else [('a',.68),('b',.75)]) if k in LG else [('a',.78 if a=='j' else .7)]
def fp(k,a):return [('a',.6),('b',.7)] if k in am else [('a',.66)]
tot=0
for nom,L,f in(('agw',F,fw),('agv',V,fv),('agp',P,fp)):
    for i in range(0,len(L),12):
        S=[(k,a) for k in L[i:i+12] for a in 'jmv' if a!=natif(k)]
        n=travail(S,'%s%02d'%(nom,i//12),f);tot+=n;print(nom,i//12,n,sum(k in am for k in L[i:i+12]),sum(k in LG for k in L[i:i+12]))
print(tot)
