/* Test de la finale (story 16.1) : deux manches gagnantes, choix sur la régie, ambiance « Rubis », score sur la TV.
   Lancer depuis la racine du dépôt :   node tests/finale.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Déroulé : écran du jeu (1440×900) et régie (390×844), finale active (finale: true). Deux grilles 2×2 configurées et
   jouées depuis la régie ; après deux duels, il reste deux joueurs :
   - partie 1 (1 – 1, puis manche décisive) : bascule à la fin de la vague (html.slc-finale, carton « Finale ») ; ordre
     choisi sur la régie, jamais affiché sur la TV ; manche 1 sur la catégorie choisie, le plus grand territoire
     commence ; manche 2 sur l'autre, l'autre commence ; score (sans pastilles sous les chronos, correctif du 18/12) ; à 1 – 1, liste de la régie = catégories
     jamais jouées (ni duels, ni finale) ; catégorie et premier joueur choisis sur la régie, pas sur la TV ; vainqueur,
     dernière vague, sacre (ambiance quittée) ;
   - partie 2 (2 – 0) : pas de troisième manche.
   Vérifie aussi : pas de « Changer d'adversaire » ni de case d'or en finale ; boutons de la régie ≥ 44 px. */
const {lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

async function avancerJusqua(jeu,page,cond,{pas=1000,max=120000,quoi='condition',arg}={}){
  for(let t=0;t<=max;t+=pas){
    if(await page.evaluate(cond,arg))return;
    await jeu.clock.runFor(pas);
    await pause(40);
  }
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}
const boutons=regie=>regie.evaluate(()=>[...document.querySelectorAll('#rgrid:not([hidden]) button')].map(b=>({f:b.dataset.f,t:b.textContent,h:b.getBoundingClientRect().height,d:b.disabled})));
const auPlateau=jeu=>avancerJusqua(jeu,jeu,()=>!document.getElementById('grid').hidden&&document.getElementById('game').hidden&&!G.hold&&!gAnimT,{pas:500,max:12000,quoi:'retour au plateau, vague finie'});

// Configure une grille 2×2 sur la régie et ouvre le plateau.
async function partie(jeu,regie){
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');
  await regie.selectOption('#gsize','2');
  await regie.click('#pdraw');
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  await allumerEtTirer(jeu,regie);
  await avancerJusqua(jeu,jeu,()=>!G.draw,{quoi:'fin du tirage'});
}
// Démarre le duel affiché (« Démarrer le duel » sur la régie) et attend qu'il soit lancé.
async function demarrer(jeu,regie){
  await jeu.waitForSelector('#game:not([hidden])');
  await regie.waitForSelector('#rgo:not([hidden])');
  await regie.click('#rgo');
  await avancerJusqua(jeu,jeu,()=>S&&S.started,{max:10000,quoi:'début du duel'});
  await regie.waitForSelector('#bok:not([disabled])');
}
/* Joue le duel en cours pour que `gagnant` (indice de joueur) l'emporte : s'il a la main, une bonne réponse la passe ;
   puis le chrono de l'autre tombe à 0. */
async function jouerPour(jeu,regie,gagnant){
  if(await jeu.evaluate(g=>S.pid[S.turn]===g,gagnant)){
    await regie.click('#bok');
    await jeu.waitForFunction(g=>S.pid[S.turn]!==g,gagnant);
  }
  await avancerJusqua(jeu,jeu,()=>!document.getElementById('end').hidden,{pas:2000,quoi:'fin du duel'});
  attendu(await jeu.evaluate(g=>S.winP===g,gagnant),'Mauvais vainqueur de duel');
}
// Duels ordinaires jusqu'à la finale (deux joueurs restants, vague finie).
async function jusquaFinale(jeu,regie){
  for(let n=0;n<3;n++){
    if(await jeu.evaluate(()=>!!G.fin))break;
    await regie.waitForFunction(()=>document.querySelector('#rgrid:not([hidden]) [data-f^="sel"]'));
    const f=(await boutons(regie)).find(b=>b.f.startsWith('sel')).f;
    await regie.click('#rgrid [data-f="'+f+'"]');
    await regie.waitForSelector('#rgrid [data-f="duel"]');
    await regie.click('#rgrid [data-f="duel"]');
    await demarrer(jeu,regie);
    await jouerPour(jeu,regie,await jeu.evaluate(()=>S.pid[0]));
    await auPlateau(jeu);
  }
  attendu(await jeu.evaluate(()=>G.fin&&G.fin.ph==='ordre'&&G.players.filter(p=>p.alive).length===2),'Pas de finale à deux joueurs restants : '+await jeu.evaluate(()=>JSON.stringify(G.fin)));
}

lancer('finale',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env);
  await regie.setViewportSize({width:390,height:844});

  etape('partie 1 : jusqu’à la finale');
  await partie(jeu,regie);
  await jusquaFinale(jeu,regie);

  etape('bascule : ambiance Rubis et carton « Finale », sans les catégories');
  const F0=await jeu.evaluate(()=>({a:G.fin.a,b:G.fin.b,cats:G.fin.cats,la:DATA[G.fin.cats[0]].label,lb:DATA[G.fin.cats[1]].label,
    na:G.cells.filter(c=>c.owner===G.fin.a).length,nb:G.cells.filter(c=>c.owner===G.fin.b).length,ch:G.ch,jouees:[...G.jouees],
    or:G.players.some(p=>p.gold)}));
  attendu(F0.na>=F0.nb,'Le finaliste qui choisit n’a pas le plus grand territoire');
  attendu(F0.na>F0.nb||F0.a===F0.ch,'À égalité, le vainqueur du dernier duel doit choisir');
  attendu(!F0.or,'Case d’or encore détenue en finale');
  attendu(F0.jouees.length===2,'Les deux catégories jouées ne sont pas notées : '+F0.jouees.join(', '));
  attendu(await jeu.evaluate(()=>document.documentElement.classList.contains('slc-finale')),'Ambiance de la finale absente');
  const tv=async()=>(await jeu.textContent('#gfin')).replace(/\s+/g,' ').trim();
  let t=await tv();
  attendu(await jeu.isVisible('#gfin')&&/Finale/.test(t)&&/Deux manches gagnantes/.test(t),'Carton de la finale absent : « '+t+' »');
  attendu(!t.includes(F0.la)&&!t.includes(F0.lb),'Les catégories de la finale s’affichent sur la TV avant le choix : « '+t+' »');
  attendu(await jeu.evaluate(()=>getComputedStyle(document.querySelector('#gboard .gneon')).stroke.replace(/\s/g,''))==='rgb(255,45,74)','Liseré du plateau pas en rouge');

  etape('ordre choisi sur la régie : catégorie de b d’abord');
  let c=await boutons(regie);
  attendu(c.some(b=>b.f==='ford0')&&c.some(b=>b.f==='ford1'),'Choix de l’ordre absent de la régie : '+JSON.stringify(c));
  attendu(c.every(b=>b.h>=44),'Bouton de la régie trop petit : '+JSON.stringify(c));
  attendu(!c.some(b=>/^or/.test(b.f||'')),'Case d’or proposée en finale');
  await regie.click('#rgrid [data-f="ford1"]');
  await jeu.waitForFunction(()=>G.fin.ph==='pret');
  t=await tv();
  attendu(/Manche 1/.test(t)&&t.includes(F0.lb)&&/0 – 0/.test(t),'Carton de la manche 1 inattendu : « '+t+' »');
  await regie.waitForSelector('#rgrid [data-f="fman"]');

  etape('manche 1 : b’s catégorie, a commence, a gagne');
  await regie.click('#rgrid [data-f="fman"]');
  await demarrer(jeu,regie);
  let d=await jeu.evaluate(()=>({p0:S.pid[0],turn:S.turn,cat:document.getElementById('dcat').dataset.long,vu:document.getElementById('dcat').textContent,dp:document.querySelectorAll('#game .dpips').length,wb:document.getElementById('wback').hidden,t:S.t,T:G.T}));
  attendu(d.p0===F0.a&&d.turn===0,'Le plus grand territoire ne commence pas la manche 1');
  attendu(/^Manche 1 · /.test(d.cat)&&d.cat.includes(F0.lb)&&(d.vu===d.cat||d.vu===F0.lb),'Onglet de la manche 1 : « '+d.cat+' »');
  attendu(d.dp===0,'Pastilles sous les chronos (de la manche 1), retirées par le correctif du 18/12');
  attendu(d.wb&&await regie.isHidden('#rback'),'« Changer d’adversaire » proposé en finale');
  attendu(d.t[1]===d.T&&d.t[0]<=d.T,'Chrono au-delà du réglage (pas de +5 s en finale) : '+d.t.join(', '));
  await jouerPour(jeu,regie,F0.a);
  attendu(/remporte la manche/.test(await jeu.textContent('#win')),'Fin de manche : « '+await jeu.textContent('#win')+' »');
  await auPlateau(jeu);

  etape('manche 2 : catégorie de a, b commence, b gagne');
  t=await tv();
  attendu(/Manche 2/.test(t)&&t.includes(F0.la)&&/1 – 0/.test(t),'Carton de la manche 2 : « '+t+' »');
  await regie.waitForSelector('#rgrid [data-f="fman"]');
  await regie.click('#rgrid [data-f="fman"]');
  await demarrer(jeu,regie);
  d=await jeu.evaluate(()=>({p0:S.pid[0],turn:S.turn,dp:document.querySelectorAll('#game .dpips').length}));
  attendu(d.p0===F0.b&&d.turn===0,'L’autre finaliste ne commence pas la manche 2');
  attendu(d.dp===0,'Pastilles sous les chronos (de la manche 2), retirées par le correctif du 18/12');
  await jouerPour(jeu,regie,F0.b);
  attendu(/remporte la manche/.test(await jeu.textContent('#win')),'Fin de manche 2 inattendue');
  await auPlateau(jeu);

  etape('1 – 1 : manche décisive, catégories jamais jouées');
  t=await tv();
  attendu(/Manche décisive/.test(t)&&/1 – 1/.test(t)&&await jeu.isHidden('#gfmid'),'Carton de la manche décisive : « '+t+' »');
  await regie.waitForSelector('#rgrid select');
  const opts=await regie.evaluate(()=>[...document.querySelectorAll('#rgrid select option')].map(o=>o.value).filter(Boolean));
  const attendus=await jeu.evaluate(()=>catalogue().filter(k=>!G.jouees.has(k)&&!G.fin.cats.includes(k)&&DATA[k].items.length>=FIN_MIN).sort());
  attendu(opts.slice().sort().join('|')===attendus.join('|'),'Catégories proposées ≠ catégories jamais jouées ('+opts.length+' / '+attendus.length+')');
  attendu(!opts.some(k=>F0.cats.includes(k)||F0.jouees.includes(k)),'Une catégorie déjà jouée est proposée');
  attendu(await regie.evaluate(()=>document.querySelector('#rgrid [data-f="fman"]').disabled),'Lancement possible sans catégorie ni premier joueur');
  const k=opts[0];
  await regie.selectOption('#rgrid select',k);
  await regie.click('#rgrid [data-f="ffirst1"]');
  await regie.waitForFunction(()=>!document.querySelector('#rgrid [data-f="fman"]').disabled);
  t=await tv();
  const lk=await jeu.evaluate(k=>DATA[k].label,k);
  attendu(!t.includes(lk),'La catégorie choisie s’affiche sur la TV avant le lancement');
  await regie.click('#rgrid [data-f="fman"]');
  await demarrer(jeu,regie);
  d=await jeu.evaluate(()=>({p0:S.pid[0],cat:document.getElementById('dcat').dataset.long,vu:document.getElementById('dcat').textContent,dp:document.querySelectorAll('#game .dpips').length}));
  attendu(d.p0===F0.b,'Le premier joueur choisi sur la régie ne commence pas');
  attendu(/^Manche décisive · /.test(d.cat)&&d.cat.includes(lk)&&(d.vu===d.cat||lk.includes(d.vu)||d.vu.includes(lk)),'Onglet de la manche décisive : « '+d.cat+' »');
  attendu(d.dp===0,'Pastilles sous les chronos (de la manche décisive), retirées par le correctif du 18/12');

  etape('a gagne la finale : dernière vague, sacre');
  await jouerPour(jeu,regie,F0.a);
  attendu(/remporte la finale/.test(await jeu.textContent('#win')),'Fin de finale : « '+await jeu.textContent('#win')+' »');
  await avancerJusqua(jeu,jeu,()=>G.over&&G.sacreFait&&!gAnimT,{pas:500,max:15000,quoi:'dernière vague et sacre'});
  attendu(await jeu.evaluate(()=>!document.documentElement.classList.contains('slc-finale')&&document.getElementById('gfin').hidden),'Ambiance de la finale encore là au sacre');
  attendu((await jeu.textContent('#gstat')).trim()==='1 joueur en lice','Fin de partie inattendue');
  attendu(await jeu.evaluate(k=>G.jouees.has(k)&&G.fin.cats.every(c=>G.jouees.has(c))&&G.cells.every(c=>c.owner===G.ch),k),'Catégories de la finale non notées ou territoire incomplet');
  await regie.waitForSelector('#rnew:not([hidden])');

  etape('partie 2 : 2 – 0, pas de troisième manche');
  await regie.click('#rnew');
  await jeu.clock.runFor(2000);await pause(100);
  await partie(jeu,regie);
  await jusquaFinale(jeu,regie);
  const a2=await jeu.evaluate(()=>G.fin.a);
  await regie.click('#rgrid [data-f="ford0"]');
  for(let m=0;m<2;m++){
    await regie.waitForSelector('#rgrid [data-f="fman"]');
    await regie.click('#rgrid [data-f="fman"]');
    await demarrer(jeu,regie);
    await jouerPour(jeu,regie,a2);
    if(m===1)attendu(/remporte la finale/.test(await jeu.textContent('#win')),'2 – 0 : la finale n’est pas gagnée');
    if(m===0)await auPlateau(jeu);
  }
  await avancerJusqua(jeu,jeu,()=>G.over&&G.sacreFait,{pas:500,max:15000,quoi:'sacre après 2 – 0'});
  attendu(await jeu.evaluate(()=>G.fin.m===2&&G.fin.sc.join()==='2,0'),'Score de la finale 2 – 0 attendu : '+await jeu.evaluate(()=>JSON.stringify(G.fin)));
  console.log('Finale jouée en 1 – 1 puis manche décisive, et en 2 – 0');
},{finale:true,delai:240000});
