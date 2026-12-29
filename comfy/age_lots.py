# découpe tout le travail en lots de 12 personnages, dans l'ordre : joueurs des amis, puis le reste
exec(open('comfy/age2.py').read().split("if __name__=='__main__'")[0])
import json
E=json.load(open('/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json'))['etat']
def tetes(o,s):
    if isinstance(o,dict):
        if isinstance(o.get('tete'),str):s.append(o['tete'])
        for v in o.values():tetes(v,s)
    elif isinstance(o,list):
        for v in o:tetes(v,s)
A=[p['tete'] for T in E['teams'][:6] for p in T['joueurs']];B=[p['tete'] for T in E['teams'][6:] for p in T['joueurs']];C=[];tetes(E,C)
TOUS=list(FI)+list(PI);ORDRE=[k for k in dict.fromkeys(A+B+C+TOUS) if k in FI or k in PI]
