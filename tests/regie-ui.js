/* Test de la régie refaite (story 5.4, docs/ux.md §5.6), régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/regie-ui.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - en-tête : « Écran CODE ✓ », bouton « ? », menu « ⋯ » (aria-expanded, « Changer d'écran », fermeture par Échap) ;
   - configuration : titre « Préparez la partie », mode et taille en boutons (aria-pressed, la liste masquée suit) ;
     correctif du 18/12 : réglages sur une ligne de résumé, une ligne par joueur (9 en 3×3, « 🎲 catégorie »), 🎲 qui
     ne change que sa ligne, recherche dans la liste des spécialités, « Nouveau tirage » qui garde la spécialité, ✕,
     appui long qui verrouille la catégorie tirée, « Tout remettre au hasard », récapitulatif replié en lecture seule ;
   - choix de l'adversaire : mini-plateau (une case par joueur, joueur en cours en violet), phrase « X choisit son
     adversaire », adversaires en boutons ;
   - avant le duel : « A contre B », pas de boutons de verdict ; pendant le duel : réponse attendue en grand (celle de
     l'élément affiché sur l'écran), vignette, « Bonne réponse » et « Passé » ; « Arrêter la partie » dans le menu.
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {ouvrirReglages,lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

lancer('regie-ui',async env=>{
  const {jeu,regie,code}=await ouvrirEcranEtRegie(env,{});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');

  etape('en-tête et menu');
  attendu((await regie.textContent('#rscreen'))==='Écran '+code+' ✓','Pastille de l’écran : '+await regie.textContent('#rscreen'));
  attendu(await regie.isVisible('#rhelp')&&await regie.isVisible('#rmenu'),'« ? » ou « ⋯ » absent');
  await regie.click('#rmenu');
  attendu(await regie.isVisible('#rchange')&&await regie.getAttribute('#rmenu','aria-expanded')==='true','Menu pas ouvert');
  attendu(!await regie.isVisible('#rquit'),'« Arrêter la partie » visible hors partie');
  await regie.keyboard.press('Escape');
  attendu(await regie.isHidden('#rmenup')&&await regie.getAttribute('#rmenu','aria-expanded')==='false','Échap ne ferme pas le menu');

  etape('configuration compacte');
  attendu((await regie.textContent('#sh1'))==='Préparez la partie'&&await regie.isHidden('#lead'),'Titre de la configuration');
  const seg=s=>regie.locator('#setup .segw[aria-label="'+s+'"] button');
  attendu(await seg('Mode de jeu').count()===2&&await seg('Taille de la grille').count()===4,'Boutons de mode ou de taille absents');
  await seg('Taille de la grille').filter({hasText:'3×3'}).click();
  attendu(await regie.inputValue('#gsize')==='3'&&await seg('Taille de la grille').filter({hasText:'3×3'}).getAttribute('aria-pressed')==='true','Taille 3×3 pas appliquée');
  // Correctif régie et joueurs (18/12) : réglages sur une ligne, une ligne par joueur, récapitulatif replié.
  const res=await regie.evaluate(()=>{const l=document.getElementById('rres1'),r=l.getBoundingClientRect();return{t:l.textContent,h:r.height,lh:parseFloat(getComputedStyle(l).lineHeight)||20,
    pan:document.getElementById('rres1p').hidden,joueurs:document.getElementById('gjoueurs').getBoundingClientRect().top+scrollY}});
  attendu(/^Famille · Français · (Funky|Sérieux) ✎$/.test(res.t)&&res.h<=60&&res.pan,'Ligne de résumé des réglages : '+JSON.stringify(res));
  console.log('Régie 390×844 : joueurs à '+Math.round(res.joueurs)+' px du haut de la configuration');
  const lignes=()=>regie.evaluate(()=>[...document.querySelectorAll('#gnames .gpl')].map(r=>r.querySelector('.gcat').textContent));
  let L0=await lignes();
  attendu(L0.length===9&&L0.every(t=>/^🎲 \S/.test(t))&&await regie.isVisible('#gn8'),'3×3 : 9 lignes « 🎲 catégorie » attendues : '+JSON.stringify(L0));
  attendu(await regie.evaluate(()=>Math.max(...[...document.querySelectorAll('#gnames .gpl')].map(r=>r.getBoundingClientRect().right)))<=390,'Ligne de joueur plus large que le téléphone');
  const rec=await regie.evaluate(()=>({open:document.getElementById('gpick').open,t:document.getElementById('pcount').textContent,chips:document.querySelectorAll('#pchosen .chip').length,btn:document.querySelectorAll('#pchosen button').length}));
  attendu(!rec.open&&rec.t==='9 catégories · 0 spécialité · 9 au hasard'&&rec.chips===9&&!rec.btn,'Récapitulatif : '+JSON.stringify(rec));
  await regie.click('#gd0');let L1=await lignes();
  attendu(L1[0]!==L0[0]&&L1.slice(1).join()===L0.slice(1).join(),'🎲 de la ligne 1 : '+JSON.stringify([L0,L1]));
  await regie.click('#gc1');await regie.fill('#gchoixq','capit');
  const res2=await regie.evaluate(()=>[...document.querySelectorAll('#gchoixl .gchoixb')].filter(b=>b.dataset.k!=='@garder').map(b=>DATA[b.dataset.k].label));
  attendu(res2.length>=2&&res2.every(t=>/capit/i.test(t)),'Recherche « capit » : '+res2);
  await regie.click('#gchoixl [data-k="capitales"]');
  L1=await lignes();attendu(L1[1]==='🔒 Capitales du monde'&&await regie.isVisible('#gx1')&&await regie.isHidden('#gd1'),'Spécialité choisie : '+L1[1]);
  await regie.click('#pdraw');const L2=await lignes();
  attendu(L2[1]===L1[1]&&L2.filter((t,k)=>k!==1&&t!==L1[k]).length>=1,'« Nouveau tirage » : '+JSON.stringify([L1,L2]));
  await regie.click('#gx1');attendu((await lignes())[1]==='🎲 Capitales du monde','✕ : la place garde la catégorie, au hasard');
  // Appui long : la catégorie tirée devient la spécialité.
  const avant2=(await lignes())[2].slice(3);
  await regie.dispatchEvent('#gc2','pointerdown');await jeu.clock.runFor(700);await pause(50);await regie.dispatchEvent('#gc2','pointerup');await regie.dispatchEvent('#gc2','click');
  attendu((await lignes())[2]==='🔒 '+avant2&&await regie.isHidden('#gchoix'),'Appui long : '+(await lignes())[2]);
  await regie.click('#gsraz');
  attendu((await lignes()).every(t=>t.startsWith('🎲')),'« Tout remettre au hasard »');
  await seg('Taille de la grille').filter({hasText:'2×2'}).click();
  attendu((await lignes()).length===4&&await regie.evaluate(()=>PICK.length)===4,'2×2 : 4 lignes et 4 catégories');
  await seg('Mode de jeu').filter({hasText:'Duel'}).click();
  attendu(await regie.inputValue('#gmode')==='duel'&&await regie.isVisible('#n0'),'Mode duel pas appliqué');
  await seg('Mode de jeu').filter({hasText:'Grille'}).click();

  etape('choix de l’adversaire');
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  await allumerEtTirer(jeu,regie);
  for(let k=0;k<9;k++){await jeu.clock.runFor(1000);await pause(30)}
  await regie.waitForSelector('#rgrid .rmini');
  const mini=await regie.evaluate(()=>({n:document.querySelectorAll('#rgrid .rmini span').length,me:document.querySelectorAll('#rgrid .rmini .me').length,h:document.querySelector('#rgrid h3').textContent}));
  const nom=await jeu.evaluate(()=>G.players[G.ch].name);
  attendu(mini.n===4&&mini.me===1&&mini.h===nom+' choisit son adversaire','Mini-plateau : '+JSON.stringify(mini));
  const f=await regie.getAttribute('#rgrid [data-f^="sel"]','data-f');
  await regie.click('#rgrid [data-f="'+f+'"]');
  await regie.waitForSelector('#rgrid [data-f="duel"]');await regie.click('#rgrid [data-f="duel"]');

  etape('avant le duel, puis arbitrage');
  await regie.waitForSelector('#rgo:not([hidden])');
  const noms=await jeu.evaluate(()=>S.names);
  attendu(await regie.isVisible('#avs')&&(await regie.textContent('#avs')).replace(/\s+/g,' ').trim()===noms[0]+' contre '+noms[1],'« A contre B » : '+await regie.textContent('#avs'));
  attendu(!await regie.isVisible('#bok')&&!await regie.isVisible('#bpass'),'Boutons de verdict visibles avant le départ');
  await regie.click('#rgo');await jeu.clock.runFor(3500);await jeu.waitForFunction(()=>S.started);
  await regie.waitForSelector('#arep:not([hidden])');
  const rep=await jeu.evaluate(()=>{const a=S.cur[1].split('|')[0].trim();return a.charAt(0).toUpperCase()+a.slice(1)});
  attendu((await regie.textContent('#arept'))===rep,'Réponse attendue : '+await regie.textContent('#arept')+' au lieu de '+rep);
  const px=await regie.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('arept')).fontSize));
  attendu(px>=36,'Réponse attendue trop petite : '+px+' px');
  attendu(await regie.isVisible('#bok')&&await regie.isVisible('#bpass')&&await regie.isHidden('#avs'),'Arbitrage : boutons absents ou « contre » encore affiché');
  const h=await regie.evaluate(()=>[document.getElementById('bok').getBoundingClientRect().height,document.getElementById('bpass').getBoundingClientRect().height]);
  attendu(h[0]>=90&&h[1]>=70,'Boutons de verdict trop petits : '+h);
  await regie.click('#rmenu');
  attendu(await regie.isVisible('#rquit'),'« Arrêter la partie » absent du menu pendant la partie');
  await regie.keyboard.press('Escape');
  console.log('Régie : en-tête, configuration compacte, mini-plateau, réponse attendue « '+rep+' » en '+px+' px');
});
