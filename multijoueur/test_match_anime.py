"""28/12 : le match en nuage de bagarre et sa musique. python3 multijoueur/test_match_anime.py"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page
from playwright.async_api import async_playwright
KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
DEB = "(g)=>{localStorage.setItem('wb-direct','1');localStorage.setItem('wb-vite','0');R=graine(g);S=nouvellePartie('Les Costauds','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;jouerJournee(S);ecran='jeu';vue='gazette';window.__part=[];if(!Son.__p){Son.__p=Son.partition;Son.partition=(...a)=>{__part.push(a);Son.__p(...a)}};lancerDirect(S.gazettes[S.gazettes.length-1],null,0);rendre()}"
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, e = await ouvrir_page(b, port)
        for g in (12, 9, 31):
            await pg.evaluate(DEB, g)
            v(await pg.evaluate("__part.length===1&&__part[0][2]===true"), 'la musique du match est demandée, avec son entrée')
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
            await pg.evaluate("while(!direct.fini){dirPas();clearTimeout(direct.tic)}")
            v(await pg.evaluate("direct.fini&&direct.sc.join()===direct.fin.join()"), 'à la fin : le résultat'); await pg.evaluate("while(direct)finirDirect()")
        # toucher l'écran : la suite tout de suite, sans repasser par la mêlée
        await pg.evaluate(DEB, 12); await pg.locator('.dir-terrain').click(); await pg.wait_for_timeout(120); v(await pg.evaluate("direct.i===1&&!direct.mel"), 'toucher : la suite tout de suite')
        await pg.evaluate("while(direct)finirDirect()")
        # le plan : la musique dure exactement le temps du match, les faits tombent sur ses temps, les buts sur une cymbale
        for vite in ('0', '1'):
            r = await pg.evaluate("""v=>{const B=[];let nb=0,ecart=[];const me=Son.MESURE*1000,bt=me/4;localStorage.setItem('wb-direct','1');localStorage.setItem('wb-vite',v);
              for(let g=1;g<9;g++){R=graine(g);S=nouvellePartie('X','nain');courant(S);delete S.intro;S.guide=null;for(let j=0;j<6;j++){try{jouerJournee(S)}catch(e){break}__part.length=0;if(!lancerDirect(S.gazettes[S.gazettes.length-1],null,0))continue;clearTimeout(direct.tic);nb++;
                const verif=(nom,deb)=>{const d=direct,[t0,N,db,buts]=__part[__part.length-1],Q=d.Q,m={I:2,X:2,F2:2},som=Son.blocsMatch(N,db).reduce((s,b)=>s+(m[b]||4),0),D=(x)=>Math.abs((x-d.G)/bt-Math.round((x-d.G)/bt))<1e-3;
                  if(som!==N||N%2)B.push(nom+' mesures '+som+'/'+N);if(Math.abs(t0+N*me-Q[Q.length-1])>1)B.push(nom+' fin');if(!Q.every((q,i)=>!i||q-Q[i-1]>=bt*.9))B.push(nom+' trop serrés '+Q.map((q,i)=>i?Math.round(q-Q[i-1]):0));if(!Q.every(D))B.push(nom+' hors temps');
                  const att=(d.L.length-d.i)*2+1+(d.apres_||0);if(Q.length!==att)B.push(nom+' pas '+Q.length+'/'+att);if(buts.length!==d.L.slice(d.i).filter(x=>x.but).length)B.push(nom+' buts')};
                verif('début',1);{const d=direct,imp=d.tout.filter(x=>dirMoment(d,x));if(imp.some(x=>!d.L.includes(x)))B.push('un fait important a disparu');if(d.L.some((x,i)=>i&&d.tout.indexOf(x)<d.tout.indexOf(d.L[i-1])))B.push('ordre');if(d.tout.length<10&&d.L.length<d.tout.length)B.push('coupé pour rien '+d.tout.length);
                  const vus=[];for(let i=0;i<d.L.length;i++)vus.push((d.Q[2*i+2]-d.Q[2*i+1])/1000);ecart.push([Math.round((d.finA-d.G)/100)/10,d.tout.length,d.L.length,Math.round(Math.min(...vus)*10)/10])}
                while(!direct.fini&&(direct.i<direct.L.length)){dirVoirSuite();clearTimeout(direct.tic);verif('toucher '+direct.i)}
                while(direct)finirDirect()}}const S_=ecart.map(e=>e[0]);return{B:B.slice(0,6),n:B.length,nb,min:Math.min(...S_),max:Math.max(...S_),trente:S_.filter(x=>x<=30.1).length,coupes:ecart.filter(e=>e[2]<e[1]).map(e=>e[1]+'>'+e[2]),lire:Math.min(...ecart.map(e=>e[3]))}}""", vite)
            print('   vitesse', vite, r)
            v(r['n'] == 0 and r['nb'] >= 40, 'vitesse %s : %s' % (vite, r))
            if vite == '0': v(r['min'] == 30 and r['max'] == 40 and r['trente'] >= r['nb'] * .5, 'un match dure 30 s, 40 au plus'); v(r['lire'] >= 1.6, 'chaque fait reste au moins 1,6 s (et son texte jusqu\'au suivant)')
            else: v(r['max'] <= 20.1, 'vitesse rapide : 20 s au plus')
        # en vrai : le coup final au sifflet
        await pg.mouse.click(5, 5); await pg.evaluate("localStorage.setItem('wb-vite','1')"); await pg.evaluate("async()=>{Son.toucher();for(let i=0;i<50&&!Son.actif();i++)await new Promise(r=>setTimeout(r,50))}")
        await pg.evaluate(DEB.replace("'wb-vite','0'", "'wb-vite','1'"), 9); await pg.wait_for_timeout(2500); e0 = await pg.evaluate("Son.enPartition()"); v(bool(e0) and e0[-1][0] in 'EC' and any(x[0] == 'I' for x in e0), 'la musique est posée %s' % (e0 and [x[0] for x in e0]))
        await pg.locator('.dir-terrain').click(); await pg.wait_for_timeout(300); e1 = await pg.evaluate("Son.enPartition()"); v(bool(e1) and not any(x[0] == 'I' for x in e1) and any(x[0] == 'E' for x in e1), 'après un toucher, la musique est refaite %s' % (e1 and [x[0] for x in e1]))
        r = await pg.evaluate("async()=>{const d=direct,f=d.finA;while(!d.fini)await new Promise(r=>setTimeout(r,10));return performance.now()-f}"); v(-30 < r < 250, 'le sifflet final tombe sur le coup final (%d ms)' % r); await pg.evaluate("while(direct)finirDirect()")
        # animations réduites
        await pg.emulate_media(reduced_motion='reduce'); await pg.evaluate(DEB, 12); await pg.evaluate("clearTimeout(direct.tic);dirPas();clearTimeout(direct.tic)"); await pg.wait_for_timeout(300)
        v(await pg.evaluate("direct.i===1&&!direct.mel"), 'animations réduites : pas de mêlée'); await pg.evaluate("while(direct)finirDirect()")
        # le fichier se décode, à la bonne longueur
        for f, d in (('match1', 96),):
            r = await pg.evaluate("async f=>{const c=new OfflineAudioContext(2,44100,44100),b=await c.decodeAudioData(await(await fetch('mus/'+f+'.mp3')).arrayBuffer());return b.duration}", f); v(r >= d + 1.9, '%s : %.1f s' % (f, r))
        v(not e, 'aucune erreur %s' % e[:2])
    print('Tout est bon : %d vérifications.' % N[0] if not KO else '%d en échec' % len(KO)); sys.exit(1 if KO else 0)
asyncio.run(m())
