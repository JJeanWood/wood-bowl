# 25/12 : les tests d'écran des mécaniques mises EN PAUSE (évolutions des plans, connaissance du plan par joueur) lèvent l'interrupteur
# en servant à la page un moteur.js dont la ligne des interrupteurs est changée (comme test_troisquarts le fait en Node).
# await lever(pg, racine)  AVANT pg.goto
import os, re
async def lever(pg, racine, evo=True, con=True):
    src = open(os.path.join(racine, 'moteur.js'), encoding='utf-8').read()
    def r(m): return 'const EVOLUTIONS_EN_PAUSE=%s,CONNAISSANCE_EN_PAUSE=%s;' % ('false' if evo else m.group(1), 'false' if con else m.group(2))
    src2 = re.sub(r'const EVOLUTIONS_EN_PAUSE=(\w+),CONNAISSANCE_EN_PAUSE=(\w+);', r, src)
    async def h(route): await route.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=src2)
    await pg.route('**/moteur.js*', h)

# 25/12 : l'ancien plateau (roue + main de disques) reste dans le code derrière PLATEAU_ORBITES=false : ses tests le rallument ainsi.  await ancien_plateau(pg, racine)  AVANT pg.goto
async def ancien_plateau(pg, racine):
    src = open(os.path.join(racine, 'jeu-plateau.js'), encoding='utf-8').read().replace('const PLATEAU_ORBITES=true;', 'const PLATEAU_ORBITES=false;')
    async def h(route): await route.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=src)
    await pg.route('**/jeu-plateau.js*', h)
