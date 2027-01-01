// « chances » : rejoue UN match à venir des dizaines de fois et compte les victoires et les défaites (chancesMatch, moteur.js).
// Appelée seulement par le serveur de ligue, juste avant une journée (un appel par match). Elle ne lit ni n'écrit rien dans la base.
import { cleServeur, json } from '../_shared/base.ts';
import { Jeu } from '../_shared/jeu.js';

Deno.serve(async (req: Request) => {
  const cle = cleServeur();
  if (!cle || req.headers.get('x-wb-cle') !== cle) return json({ erreur: 'Réservé au serveur.' }, 403);
  try {
    return json(Jeu.chancesMatch(await req.json()) || { n: 0 });
  } catch (e) {
    console.error('chances', e);
    return json({ n: 0 });
  }
});
