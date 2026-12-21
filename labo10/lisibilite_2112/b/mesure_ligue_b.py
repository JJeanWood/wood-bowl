# Mesure des écrans de ligue (draft 1er et 2e tour, match) en 390 × 844 : rejoue le test des écrans d'une copie du jeu en mesurant chaque capture.
# python3 labo10/lisibilite_2112/b/mesure_ligue_b.py <racine du jeu> <dossier de sortie>
import sys, os, re, subprocess, json
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(sys.argv[1]); OUT = os.path.abspath(sys.argv[2]); os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(RAC, 'multijoueur/test_ecrans.py'), encoding='utf-8').read()
src = src.replace("RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))", "RACINE = %r\nMES=open(%r).read();MESURES={}" % (RAC, os.path.join(ICI, 'mesure.js')))
src = src.replace("pg = await b.new_page(viewport={'width': int(os.environ.get('LARGEUR', 420)), 'height': 900})", "pg = await b.new_page(viewport={'width': 390, 'height': 844})")
hook = """        _shot = pg.screenshot
        async def shot(**kw):
            r = await _shot(**kw)
            try:
                nom = os.path.basename(kw.get('path','x')).replace('.png','')
                MESURES[nom] = await pg.evaluate(MES, 'body')
                await _shot(path=%r + '/' + nom + '_entier.png', full_page=True)
                json.dump(MESURES, open(%r + '/mesures_ligue.json', 'w'), ensure_ascii=False, indent=1)
            except Exception as e: print('mes', e)
            return r
        pg.screenshot = shot
""" % (OUT, OUT)
src = src.replace("        pg.on('pageerror'", hook + "        pg.on('pageerror'", 1)
f = '/tmp/_mes_ligue_%d.py' % os.getpid(); open(f, 'w').write(src)
subprocess.run([sys.executable, f, OUT])
