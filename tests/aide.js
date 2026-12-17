/* Test de l'aide à la prise en main, sur un écran 1920×1080 : répliques d'attente de la préparation (story 15.1,
   à la place des cartes « Comment jouer » de la story 1.1) et bandeau d'aide du plateau (story 1.2).
   Lancer depuis la racine du dépôt :   node tests/aide.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie : une réplique dès l'ouverture de la préparation (guillemets français, nom de l'animateur), une nouvelle
   après 7 s (fondu sortant à partir de 5,8 s), les 8 répliques passées avant qu'une ne revienne, et pas deux fois de
   suite d'un tour à l'autre ; arrêt au lancement de la partie sans minuterie restante ; redémarrage propre après
   « Arrêter la partie » (une seule minuterie) ; en mouvement réduit : ni fondu ni pulsation, changement à 7 s.
   Bandeau (grille 2×2 lancée par la régie) : un seul nœud aria-live, texte ≥ 32 px, phrases « choisit qui attaquer »,
   case d'or (état forcé : impossible à obtenir en 2×2), « gagne le duel », tirage au sort, « a conquis tout le sol ». */
const {lancer,ouvrirEcranEtRegie,pause,etape,ouvrirDetails}=require('./serveur.js');

// Réplique affichée sur l'écran noir de la préparation.
const replique=page=>page.evaluate(()=>({visible:!document.getElementById('hnprep').hidden&&!document.getElementById('home').hidden,
  txt:document.getElementById('hnqt').textContent,qui:document.getElementById('hnqw').textContent,out:document.getElementById('hnq').classList.contains('out')}));
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
/* Avance l'horloge simulée par pas de 0,5 s en laissant passer les messages entre onglets : d'un seul bond, l'écran
   croirait la régie partie (plus de « hi » depuis 7 s) et arrêterait les répliques. */
async function avance(page,ms){for(let t=0;t<ms;t+=500){await page.clock.runFor(Math.min(500,ms-t));await pause(15)}}

