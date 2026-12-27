/* 25/12 : les tests des mécaniques mises EN PAUSE (évolutions des plans, connaissance du plan par joueur) lèvent l'interrupteur dans le texte du moteur,
   comme test_troisquarts le fait pour le trois-quarts. lever(src) ou lever(src,{evo:true,con:false}) ; sans la ligue attendue, le texte revient tel quel. */
module.exports=function lever(src,o){o=o||{evo:true,con:true};
  return src.replace(/const EVOLUTIONS_EN_PAUSE=(\w+),CONNAISSANCE_EN_PAUSE=(\w+);/,(m,a,b)=>'const EVOLUTIONS_EN_PAUSE='+(o.evo?'false':a)+',CONNAISSANCE_EN_PAUSE='+(o.con?'false':b)+';')};
