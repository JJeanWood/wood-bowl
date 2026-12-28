"""28/12 : le match en nuage de bagarre et sa musique. python3 multijoueur/test_match_anime.py"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page
from playwright.async_api import async_playwright
KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
DEB = "(g)=>{localStorage.setItem('wb-direct','1');localStorage.setItem('wb-vite','0');R=graine(g);S=nouvellePartie('Les Costauds','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;jouerJournee(S);ecran='jeu';vue='gazette';window.__amb=[];const a=Son.ambiance;Son.ambiance=n=>{__amb.push(n);a(n)};lancerDirect(S.gazettes[S.gazettes.length-1],null,0);rendre()}"
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, e = await ouvrir_page(b, port)
        for g in (12, 9, 31):
            await pg.evaluate(DEB, g)
            v(await pg.evaluate("__amb.includes('match')"), 'la musique du match est demandée')
            v(await pg.locator('.dir-j.dans').count() == await pg.evaluate("direct.feuille.reduce((s,L)=>s+Math.max(0,L.length-6),0)"), 'avant le coup d\'envoi, les titulaires sont en place')
            await pg.evaluate("clearTimeout(direct.tic);dirPas();clearTimeout(direct.tic)"); await pg.wait_for_timeout(700)
            v(await pg.evaluate("direct.mel&&direct.i===0&&[...document.querySelectorAll('.dir-j')].every(x=>x.classList.contains('dans'))&&!!document.querySelector('.dir-nuage.la')"), 'coup d\'envoi : tous dans le nuage')
            v(await pg.evaluate("(()=>{const c=document.querySelector('.dir-nuage'),q=c.getContext('2d').getImageData(360,360,1,1).data;return q[3]===255})()"), 'le nuage est dessiné')
            im = "document.querySelector('.dir-nuage').toDataURL()"; a = await pg.evaluate(im); await pg.wait_for_timeout(300); v(a != await pg.evaluate(im), 'le nuage bouge')
            n = await pg.evaluate("direct.L.length"); sc = [0, 0]
            for i in range(n):
                if i: await pg.evaluate("dirPas();clearTimeout(direct.tic)"); v(await pg.evaluate("direct.mel&&!document.querySelector('.dir-carte')&&document.querySelector('.dir-dit').innerText.length>10"), 'mêlée : plus de carte, le texte se lit toujours')
                await pg.evaluate("dirPas();clearTimeout(direct.tic)")
                r = await pg.evaluate("(()=>{const d=direct,x=d.L[d.i-1],M=dirMoment(d,x),dans=[...d.feuille[0],...d.feuille[1]].some(p=>p.nom===x.j||p.nom===x.v),c=document.querySelector('.dir-carte');return{i:d.i,M:!!M,c:!!c,dans,on:document.querySelectorAll('.dir-j.on,.dir-j.vise').length,so:d.L.slice(0,d.i).some(z=>(z.bl&&z.v===x.j)||(z.k&&z.k!=='jaune'&&z.j===x.j)),but:x.but,nous:x.nous,sc:[...d.sc],qui:M&&M.p&&c?c.innerText.includes(M.p.nom):true,duo:M&&M.q&&M.p&&M.q.nom!==M.p.nom?!!c.querySelector('.dir-duo'):true}})()")
                if r['but']: sc[0 if r['nous'] else 1] += 1
                v(r['i'] == i + 1 and r['M'] == r['c'] and r['qui'] and r['duo'] and r['sc'] == sc, 'fait %d : la carte, les concernés et le score %s' % (i + 1, r))
                if not r['M'] and r['dans'] and not r['so']: v(r['on'] >= 1, 'fait %d : celui dont on parle sort du nuage' % (i + 1))
            await pg.evaluate("dirPas();clearTimeout(direct.tic);dirPas()")
            v(await pg.evaluate("direct.fini&&direct.sc.join()===direct.fin.join()&&__amb[__amb.length-1]==='gazette'"), 'à la fin : le résultat, et la musique change'); await pg.evaluate("while(direct)finirDirect()")
        # toucher l'écran : la suite tout de suite, sans repasser par la mêlée
        await pg.evaluate(DEB, 12); await pg.locator('.dir-terrain').click(); await pg.wait_for_timeout(120); v(await pg.evaluate("direct.i===1&&!direct.mel"), 'toucher : la suite tout de suite')
        # durée : pas plus longue qu'avant (à deux secondes près)
        v(await pg.evaluate("direct.L.reduce((s,x)=>s+dirDuree(x)+dirPause(),0)<=direct.L.reduce((s,x)=>s+Math.max(1700,Math.min(4300,900+x.t.length*24))+(x.but?900:x.bl?700:x.k?300:0),0)+50"), 'le match ne dure pas plus longtemps')
        await pg.evaluate("while(direct)finirDirect()")
        # animations réduites
        await pg.emulate_media(reduced_motion='reduce'); await pg.evaluate(DEB, 12); await pg.evaluate("clearTimeout(direct.tic);dirPas();clearTimeout(direct.tic)"); await pg.wait_for_timeout(300)
        v(await pg.evaluate("direct.i===1&&!direct.mel"), 'animations réduites : pas de mêlée'); await pg.evaluate("while(direct)finirDirect()")
        # les deux musiques se chargent et se décodent, à la bonne longueur
        for f, d in (('match1', 70), ('match2', 75)):
            r = await pg.evaluate("async f=>{const c=new OfflineAudioContext(2,44100,44100),b=await c.decodeAudioData(await(await fetch('mus/'+f+'.mp3')).arrayBuffer());return b.duration}", f); v(r >= d + 1.9, '%s : %.1f s' % (f, r))
        v(not e, 'aucune erreur %s' % e[:2])
    print('Tout est bon : %d vérifications.' % N[0] if not KO else '%d en échec' % len(KO)); sys.exit(1 if KO else 0)
asyncio.run(m())
