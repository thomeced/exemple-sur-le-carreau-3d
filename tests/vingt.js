/* Test de la grille à 20 joueurs (5 colonnes × 4 rangs). Écran en 1920×1080, régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/vingt.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - configuration sur la régie : bouton « 5×4 » après « 4×4 », 20 joueurs et 20 catégories tirées en passant
     de 4×4 à 5×4 ; en Pro (18 catégories), taille grisée ;
   - plateau : 20 cases, 4 rangs allumés de l'avant vers le fond, perspective (fond plus étroit), large et
     sans défiler en 1920×1080 ; voisinage : la dernière case d'un rang ne touche pas la première du
     rang suivant ;
   - régie : mini-plateau de 20 cases sur 5 colonnes, en format 5:4 ;
   - partie entière jouée depuis la régie (19 duels) jusqu'au sacre, adversaires toujours voisins sur la grille 5×4 ;
   - configuration « 5x4 » refusée avec 16 catégories (message clair), ancienne régie (taille en nombre) acceptée.
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {ouvrirReglages,lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

async function avancerJusqua(jeu,cond,{pas=1000,max=120000,quoi='condition'}={}){
  for(let t=0;t<=max;t+=pas){
    if(await jeu.evaluate(cond))return;
    await jeu.clock.runFor(pas);
    await pause(40);
  }
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}

lancer('vingt',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');

  etape('configuration 5×4');
  const tailles=await regie.evaluate(()=>[...document.querySelectorAll('#setup .segw[aria-label="Taille de la grille"] button')].map(b=>b.textContent));
  attendu(tailles.join('|')==='2×2|5 joueurs|6 joueurs|7 joueurs|8 joueurs|3×3|4×3|4×4|5×4','Boutons de taille : '+tailles.join(', '));
  attendu((await regie.evaluate(()=>document.querySelector('#gsize option[value="5x4"]').textContent))==='5×4 (20 joueurs)','Libellé de la liste');
  const taille=t=>regie.locator('#setup .segw[aria-label="Taille de la grille"] button').filter({hasText:t}).click();
  await taille('4×4');await regie.click('#pdraw');
  attendu(await regie.evaluate(()=>PICK.length)===16,'4×4 : 16 catégories');
  await taille('5×4'); // 4 places de plus, tirées au hasard
  attendu(await regie.evaluate(()=>PICK.length)===20,'5×4 : 20 catégories attendues');
  attendu(await regie.locator('#gnames .gpl').count()===20,'20 joueurs attendus dans le formulaire');
  for(let i=0;i<20;i++){await regie.fill('#gn'+i,'J'+(i+1));await regie.dispatchEvent('#gn'+i,'change')}
  await regie.click('#gosubmit');

  etape('ouverture du plateau 5×4');
  await jeu.waitForFunction(()=>!!G&&G.size===5&&G.rows===4&&G.cells.length===20);
  // Pendant l'allumage, au plus 4 rangs.
  for(let k=0;k<60&&!(await jeu.evaluate(()=>G.lit==='attente'));k++){
    attendu(await jeu.evaluate(()=>(G.litRows||0)<=4),'Plus de 4 rangs allumés');
    await jeu.clock.runFor(250);await pause(20);
  }
  const b=await jeu.evaluate(()=>{
    const z=[...document.querySelectorAll('#gboard path.gz')].map(e=>e.getBBox());
    const rang=r=>{const a=z.slice(r*5,r*5+5);return Math.max(...a.map(q=>q.x+q.width))-Math.min(...a.map(q=>q.x))};
    const svg=document.querySelector('#gboard svg').getBoundingClientRect();
    return{n:z.length,fond:rang(0),avant:rang(3),bas:svg.bottom,larg:svg.width,h:innerHeight,w:innerWidth,
      sombres:[...document.querySelectorAll('#gboard path.gz')].filter(e=>e.getAttribute('fill')==='#0B1548').length,
      adj:[gadj(5,4,5),gadj(5,9,10),gadj(5,4,9),gadj(5,5,6),gadj(5,0,5)],scroll:document.documentElement.scrollHeight<=innerHeight+1};
  });
  attendu(b.n===20&&b.sombres===0,'Plateau : '+JSON.stringify(b));
  attendu(b.avant/b.fond>1.3&&b.avant/b.fond<1.7,'Perspective : '+JSON.stringify(b));
  attendu(b.bas<=b.h&&b.scroll,'Le plateau 5×4 dépasse de l’écran : '+JSON.stringify(b));
  attendu(b.larg>b.w*.75,'Plateau 5×4 pas assez large : '+JSON.stringify(b));
  attendu(b.adj.join()==='false,false,true,true,true','Voisinage 5×4 : '+b.adj);

  etape('mini-plateau de la régie');
  await regie.waitForSelector('#rgrid .rmini');
  const m=await regie.evaluate(()=>{const e=document.querySelector('#rgrid .rmini'),r=e.getBoundingClientRect();
    return{n:e.children.length,cols:getComputedStyle(e).gridTemplateColumns.split(' ').length,ratio:r.width/r.height}});
  attendu(m.n===20&&m.cols===5&&m.ratio>1.15&&m.ratio<1.35,'Mini-plateau : '+JSON.stringify(m));

  etape('partie entière');
  await allumerEtTirer(jeu,regie);
  let duels=0;
  for(;;){
    await avancerJusqua(jeu,()=>!G.draw&&!G.hold&&!document.getElementById('grid').hidden,{quoi:'plateau prêt'});
    await jeu.clock.runFor(500);await pause(50);
    if(await jeu.evaluate(()=>G.over))break;
    attendu(duels<19,'Plus de 19 duels dans une grille 5×4');
    await regie.waitForFunction(()=>document.querySelector('#rgrid:not([hidden]) [data-f^="sel"]'));
    const f=await regie.evaluate(()=>document.querySelector('#rgrid [data-f^="sel"]').dataset.f);
    const q=+f.slice(3);
    attendu(await jeu.evaluate(q=>G.cells.some((c,i)=>c.owner===q&&G.cells.some((d,j)=>d.owner===G.ch&&gadj(5,i,j))),q),'Adversaire pas voisin : '+q);
    await regie.click('#rgrid [data-f="'+f+'"]');
    await regie.waitForSelector('#rgrid [data-f="duel"]');
    await regie.click('#rgrid [data-f="duel"]');
    await regie.waitForSelector('#rgo:not([hidden])');
    await regie.click('#rgo');
    await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{pas:2000,quoi:'fin du duel '+(duels+1)});
    duels++;
    await avancerJusqua(jeu,()=>!document.getElementById('grid').hidden,{pas:500,max:15000,quoi:'retour au plateau'});
  }
  attendu(duels===19,'Partie finie après '+duels+' duels');
  await avancerJusqua(jeu,()=>!!G.sacreFait,{pas:500,max:30000,quoi:'sacre'});
  attendu(await jeu.evaluate(()=>G.players.filter(p=>p.alive).length===1&&new Set(G.cells.map(c=>c.owner)).size===1),'Plusieurs joueurs en lice à la fin');

  etape('configurations reçues');
  const err=await jeu.evaluate(()=>{const k=Object.keys(DATA);return[
    applyCfg({mode:'grid',size:'5x4',names:[],keys:k.slice(0,16)}),
    applyCfg({mode:'grid',size:'5',names:[],keys:k.slice(0,25)})]});
  attendu(err[0]==='Il faut 20 catégories pour une grille 5×4 (16 reçues).','Message 5×4 : '+err[0]);
  attendu(err[1]==='Taille de grille inconnue.','Taille inconnue : '+err[1]);
  attendu(await jeu.evaluate(()=>{packMet('pro');return document.querySelector('#gsize option[value="5x4"]').disabled}),'Pro : 5×4 doit être grisée (18 catégories)');
},{largeur:1920,hauteur:1080,delai:300000});
