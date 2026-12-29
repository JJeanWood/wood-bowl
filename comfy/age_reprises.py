exec(open('comfy/age2.py').read().split("if __name__=='__main__'")[0])
import re
R=[(l.split()[0],x[0]) for l in open('comfy/age/choix.txt') if l[0]!='#' for x in l.split()[1:] if x[1:]=='!']+[('pilier_crapaud2','j'),('pilier_crapaud2','v')]
SOL=os.environ.get('SEUL','').split();R=[x for x in R if not SOL or x[0] in SOL]
f0=fiche
def fiche(k,a):
    p,n=f0(k,a);p=p.replace("crow's feet","eye wrinkles").replace('vivid','bright saturated');n+="crow, bird, wings, animal, dog collar, buckle, extra person, "
    if k=='gobelin2':p=p.replace('huge long nose','(very long pointed green goblin nose, green skin on nose:1.4)');n+="football nose, brown nose, beak, "
    elif k in FI and '_f' not in k and a=='j':
        h=FI[k][0];p=p.replace("(young man, fresh young face:1.2), smooth skin, bright eager eyes","(masculine young man, 1boy:1.4), (thick eyebrows, strong square jaw:1.25), rugged, small eyes, thick neck").replace(h,re.sub('long |wavy |curly |ponytail|dreadlocks|braids?','',h).strip()+', (very short hair:1.3)')
        n+="long hair, bangs, big round eyes, cute, androgynous, feminine, braids, ponytail, "
        if 'gobelin' in k:p=p.replace('goblin, ','goblin, (big long pointed nose:1.35), ',1);n+="small nose, "
    if k=='elfe_fs4':p=p.replace('green collar','green jersey neckline')
    if k=='pilier_crapaud2':p=p.replace('tiny golden football helmet on head','(tiny golden american football helmet with face guard on top of head:1.3)');n+="mushroom, mushroom hat, toadstool, "
    if k=='pilier_troll2':p=p.replace('young troll,','young grey troll, (grey skin:1.4),');n+="green skin, "
    return p,n
L=sorted(R);print(len(L),L)
n0=os.environ.get('NOM','agr')
for i in range(0,len(L),12):print(travail(L[i:i+12],'%s%02d'%(n0,i//12),lambda k,a:[('c',.62),('d',.7)] if a!='j' or k in PI else [('c',.64),('d',.7)],graine=295500))
