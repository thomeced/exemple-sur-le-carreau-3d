/* Test de la story 17.1 : temps par joueur au choix, éléments déjà vus, mots à trous adoucis.
   Lancer depuis la racine du dépôt :   node tests/temps-vus.js

   Vérifie :
   - la régie propose 40, 45 et 50 s (40 par défaut), retient le choix, et l'écran lance le duel avec ce temps ;
     sans temps (ancienne régie), 40 s ; un temps inconnu est refusé ;
   - les répliques de l'animateur suivent le temps, sans toucher aux autres « quarante » ;
   - une catégorie rejouée ne montre d'abord que des éléments jamais vus, aussi après un rechargement ;
     quand tout est vu, les plus anciens reviennent d'abord ;
   - dans un même duel, aucun élément ne revient tant que la catégorie n'est pas épuisée, même quand un niveau l'est ;
     ensuite, l'élément affiché ne revient pas aussitôt ; une photo est toujours préchargée avant d'être tirée (story 17.12) ;
   - changer d'adversaire avant le départ ne compte pas l'élément comme vu ;
   - mot à trous : 1re lettre de chaque mot visible, moitié des lettres cachées au plus (niveau 5). */
const {lancer,ouvrirEcranEtRegie,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

lancer('temps-vus',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env);
  etape('temps choisi sur la régie');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  attendu(await regie.getAttribute('[data-tp="40"]','aria-pressed')==='true','40 s devrait être le temps par défaut');
  await regie.click('[data-tp="45"]');
  attendu(await regie.evaluate(()=>localStorage.getItem('slc-temps'))==='45','Temps non retenu');
  await regie.selectOption('#gmode','duel');
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#game:not([hidden])');
  attendu((await jeu.evaluate(()=>S.t.join()))==='45000,45000','Chronos : '+await jeu.evaluate(()=>S.t.join()));
  await regie.waitForFunction(()=>GS&&GS.temps===45&&GS.phase==='play');
  attendu(await regie.evaluate(()=>animTemps())===45,'Répliques : temps de la partie non suivi');

  etape('configuration : ancienne régie, temps inconnu');
  const cfg=await jeu.evaluate(()=>{
    const vrai=avecIntro,c={mode:'duel',names:['A','B'],cat:'capitales'},r={};
    avecIntro=f=>f();
    r.ancien=applyCfg(c);r.t=S.t[0];r.faux=applyCfg({...c,temps:9999});
    r.err=applyCfg({mode:'duel',names:[],cat:'inconnue',temps:50});r.apres=TEMPS;
    avecIntro=vrai;return r});
  attendu(cfg.ancien===''&&cfg.t===40000,'Sans temps : '+JSON.stringify(cfg));
  attendu(cfg.faux!=='','Temps inconnu accepté');
  attendu(cfg.err!==''&&cfg.apres===40,'Une configuration refusée ne doit pas changer le temps');

  etape('répliques');
  const rep=await jeu.evaluate(()=>[tempsTxt('Quarante-cinq secondes au lieu de quarante !',50),tempsTxt('Forty-five seconds instead of forty!',45),
    tempsTxt('40 secondes, quarante pages',45),tempsTxt('quarante secondes',40),tempsTxt('Quarante secondes chacun',45)]);
  attendu(rep.join('|')==='Cinquante-cinq secondes au lieu de cinquante !|Fifty seconds instead of forty-five!|45 secondes, quarante pages|quarante secondes|Quarante-cinq secondes chacun',rep.join('|'));

  etape('éléments déjà vus');
  // Joue n éléments d'une catégorie dans un vrai startDuel, et renvoie ce qui est passé à l'écran.
  const jouer=(k,n)=>jeu.evaluate(([k,n])=>{
    const d=DATA[k];startDuel({names:['A','B'],src:d.items,cat:d.label,type:d.type,T:40000,oral:true});
    S.started=true;showCard();const l=[S.cur[0]];
    while(l.length<n){S.joues++;card();l.push(S.cur[0])}
    S.over=true;return l},[k,n]);
  for(const k of ['pho_animaux','fromages']){
    const a=await jouer(k,14),b=await jouer(k,14);
    attendu(new Set([...a,...b]).size===28,k+' : '+(28-new Set([...a,...b]).size)+' élément(s) revenus au 2e duel');
  }
  etape('pas de répétition dans un même duel');
  for(const k of ['pho_drapeaux','pho_transports','capitales']){
    const n=await jeu.evaluate(k=>DATA[k].items.length,k),l=await jouer(k,n+1);
    attendu(new Set(l.slice(0,n)).size===n,k+' : '+(n-new Set(l.slice(0,n)).size)+' répétition(s) avant la fin de la catégorie');
    attendu(l[n]!==l[n-1],k+' : le même élément deux fois de suite');
  }
  const pre=await jeu.evaluate(()=>{const d=DATA.pho_sports,ko=[];startDuel({names:['A','B'],src:d.items,cat:d.label,type:d.type,T:40000,oral:true});
    S.started=true;for(let i=1;i<d.items.length;i++){const vu=new Set(PRE.vu);S.joues++;card();if(!vu.has(S.cur[3].img))ko.push(i+1)}S.over=true;return ko});
  attendu(!pre.length,'Photos tirées sans préchargement : '+pre.join(', '));

  etape('mémoire après rechargement');
  const a=await jouer('films',14);
  await jeu.reload();await jeu.waitForFunction(()=>typeof DATA!=='undefined'&&DATA.films);
  const b=await jouer('films',14);
  attendu(!b.some(x=>a.includes(x)),'Mémoire perdue au rechargement');
  const ordre=await jeu.evaluate(()=>{
    const l=DATA.metiers.items.filter(x=>x[2]===1);VUS.n=9;VUS.c.metiers={};l.forEach((x,i)=>VUS.c.metiers[x[0]]=i<3?1:5);
    return vusTrier('metiers',l.slice()).slice(-3).every(x=>VUS.c.metiers[x[0]]===1)});
  attendu(ordre,'Tout vu : les plus anciens devraient revenir d’abord');
  const avant=await jeu.evaluate(()=>{const d=DATA.corps;startDuel({names:['A','B'],src:d.items,cat:d.label,type:d.type,T:40000,oral:true});return VUS.c.corps});
  attendu(avant===undefined,'Élément compté comme vu avant le départ');

  etape('mots à trous');
  const tr=await jeu.evaluate(()=>{
    const ko=[];let n=0;
    for(const k of Object.keys(DATA))if(DATA[k].type==='trous')for(const it of DATA[k].items)for(let i=0;i<5;i++){
      const m=SLC_PERSO.masque(it[1],it[2]);n++;
      const mots=m.split(/[^\p{L}_]+/u).filter(Boolean);
      if(mots.some(x=>x[0]==='_')||mots.some(x=>x.length>2&&[...x].filter(c=>c==='_').length>Math.ceil(x.length/2))||!m.includes('_'))ko.push(it[1]+' → '+m);
    }
    return{n,ko:ko.slice(0,5)}});
  attendu(tr.n>1000&&!tr.ko.length,'Masquage : '+tr.ko.join(' ; '));
});