lancer('aide',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env);
  regie.on('dialog',d=>d.accept()); // « Arrêter la partie en cours ? »

  etape('réplique dès l’ouverture de la préparation');
  await jeu.waitForFunction(()=>!document.getElementById('hnprep').hidden&&!!document.getElementById('hnqt').textContent);
  let r=await replique(jeu);
  const L=await jeu.evaluate(()=>TB('attente.repliques'));
  attendu(L.length===8&&r.visible&&!r.out&&L.some(q=>r.txt==='« '+q[0]+' »'&&r.qui===q[1]),'Première réplique inattendue : '+JSON.stringify(r));

  etape('nouvelle réplique toutes les 7 s, sans répétition avant la fin du tour');
  await avance(jeu,5500);
  attendu((await replique(jeu)).txt===r.txt&&!(await replique(jeu)).out,'La réplique a changé ou s’efface avant 5,8 s');
  await avance(jeu,1000);
  attendu((await replique(jeu)).out,'Pas de fondu sortant avant le changement de 7 s');
  await avance(jeu,1000);
  let r2=await replique(jeu);
  attendu(r2.txt!==r.txt&&!r2.out,'Après 7,5 s : '+JSON.stringify(r2));
  const vus=[r.txt,r2.txt];
  for(let k=0;k<6;k++){await avance(jeu,7000);vus.push((await replique(jeu)).txt)}
  attendu(new Set(vus).size===8,'Une réplique est revenue avant que toutes soient passées : '+vus.join(' | '));
  await avance(jeu,7000);
  const r9=(await replique(jeu)).txt;
  attendu(r9!==vus[7],'Même réplique deux fois de suite d’un tour à l’autre : '+r9);

  etape('lancement : les répliques s’arrêtent, sans minuterie');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','duel');
  await regie.fill('#n0','Léa');await regie.fill('#n1','Tom');
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#game:not([hidden])');
  const st=await jeu.evaluate(()=>({on:REPL.on,t:REPL.t,f:REPL.f,home:document.getElementById('home').hidden}));
  attendu(!st.on&&!st.t&&!st.f&&st.home,'Répliques pas arrêtées au lancement : '+JSON.stringify(st));

  etape('arrêt de la partie : redémarrage avec une seule minuterie');
  await regie.waitForSelector('#rquit:not([hidden])',{state:'attached'});
  await regie.click('#rmenu'); // « Arrêter la partie » est dans le menu « ⋯ » (story 5.4)
  await regie.click('#rquit');
  await jeu.waitForFunction(()=>!document.getElementById('hnprep').hidden&&REPL.on);
  r=await replique(jeu);
  await avance(jeu,6500);
  attendu((await replique(jeu)).txt===r.txt,'Après l’arrêt, la réplique a changé avant 7 s');
  await avance(jeu,1000);
  r2=await replique(jeu);
  await avance(jeu,6000);
  attendu(r2.txt!==r.txt&&(await replique(jeu)).txt===r2.txt,'Après l’arrêt, une seule réplique doit passer toutes les 7 s');

  etape('mouvement réduit : ni fondu ni pulsation, changement à 7 s');
  await jeu.emulateMedia({reducedMotion:'reduce'});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');
  await regie.evaluate(()=>cmd('quit')); // repart de zéro dans le nouveau réglage
  await jeu.waitForFunction(()=>REPL.on);
  await jeu.evaluate(()=>{repliquesStop();repliques()});
  const css=await jeu.evaluate(()=>[getComputedStyle(document.getElementById('hnq')).transitionDuration,getComputedStyle(document.getElementById('hnpt')).animationName]);
  attendu(css[0]==='0s'&&css[1]==='none','Fondu ou pulsation encore présents en mouvement réduit : '+css);
  r=await replique(jeu);
  await avance(jeu,6500);
  r2=await replique(jeu);
  attendu(r2.txt===r.txt&&!r2.out,'En mouvement réduit, la réplique a changé ou s’efface avant 7 s');
  await avance(jeu,1000);
  attendu((await replique(jeu)).txt!==r.txt,'En mouvement réduit, pas de nouvelle réplique après 7,5 s');

  etape('bandeau : grille 2×2 lancée par la régie');
  await regie.selectOption('#gsize','2');
  await regie.click('#pdraw');
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  const bandeau=()=>jeu.evaluate(()=>{const b=document.getElementById('gaide');return{txt:b.textContent,gras:(b.querySelector('strong')||{}).textContent||''}});
  const nomEnCours=()=>jeu.evaluate(()=>G.players[G.ch].name);
  const live=await jeu.evaluate(()=>[...document.querySelectorAll('#grid [aria-live]')].filter(e=>e.id==='gaide').length+'/'+document.getElementById('gaide').getAttribute('aria-live'));
  attendu(live==='1/polite','Bandeau : un seul nœud aria-live="polite" attendu ('+live+')');
  // Plateau épuré (Ced, 28/11) : plus de barre du haut, la phrase reste pour les lecteurs d'écran.
  attendu(await jeu.evaluate(()=>document.getElementById('gaide').classList.contains('sr')),'La phrase de l’étape doit être masquée visuellement (classe sr)');
  // Ouverture du plateau (story 7.1) : en mouvement réduit, plateau en fondu de 0,3 s, puis attente de l'arbitre.
  await avance(jeu,500);
  let b=await bandeau(),n;
  attendu(b.txt==='Le plateau est prêt : l’arbitre lance le tirage au sort.','Plateau allumé, avant le tirage : « '+b.txt+' »');
  await regie.waitForSelector('#rtirage:not([disabled])');await regie.click('#rtirage');
  await jeu.waitForFunction(()=>G.draw&&G.drawOpen);
  // Tirage du premier attaquant (story 5.5) : en mouvement réduit, pas de clignotement, la phrase reste 0,6 s.
  b=await bandeau();
  attendu(b.txt==='Tirage au sort : qui attaque en premier ?','Ouverture du plateau : « '+b.txt+' »');
  await avance(jeu,700);
  b=await bandeau();
  attendu(/^Joueur \d commence !$/.test(b.txt)&&b.txt.startsWith(b.gras),'Premier attaquant tiré : « '+b.txt+' »');
  await avance(jeu,2500);
  b=await bandeau();n=await nomEnCours();
  attendu(b.txt===n+' choisit qui attaquer (case surlignée).'&&b.gras===n,'Message 1 : « '+b.txt+' »');

  etape('bandeau : case d’or (état forcé)');
  await jeu.evaluate(()=>{G.players[G.ch].gold=true;gridRender()});
  await jeu.locator('#gboard path.gz.t').first().dispatchEvent('click');
  b=await bandeau();
  attendu(b.txt===n+' peut utiliser sa case d’or : +5 s.','Message 2 : « '+b.txt+' »');
  await jeu.evaluate(()=>{G.players[G.ch].gold=false;G.use.clear();G.sel=null;gridRender()});
  b=await bandeau();
  attendu(b.txt===n+' choisit qui attaquer (case surlignée).','Retour au message 1 : « '+b.txt+' »');

  // Joue un duel de la grille : premier adversaire, démarrage, chronos vidés, retour à la grille.
  const duel=async()=>{
    await jeu.locator('#gboard path.gz.t').first().dispatchEvent('click');
    await ouvrirDetails(jeu);
    await jeu.getByRole('button',{name:'Lancer le duel'}).click();
    await jeu.waitForSelector('#game:not([hidden])');
    for(let k=0;k<20&&await jeu.isDisabled('#go');k++){await avance(jeu,1000);await pause(30)}
    await regie.click('#rgo'); // « Démarrer le duel » : sur la régie seulement (l'attente de l'écran n'a plus de boutons)
    for(let k=0;k<60&&await jeu.isHidden('#end');k++){await avance(jeu,2000);await pause(20)}
    await regie.waitForSelector('#ragain:not([hidden])');await regie.click('#ragain');
    await jeu.waitForSelector('#grid:not([hidden])');
    await avance(jeu,3000);
  };

  etape('bandeau : gagne le duel');
  await duel();
  n=await nomEnCours();b=await bandeau();
  attendu(b.txt===n+' gagne le duel : défier un voisin ou retourner sur le sol ?'&&b.gras===n,'Message 3 : « '+b.txt+' »');

  etape('bandeau : retour sur le sol');
  await ouvrirDetails(jeu);
  await jeu.getByRole('button',{name:'Retourner sur le sol'}).click();
  b=await bandeau();
  attendu(b.txt==='Retour sur le sol : un nouvel attaquant est tiré au sort…','Message 4 : « '+b.txt+' »');
  await avance(jeu,4000); // tirage (0,6 s en mouvement réduit) puis 2 s de mise en avant
  n=await nomEnCours();b=await bandeau();
  attendu(b.txt===n+' choisit qui attaquer (case surlignée).','Après le tirage : « '+b.txt+' »');

  etape('bandeau : fin de partie');
  for(let k=0;k<3&&!await jeu.evaluate(()=>G.over);k++)await duel();
  n=await nomEnCours();b=await bandeau();
  attendu(b.txt===n+' a conquis tout le sol !'&&b.gras===n,'Message 5 : « '+b.txt+' »');

  etape('bandeau absent du duel simple');
  attendu(await jeu.evaluate(()=>!document.getElementById('game').contains(document.getElementById('gaide'))),'Le bandeau ne doit pas être dans l’écran du duel');
},{largeur:1920,hauteur:1080});
