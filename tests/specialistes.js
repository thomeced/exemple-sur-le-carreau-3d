/* Test des joueurs et spécialités (story 9.1, refaite par le correctif régie et joueurs du 18/12/2026), régie en
   390×844, écran en 1920×1080.
   Lancer depuis la racine du dépôt :   node tests/specialistes.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - une ligne par place (autant que de cases), « 🎲 catégorie » par défaut, libellé « Catégorie de NOM : … » ;
   - spécialité choisie dans la liste (rangée par domaine, avec recherche) : 🔒 sur la ligne, catégorie grisée chez les
     autres avec le nom du joueur, liseré, récapitulatif « 4 catégories · 2 spécialités · 2 au hasard » ;
   - deux spécialités du même thème : note sans blocage ;
   - « Nouveau tirage » et 🎲 gardent les spécialités ; ✕ remet la place au hasard ;
   - un joueur caché par une grille réduite retrouve nom et spécialité quand la grille regrandit ;
   - « Tout remettre au hasard » ; mémoire après rechargement de la régie (localStorage slc-joueurs) ;
   - applyCfg refuse une catégorie attribuée deux fois ou absente de la partie ;
   - partie lancée depuis la régie : chaque joueur a sur sa case la catégorie de sa ligne (spécialité ou tirage),
     réplique « spécialistes » à présenter ;
   - deuxième partie : « Rejouer avec les mêmes joueurs » (noms et spécialités gardés, places au hasard tirées à
     nouveau), puis « Tout remettre au hasard » ; « Nouveaux joueurs » (places vidées, réglages inchangés).
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

lancer('specialistes',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  const taille=t=>regie.locator('#setup .segw[aria-label="Taille de la grille"] button').filter({hasText:t+'×'+t}).click();
  const pick=()=>regie.evaluate(()=>PICK.slice());
  const lab=k=>regie.evaluate(k=>DATA[k].label,k);
  const lignes=()=>regie.evaluate(()=>[...document.querySelectorAll('#gnames .gpl .gcat')].map(c=>c.textContent));
  const choisir=async(i,k)=>{await regie.click('#gc'+i);await regie.click('#gchoixl [data-k="'+k+'"]')};
  const note=()=>regie.textContent('#pnote');

  etape('une ligne par joueur');
  await taille(2);
  attendu(await regie.locator('#gnames .gpl').count()===4&&(await pick()).length===4,'2×2 : 4 joueurs et 4 catégories attendus');
  const L0=await lignes();attendu(L0.every(t=>/^🎲 \S/.test(t)),'« 🎲 catégorie » par défaut : '+L0);
  for(const [i,n] of [[0,'Léa'],[1,'Tom'],[2,'Papa'],[3,'Zoé']]){await regie.fill('#gn'+i,n);await regie.dispatchEvent('#gn'+i,'change')}
  attendu((await regie.getAttribute('#gc0','aria-label')).startsWith('Catégorie de Léa : '),'Libellé : '+await regie.getAttribute('#gc0','aria-label'));
  const w=await regie.evaluate(()=>document.querySelector('#gnames .gpl').getBoundingClientRect().right);
  attendu(w<=390,'Ligne de joueur plus large que le téléphone : '+w);

  etape('spécialités');
  // A : une catégorie qui a une voisine du même thème (pour la note du même thème) ; B : une autre, d'un autre thème.
  const [A,B]=await regie.evaluate(p=>{const l=catalogue().filter(k=>!p.includes(k)),a=l.find(k=>l.some(x=>x!==k&&themeDe(x)===themeDe(k)));return[a,l.find(k=>themeDe(k)!==themeDe(a))]},await pick());
  await regie.click('#gc0');
  attendu(await regie.isVisible('#gchoix')&&await regie.evaluate(()=>document.activeElement.id==='gchoixq'),'Liste de choix pas ouverte, recherche sans le focus');
  attendu(await regie.evaluate(()=>document.querySelectorAll('#gchoixl .gchoixg h4').length)>=5,'Liste pas rangée par domaine');
  await regie.click('#gchoixl [data-k="'+A+'"]');
  attendu(await regie.isHidden('#gchoix')&&(await lignes())[0]==='🔒 '+await lab(A)&&(await pick()).includes(A),'Spécialité A : '+(await lignes())[0]);
  attendu((await note()).startsWith(await lab(A)+' attribuée à Léa'),'Note : '+await note());
  await choisir(2,B);
  let p=await pick();attendu(p.length===4&&p.includes(A)&&p.includes(B),'Spécialités A et B : '+p);
  await regie.click('#gc1');
  const opt=await regie.evaluate(B=>{const o=document.querySelector('#gchoixl [data-k="'+B+'"]');return{d:o.disabled,t:o.textContent}},B);
  attendu(opt.d&&opt.t.endsWith(' · Papa'),'B pas grisée chez Tom : '+JSON.stringify(opt));
  await regie.keyboard.press('Escape');
  attendu(await regie.isHidden('#gchoix')&&await regie.evaluate(()=>document.activeElement.id==='gc1'),'Échap ne ferme pas la liste');
  attendu(await regie.evaluate(()=>document.querySelectorAll('#gnames .gpl.spec').length)===2,'Liseré des spécialistes');
  attendu((await regie.textContent('#pcount'))==='4 catégories · 2 spécialités · 2 au hasard','Récapitulatif : '+await regie.textContent('#pcount'));
  const puces=await regie.evaluate(()=>[...document.querySelectorAll('#pchosen .chip.spec')].map(c=>c.textContent));
  attendu(puces.length===2&&puces.includes('🔒 '+await lab(A)+' · Léa')&&puces.includes('🔒 '+await lab(B)+' · Papa'),'Puces : '+puces);
  // Même thème : note, sans blocage (Tom prend une catégorie du thème de Léa, s'il y en a une autre).
  const T2=await regie.evaluate(A=>catalogue().find(k=>k!==A&&themeDe(k)===themeDe(A)&&!PICK.includes(k))||null,A);
  attendu(T2,'Pas de catégorie du même thème que A');
  {await choisir(1,T2);attendu(/Léa et Tom ont deux catégories proches/.test(await note())&&(await pick()).includes(T2),'Note du même thème : '+await note());await regie.click('#gx1')}

  etape('nouveau tirage, 🎲, retrait');
  for(let k=0;k<4;k++){await regie.click('#pdraw');p=await pick();attendu(p.length===4&&p.includes(A)&&p.includes(B),'Nouveau tirage sans les spécialités : '+p)}
  attendu((await note()).includes('2 spécialités gardées'),'Note du tirage : '+await note());
  const l1=(await lignes())[1];await regie.click('#gd3');
  attendu((await lignes())[1]===l1&&(await pick()).includes(A)&&(await pick()).includes(B),'🎲 de Zoé a touché une autre ligne');
  attendu(await regie.isHidden('#gd0')&&await regie.isVisible('#gx0'),'🎲 visible sur une spécialité');
  await regie.click('#gx2');
  attendu((await lignes())[2]==='🎲 '+await lab(B)&&!(await regie.evaluate(()=>specs()[2])),'✕ ne remet pas Papa au hasard : '+(await lignes())[2]);
  attendu((await note()).includes('Papa repasse au hasard'),'Note du retrait : '+await note());
  await choisir(2,B);

  etape('grille agrandie puis réduite');
  await taille(4);
  attendu(await regie.locator('#gnames .gpl').count()===16&&(await pick()).length===16,'4×4 : 16 joueurs et 16 catégories');
  const C=await regie.evaluate(()=>catalogue().find(k=>!PICK.includes(k)));
  await regie.fill('#gn9','Mamie');await regie.dispatchEvent('#gn9','change');
  await choisir(9,C);
  attendu((await pick()).includes(C)&&(await pick()).length===16,'C pas dans les 16');
  await taille(2);
  p=await pick();attendu(p.length===4&&p.includes(A)&&p.includes(B)&&!p.includes(C),'2×2 : '+p);
  attendu(await regie.evaluate(()=>specKeys().length)===2,'Mamie compte encore en 2×2');
  await taille(4);
  attendu(await regie.inputValue('#gn9')==='Mamie'&&(await lignes())[9]==='🔒 '+await lab(C)&&(await pick()).includes(C),'Mamie n’a pas retrouvé sa spécialité');
  await regie.click('#gsraz');
  attendu(await regie.evaluate(()=>specKeys().length)===0&&await regie.isHidden('#gsraz')&&(await lignes()).every(t=>t.startsWith('🎲')),'« Tout remettre au hasard » n’a pas tout remis');
  await taille(2);
  await choisir(0,A);await choisir(2,B);

  etape('mémoire après rechargement');
  await regie.reload();
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.waitForFunction(()=>document.getElementById('gsize').value==='4'||document.getElementById('gsize').value==='2');
  await taille(2);
  const mem=await regie.evaluate(()=>({n:[0,1,2,3].map(i=>document.getElementById('gn'+i).value),s:specs()}));
  attendu(mem.n.join()==='Léa,Tom,Papa,Zoé'&&mem.s.join()===A+',,'+B+',','Mémoire : '+JSON.stringify(mem));
  p=await pick();attendu(p.length===4&&p.includes(A)&&p.includes(B),'Après rechargement, catégories : '+p);

  etape('applyCfg refuse les doublons');
  const refus=await jeu.evaluate(([A,B,p])=>[
    applyCfg({mode:'grid',size:2,names:['a','b','c','d'],keys:p,spec:[A,null,A,null]}),
    applyCfg({mode:'grid',size:2,names:['a','b','c','d'],keys:p.filter(k=>k!==B).concat(Object.keys(DATA).find(k=>!p.includes(k))),spec:[null,B,null,null]})],[A,B,p]);
  attendu(/attribuée à deux joueurs/.test(refus[0])&&/n’est pas dans les catégories/.test(refus[1]),'Refus : '+refus.join(' / '));

  etape('partie lancée depuis la régie');
  const place=await regie.evaluate(()=>places().slice(0,4));
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  const g=await jeu.evaluate(()=>({c:G.cells.map(c=>c.cat),n:G.players.map(p=>p.name),s:G.players.map(p=>p.spec)}));
  attendu(g.c.join()===place.join()&&g.c[0]===A&&g.c[2]===B&&g.n.join()==='Léa,Tom,Papa,Zoé'&&g.s.join()==='true,false,true,false','Plateau : '+JSON.stringify(g)+' au lieu de '+place);
  for(let k=0;k<60&&!(await jeu.evaluate(()=>G.lit==='attente'));k++){await jeu.clock.runFor(250);await pause(20)}
  await regie.waitForFunction(()=>/spécialistes|experts/.test(document.getElementById('ranl').textContent),null,{timeout:8000});
  const rep=await regie.textContent('#ranl');
  attendu(rep.includes('Léa en « '+await lab(A)+' »')&&rep.includes('Papa en « '+await lab(B)+' »'),'Réplique : '+rep);

  etape('deuxième partie : rejouer avec les mêmes joueurs');
  // Fin de partie simulée sur l'écran : Léa a conquis tout le sol.
  const finir=()=>jeu.evaluate(()=>{G.cells.forEach(c=>{c.owner=0});G.players.forEach((q,i)=>{q.alive=i===0});G.ch=0;G.over=true;G.lit=true;gridRender();gsSend(true)});
  await finir();
  await regie.waitForSelector('#rrejouer:not([hidden])');
  attendu(await regie.isVisible('#rnouveaux'),'« Nouveaux joueurs » absent après le sacre');
  const avantTirage=await regie.evaluate(()=>[1,3].map(i=>places()[i]));
  const reglages=await regie.evaluate(()=>[PACK,LANGC,document.getElementById('rres1').textContent]);
  await regie.click('#rrejouer');
  for(let k=0;k<20&&!(await regie.isVisible('#arb #setup'));k++){await jeu.clock.runFor(500);await pause(30)}
  attendu(await regie.isVisible('#arb #setup'),'Pas de retour à la préparation après « Rejouer »');
  const r2=await regie.evaluate(()=>({n:[0,1,2,3].map(i=>document.getElementById('gn'+i).value),s:specs(),pl:places().slice(0,4),size:document.getElementById('gsize').value}));
  attendu(r2.n.join()==='Léa,Tom,Papa,Zoé'&&r2.s.join()===A+',,'+B+','&&r2.size==='2','Mêmes joueurs : '+JSON.stringify(r2));
  attendu(r2.pl[1]&&r2.pl[3]&&(r2.pl[1]!==avantTirage[0]||r2.pl[3]!==avantTirage[1]),'Places au hasard pas tirées à nouveau : '+JSON.stringify([avantTirage,r2.pl]));
  await regie.click('#gsraz');
  const r3=await regie.evaluate(()=>({n:[0,1,2,3].map(i=>document.getElementById('gn'+i).value),s:specKeys().length}));
  attendu(r3.n.join()==='Léa,Tom,Papa,Zoé'&&r3.s===0,'« Tout remettre au hasard » après « Rejouer » : '+JSON.stringify(r3));

  etape('deuxième partie : nouveaux joueurs');
  await choisir(0,A);
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  await jeu.waitForFunction(()=>!!G&&!G.over);
  await finir();
  await regie.waitForSelector('#rnouveaux:not([hidden])');
  await regie.click('#rnouveaux');
  for(let k=0;k<20&&!(await regie.isVisible('#arb #setup'));k++){await jeu.clock.runFor(500);await pause(30)}
  const r4=await regie.evaluate(()=>({n:[0,1,2,3].map(i=>document.getElementById('gn'+i).value),s:specKeys().length,pick:PICK.length,mem:JSON.parse(localStorage.getItem('slc-joueurs')),reg:[PACK,LANGC,document.getElementById('rres1').textContent]}));
  attendu(r4.n.every(x=>x==='')&&r4.s===0&&r4.pick===4&&r4.mem.names.every(x=>x==='')&&r4.mem.spec.famille.fr.every(x=>x===''),'Nouveaux joueurs : '+JSON.stringify(r4).slice(0,240));
  attendu(r4.reg.join()===reglages.join(),'Réglages changés par « Nouveaux joueurs » : '+r4.reg+' au lieu de '+reglages);
  console.log('Spécialistes : Léa en « '+await lab(A)+' », Papa en « '+await lab(B)+' » ; plateau '+g.c.map((c,i)=>g.n[i]+'='+c).join(', ')+' ; deuxième partie OK');
},{largeur:390,hauteur:844});
