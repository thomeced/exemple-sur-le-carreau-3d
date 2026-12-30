/* Test du plateau « moulinet » à 5 joueurs (story 12.3). Écran en 1920×1080, régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/cinq.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - configuration sur la régie : bouton « 5 joueurs », 5 noms, 5 catégories, une spécialité ;
   - géométrie : cinq cases de même surface, 8 paires de voisins, 4 pour le centre et 3 pour les autres ;
   - plateau : 5 cases, 16 bords, sans défiler ; allumage case par case ; places tirées au sort, chacun garde sa
     catégorie (spécialité comprise) ;
   - mini-plateau de la régie : 5 cases en moulinet, aucune ne se chevauche ;
   - case d'or à deux victoires d'affilée, dans les textes aussi ;
   - parties jouées depuis la régie jusqu'à la finale, puis jusqu'au sacre (vague à chaque duel, voisins seulement) ;
   - mode allégé ; mauvais nombre de catégories refusé ; retour à une grille 2×2 ensuite.
   Photos des étapes dans le dossier PHOTOS, s'il est donné. Le test échoue à la moindre erreur JavaScript ou console.error. */
const {lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const photo=async(p,n)=>{if(process.env.PHOTOS)await p.screenshot({path:process.env.PHOTOS+'/'+n+'.png'})};

async function avancerJusqua(jeu,cond,{pas=500,max=120000,quoi='condition'}={}){
  for(let t=0;t<=max;t+=pas){if(await jeu.evaluate(cond))return;await jeu.clock.runFor(pas);await pause(40)}
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}

lancer('cinq',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');

  etape('géométrie');
  const g=await jeu.evaluate(()=>{const p=GPLANS.m5,v=(i,j)=>p.bords.some(b=>b[0]===i&&b[1]===j||b[0]===j&&b[1]===i);
    return{s:p.rects.map(r=>r[2]*r[3]),n:p.rects.map((_,i)=>p.rects.filter((_,j)=>j!==i&&v(i,j)).length)}});
  attendu(g.s.every(x=>Math.abs(x-1)<1e-9),'Surfaces : '+g.s);
  attendu(g.n.join()==='3,3,3,3,4','Voisins : '+g.n);

  etape('configuration');
  await regie.locator('#setup .segw[aria-label="Taille de la grille"] button').filter({hasText:'5 joueurs'}).click();
  attendu(await regie.evaluate(()=>document.querySelector('#gsize').selectedOptions[0].textContent)==='Moulinet (5 joueurs)','Libellé de la liste');
  attendu(await regie.evaluate(()=>PICK.length)===5&&await regie.locator('#gnames .gpl').count()===5,'5 places attendues');
  const noms=['Léa','Tom','Papa','Zoé','Max'];
  for(let i=0;i<5;i++){await regie.fill('#gn'+i,noms[i]);await regie.dispatchEvent('#gn'+i,'change')}
  await regie.evaluate(()=>pspecMet(2,catalogue().find(k=>!PICK.includes(k))));
  const voulu=await regie.evaluate(()=>Object.fromEntries(places().map((k,i)=>[nomDe(i),k])));
  const deborde=await regie.evaluate(()=>[...document.querySelectorAll('#setup .segw button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent));
  attendu(!deborde.length,'Boutons trop étroits : '+deborde);
  await photo(regie,'regie-prep');
  await regie.click('#gosubmit');

  etape('allumage');
  await jeu.waitForFunction(()=>!!G&&!!G.plan&&G.cells.length===5);
  const vus=new Set();
  for(let k=0;k<120&&!(await jeu.evaluate(()=>G.lit==='attente'));k++){
    vus.add(await jeu.evaluate(()=>document.getElementById('grid').hidden?-1:document.querySelectorAll('#gboard path.gz:not([fill="#0B1548"])').length));
    await jeu.clock.runFor(100);await pause(10)}
  for(const n of[0,1,2,3,4,5])attendu(vus.has(n),'Allumage case par case : '+[...vus]);
  const b=await jeu.evaluate(()=>({z:document.querySelectorAll('#gboard path.gz').length,e:document.querySelectorAll('#gboard path.ge').length,
    t:document.querySelectorAll('#gboard text.gl').length,bas:document.querySelector('#gboard svg').getBoundingClientRect().bottom,scroll:document.documentElement.scrollHeight<=innerHeight+1,
    cat:Object.fromEntries(G.cells.map(c=>[G.players[c.owner].name,c.cat])),spec:G.players.filter(p=>p.spec).map(p=>p.name).join(),
    larges:[...document.querySelectorAll('#gboard text.gl')].filter(t=>t.getBBox().width>GV.cells[+t.dataset.i].w).length}));
  attendu(b.z===5&&b.e===16&&b.t===5&&b.scroll&&b.bas<=1080&&!b.larges,'Plateau : '+JSON.stringify(b));
  attendu(JSON.stringify(Object.entries(b.cat).sort())===JSON.stringify(Object.entries(voulu).sort())&&b.spec==='Papa','Catégories des joueurs : '+JSON.stringify([voulu,b.cat,b.spec]));
  // Toutes les catégories, dans toutes les cases : jamais coupées par « … », jamais plus larges que la case.
  const coupes=await jeu.evaluate(()=>{const g=G.cells.map(c=>c.cat),out=[];for(const k of catalogue()){G.cells.forEach(c=>c.cat=k);gpaint(i=>G.cells[i].owner);
    document.querySelectorAll('#gboard text.gl').forEach(t=>{if([...t.querySelectorAll('.gc')].map(s=>s.textContent).join(' ')!==DATA[k].label||t.getBBox().width>GV.cells[+t.dataset.i].w)out.push(DATA[k].label+' ('+t.dataset.i+')')})}
    G.cells.forEach((c,i)=>c.cat=g[i]);gridRender();return out});
  attendu(!coupes.length,'Catégories coupées ou trop larges : '+coupes.join(', '));
  const centres=await jeu.evaluate(()=>{const o={names:['a','b','c','d','e'],size:'m5',keys:catalogue().slice(0,5)},g0=G,s=new Set();gallumageStop();
    for(let i=0;i<80;i++){startGrid(o);gallumageStop();s.add(G.players[4].name)}G=g0;gridRender();return s.size});
  attendu(centres===5,'Le centre n’est pas tiré au sort : '+centres);
  await photo(jeu,'jeu-allume');

  etape('mini-plateau de la régie');
  await regie.waitForSelector('#rgrid .rmini.m5');
  const m=await regie.evaluate(()=>[...document.querySelectorAll('#rgrid .rmini span')].map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}));
  attendu(m.length===5&&m.every(r=>r[2]-r[0]>10&&r[3]-r[1]>10),'Mini-plateau : '+JSON.stringify(m));
  for(let i=0;i<5;i++)for(let j=0;j<i;j++)attendu(m[i][2]<=m[j][0]+.5||m[j][2]<=m[i][0]+.5||m[i][3]<=m[j][1]+.5||m[j][3]<=m[i][1]+.5,'Cases du mini-plateau qui se chevauchent : '+i+' et '+j);

  // Joue un duel depuis la régie ; gagne : 'a' (attaquant, l'adversaire est mis à 0) ou 'd'.
  const duel=async(gagne,nom)=>{
    await avancerJusqua(jeu,()=>!G.draw&&!G.hold&&!gAnimT&&!document.getElementById('grid').hidden,{quoi:'plateau prêt'});
    await jeu.clock.runFor(500);await pause(60);
    await regie.waitForSelector('#rgrid:not([hidden]) [data-f^="sel"]');
    const f=await regie.evaluate(()=>[...document.querySelectorAll('#rgrid [data-f^="sel"]')].map(b=>+b.dataset.f.slice(3)));
    const v=await jeu.evaluate(()=>[...new Set(G.cells.flatMap((c,i)=>c.owner===G.ch?G.cells.filter((d,j)=>d.owner!==G.ch&&GPLANS.m5.bords.some(b=>b[0]===i&&b[1]===j||b[0]===j&&b[1]===i)).map(d=>d.owner):[]))]);
    attendu(f.slice().sort().join()===v.sort().join(),'Adversaires proposés '+f+', voisins '+v);
    if(nom){await photo(jeu,nom);await photo(regie,nom+'-regie')}
    await regie.click('#rgrid [data-f="sel'+f[0]+'"]');await regie.click('#rgrid [data-f="duel"]');
    await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
    await avancerJusqua(jeu,()=>S&&S.started,{quoi:'duel commencé'});
    await jeu.evaluate(g=>{const p=G.ch,k=S.pid.indexOf(p),perd=g==='a'?1-k:k;S.turn=perd;S.t[perd]=200},gagne);
    await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{quoi:'fin du duel'});
    await avancerJusqua(jeu,()=>!document.getElementById('grid').hidden,{max:15000,quoi:'retour au plateau'});
    await avancerJusqua(jeu,()=>!G.hold&&!gAnimT,{pas:200,max:15000,quoi:'fin de la vague'});
  };
  etape('case d’or en deux victoires');
  await allumerEtTirer(jeu,regie);
  await duel('a','jeu-tour1');
  attendu(await jeu.evaluate(()=>G.players[G.ch].streak===1&&!G.players[G.ch].gold),'Une victoire : pas encore de case d’or');
  await regie.waitForFunction(()=>/encore 1 pour la case d’or/.test(document.getElementById('rgrid').textContent));
  await duel('a','jeu-tour2');
  attendu(await jeu.evaluate(()=>G.players[G.ch].gold),'Deux victoires : case d’or attendue');
  attendu(/2 victoires d’affilée/.test(await jeu.textContent('#gnote')),'Annonce : '+await jeu.textContent('#gnote'));
  etape('troisième duel : finale');
  await duel('d','jeu-tour3');
  await avancerJusqua(jeu,()=>!!G.fin&&G.fin.libre,{quoi:'finale'});await jeu.clock.runFor(800);await pause(60);
  attendu(await jeu.evaluate(()=>G.players.every(p=>!p.gold)&&document.querySelectorAll('#gboard text.gl').length===2),'Finale à deux, sans case d’or');
  await photo(jeu,'jeu-finale');
  etape('finale, puis sacre');
  await regie.waitForSelector('#rgrid [data-f="ford0"]');await regie.click('#rgrid [data-f="ford0"]');
  for(let k=0;k<2;k++){
    await avancerJusqua(jeu,()=>G.fin.libre&&document.getElementById('game').hidden,{quoi:'manche libre'});
    await regie.waitForSelector('#rgrid [data-f="fman"]');await regie.click('#rgrid [data-f="fman"]');
    await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
    await avancerJusqua(jeu,()=>S&&S.started,{quoi:'manche commencée'});
    await jeu.evaluate(()=>{const p=S.pid.indexOf(G.fin.b);S.turn=p;S.t[p]=200});
    await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{quoi:'fin de la manche'});
    await avancerJusqua(jeu,()=>!document.getElementById('grid').hidden,{max:15000,quoi:'retour'});
  }
  await avancerJusqua(jeu,()=>!!G.sacreFait,{max:30000,quoi:'sacre'});
  attendu(await jeu.evaluate(()=>new Set(G.cells.map(c=>c.owner)).size===1),'Le vainqueur doit tout avoir');

  etape('configurations reçues');
  const err=await jeu.evaluate(()=>applyCfg({mode:'grid',size:'m5',names:[],keys:catalogue().slice(0,4)}));
  attendu(err==='Il faut 5 catégories pour une grille 5 joueurs (4 reçues).','Message : '+err);
  const ok=await jeu.evaluate(()=>{gfinStop();const e=applyCfg({mode:'grid',size:'2',names:[],keys:catalogue().slice(0,4)});return[e,G.plan,G.size,gserie(),grangs()]});
  attendu(JSON.stringify(ok)==='["",null,2,3,2]','Retour au 2×2 : '+JSON.stringify(ok));
},{largeur:1920,hauteur:1080,finale:true,delai:300000});
