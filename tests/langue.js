/* Test du moteur de langue (story 13.3, epic E13), écran en 1920×1080 et régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/langue.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - bascule « Langue » de l'accueil : English → contenu et interface de l'écran en anglais (LANGC, LANG, <html lang>),
     catalogue limité aux catégories « en_* » (langues/en.js), catégories perso cachées, choix retenu (slc-langue) et repris
     après un rechargement ; ?lang=fr et ?lang=en l'imposent ;
   - Pro n'existe qu'en français : en anglais, Pro grisé et refusé (écran et commande de la régie) ; en Pro, English
     grisé et refusé, avec le message ;
   - régie « comme l'écran » : elle suit l'écran (interface et contenu) ; régie réglée sur Français pendant que l'écran
     est en anglais : interface en français, contenu (catalogue, consigne à annoncer) en anglais ; préférence retenue ;
   - bascule de la régie : la langue demandée par la régie est appliquée par l'écran ;
   - spécialités retenues par langue ; configuration refusée si la régie n'est pas sur la langue de l'écran, ou si une
     catégorie d'une autre langue y figure (« Catégorie absente de la langue « English » ») ;
   - duel simple en anglais lancé depuis la régie : consigne de la catégorie anglaise ; changement de langue refusé
     pendant la partie (bascules grisées, commande ignorée) ;
   - chaque catégorie anglaise (langues/en.js) se prépare en duel simple, et chacun de ses éléments s'affiche (texte,
     tuiles ou silhouette) ; les lettres mélangées changent bien de place, les titres à l'envers sont entre guillemets anglais “…” (story 13.5) ; chaque photo anglaise a son crédit, et une grille 4×4
     en anglais se lance avec le vrai catalogue (story 13.6).
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {ouvrirReglages,lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

lancer('langue',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{horloge:false});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  const etat=p=>p.evaluate(()=>({lang:LANG,langc:LANGC,html:document.documentElement.lang,pack:PACK,cat:catalogue(),pick:PICK.slice(),
    lg:[...document.querySelectorAll('[data-lg]')].filter(b=>b.offsetParent).map(b=>b.dataset.lg+(b.getAttribute('aria-pressed')==='true'?'*':'')+(b.disabled?'-':''))}));

  // Logo et titre (story 13.9) : selon la langue du contenu, sur l'écran et sur la régie ; image bien chargée.
  const logos=p=>p.evaluate(async()=>{const im=[...document.querySelectorAll('img[data-logo]')];
    const h=document.querySelector('#home .hlogo img,#arbitre .rlogo');if(h&&h.offsetParent&&!h.complete)await new Promise(r=>h.addEventListener('load',r,{once:true}));
    return{v:document.querySelector('meta[name="slc-version"]').content,src:[...new Set(im.map(i=>i.getAttribute('src')))].join(),n:im.length,titre:document.title,ok:!h||!h.offsetParent||h.naturalWidth===1000}});
  const logoAttendu=async(p,l,quoi)=>{const g=await logos(p),f=l==='en'?'logo-en.webp':'logo.webp',t=l==='en'?'On the Tiles':'Sur le carreau';
    attendu(g.n===4&&g.src==='assets/intro/'+f+'?v='+g.v&&g.titre===t&&g.ok,quoi+' : logo ou titre '+JSON.stringify(g))};

  etape('français par défaut');
  await logoAttendu(jeu,'fr','écran en français');await logoAttendu(regie,'fr','régie en français');
  let e=await etat(jeu);
  attendu(e.lang==='fr'&&e.langc==='fr'&&e.html==='fr'&&!e.cat.some(k=>k.startsWith('en_'))&&e.cat.length>=50,'Défaut : '+JSON.stringify(e).slice(0,200));
  // Catégorie perso simulée sur l'écran : visible en français, cachée en anglais.
  await jeu.evaluate(()=>{addCats({perso_test:{label:'Perso test',type:'trous',perso:true,items:['chat','chien','vache','cheval','lapin']}});catsUI();gsSend(true)});
  attendu((await etat(jeu)).cat.includes('perso_test'),'Catégorie perso absente en français');

  etape('bascule English sur l’accueil');
  await jeu.click('#hmore'); // écran noir (story 15.1) : la bascule est dans « Autres options »
  await jeu.click('#home [data-lg="en"]');
  e=await etat(jeu);
  attendu(e.lang==='en'&&e.langc==='en'&&e.html==='en','Écran pas passé en anglais : '+JSON.stringify(e).slice(0,200));
  attendu(e.cat.length>=2&&e.cat.every(k=>k.startsWith('en_')),'Catalogue anglais : '+e.cat);
  attendu(!e.cat.includes('perso_test'),'Catégorie perso visible en anglais');
  await logoAttendu(jeu,'en','écran en anglais');
  // Intro : le logo qui s'allume sur l'écran du plateau est aussi l'anglais.
  const pi=await env.page('intro');await pi.goto(env.url+'index.html?mode=funky&lang=en');
  const li=await pi.evaluate(async()=>{SLC_INTRO.start();await new Promise(r=>setTimeout(r,300));const l=document.querySelector('.slci-logo');const s=l&&l.getAttribute('src');SLC_INTRO.stop();SLC_INTRO.setMode('serieux');return s});
  await pi.close();
  attendu(/logo-en\.webp\?v=\d/.test(li||''),'Logo de l’intro en anglais, avec sa version : '+li);
  attendu(await jeu.evaluate(()=>localStorage.getItem('slc-langue'))==='en','slc-langue non retenu');
  attendu(await jeu.evaluate(()=>document.querySelector('#home [data-pk="pro"]').disabled&&!document.querySelector('#home [data-pkmsg]').hidden&&/Pro/.test(document.querySelector('#home [data-pkmsg]').textContent)),'Pro pas grisé en anglais');
  attendu(await jeu.evaluate(()=>!packChoisir('pro')&&PACK==='famille'),'Pro accepté en anglais');

  etape('régie « comme l’écran »');
  await regie.waitForFunction(()=>LANGC==='en'&&LANG==='en'&&document.documentElement.lang==='en');
  e=await etat(regie);
  attendu(e.cat.every(k=>k.startsWith('en_'))&&e.pick.every(k=>k.startsWith('en_')),'Régie : catalogue ou tirage pas en anglais : '+JSON.stringify(e).slice(0,200));
  await logoAttendu(regie,'en','régie comme l’écran');
  // Pro refusé aussi depuis la régie : la commande est ignorée par l'écran.
  await regie.evaluate(()=>cmd('pack','pro'));await pause(400);
  attendu(await jeu.evaluate(()=>PACK)==='famille','Commande Pro de la régie acceptée en anglais');

  etape('régie réglée sur Français, écran en anglais');
  await regie.click('#rmenu');
  await regie.click('[data-rl="fr"]');
  e=await etat(regie);
  attendu(e.lang==='fr'&&e.html==='fr'&&e.langc==='en'&&e.cat.every(k=>k.startsWith('en_')),'Régie en français : '+JSON.stringify(e).slice(0,200));
  attendu((await regie.textContent('#sh1'))==='Préparez la partie','Titre de la régie après le changement de langue : '+await regie.textContent('#sh1'));
  await logoAttendu(regie,'en','régie en français, écran en anglais'); // le nom du jeu suit l'écran
  attendu(await regie.evaluate(()=>localStorage.getItem('slc-arb-langue')==='fr'&&document.querySelector('[data-rl="fr"]').getAttribute('aria-pressed')==='true'),'Préférence de la régie pas retenue');
  await regie.reload();
  await regie.waitForFunction(()=>typeof GS!=='undefined'&&GS&&LANGC==='en');
  e=await etat(regie);
  attendu(e.lang==='fr'&&e.html==='fr','Préférence de la régie perdue au rechargement : '+e.lang);
  await regie.keyboard.press('Escape');

  etape('configuration refusée : langue ou catégorie d’une autre langue');
  const refus=await jeu.evaluate(()=>[
    applyCfg({mode:'duel',pack:'famille',langue:'fr',names:['A','B'],cat:'en_capitales'}),
    applyCfg({mode:'duel',pack:'famille',langue:'en',names:['A','B'],cat:'aso_capitales'})
  ]);
  // Messages de l'écran, dans sa langue (anglais depuis la story 13.4).
  attendu(/set to “English”/.test(refus[0])&&/Category not available in English: La capitale du pays/.test(refus[1]),'Refus : '+JSON.stringify(refus));

  etape('spécialités par langue');
  const sp=await regie.evaluate(()=>{SPEC[0]='en_capitales';joueursSave();return JSON.parse(localStorage.getItem('slc-joueurs')).spec});
  attendu(sp.famille.en[0]==='en_capitales'&&sp.famille.fr[0]!=='en_capitales','Spécialités par langue : '+JSON.stringify(sp).slice(0,160));
  await regie.evaluate(()=>{SPEC[0]='';joueursSave()});

  etape('bascule de la régie : retour en français puis anglais');
  await ouvrirReglages(regie);await regie.click('#setup [data-lg="fr"]');
  await jeu.waitForFunction(()=>LANGC==='fr'&&LANG==='fr'&&document.documentElement.lang==='fr');
  await regie.waitForFunction(()=>LANGC==='fr');
  attendu((await etat(regie)).cat.includes('aso_capitales'),'Régie : catalogue français pas revenu');
  await ouvrirReglages(regie);await regie.click('#setup [data-lg="en"]');
  await jeu.waitForFunction(()=>LANGC==='en');
  await regie.waitForFunction(()=>LANGC==='en');

  etape('duel simple en anglais depuis la régie');
  await regie.evaluate(()=>{const m=document.getElementById('gmode');m.value='duel';m.dispatchEvent(new Event('change'));document.getElementById('cat').value='en_capitales'});
  await regie.click('#gosubmit');
  await jeu.waitForFunction(()=>!document.getElementById('game').hidden&&S&&S.cat==='Capitals');
  await regie.waitForFunction(()=>!document.getElementById('rgo').hidden);
  await regie.click('#rgo');
  await regie.waitForFunction(()=>R&&R.consigne==='Name the capital');
  attendu(/name the capital/i.test(await regie.textContent('#atype')),'Consigne à annoncer : '+await regie.textContent('#atype'));
  e=await etat(regie);
  attendu(e.lang==='fr'&&e.langc==='en','Langues de la régie pendant le duel : '+e.lang+'/'+e.langc);

  etape('changement de langue refusé pendant la partie');
  attendu(await jeu.evaluate(()=>!langueChoisir('fr')&&LANGC==='en'),'Langue changée pendant la partie (écran)');
  await regie.evaluate(()=>cmd('langue','fr'));await pause(400);
  attendu(await jeu.evaluate(()=>LANGC)==='en','Commande de langue acceptée pendant la partie');

  etape('?lang= et rechargement');
  const autre=await env.page('autre');
  await autre.goto(env.url+'index.html?mode=serieux&lang=fr');
  attendu(await autre.evaluate(()=>LANGC==='fr'&&localStorage.getItem('slc-langue')==='fr'),'?lang=fr');
  await autre.goto(env.url+'index.html?mode=serieux&lang=en');
  attendu(await autre.evaluate(()=>LANGC==='en'&&document.documentElement.lang==='en'),'?lang=en');
  await autre.goto(env.url+'index.html?mode=serieux');
  attendu(await autre.evaluate(()=>LANGC==='en'),'Langue retenue perdue au rechargement');

  etape('chaque catégorie anglaise se joue en duel simple et chaque élément s’affiche (story 13.5)');
  const joues=await autre.evaluate(()=>{
    const ko=[],P=SLC_PERSO,el=document.createElement('div');el.style.width='900px';document.body.appendChild(el);
    for(const k of catalogue('famille','en')){
      const e=applyCfg({mode:'duel',langue:'en',pack:'famille',names:['Ann','Tom'],cat:k});
      if(e||!S||S.cat!==DATA[k].label||!S.cur){ko.push(k+' : '+(e||'duel non préparé'));toPrep();continue}
      for(const it of S.src){
        const t=S.type,mot=t==='melange'?P.melange(it[1],it[2]):'';
        const disp=t==='melange'?mot:t==='envers'?it[3].env:t==='assoc'?it[3].aso:t==='silhouette'?it[3].sil:it[0];
        paintCard(el,t,disp,null,S.consigne||TYPES[t].consigne,S.affichage);
        if(t==='photo'){const im=it[3]&&it[3].img;if(!im||!PHOTO_CREDITS[im.split('?')[0]])ko.push(k+' : '+it[0]+' sans photo ni crédit');}
        else if(!el.textContent.trim()&&!el.querySelector('svg path'))ko.push(k+' : '+it[0]+' vide à l’écran');
        if(t==='melange'&&mot===it[1].toUpperCase())ko.push(k+' : '+it[1]+' pas mélangé');
        if(t==='envers'&&!/^“.+”$/.test(el.textContent))ko.push(k+' : guillemets '+el.textContent);
      }
      toPrep();
    }
    el.remove();
    // Story 13.6 : avec les photos, le catalogue anglais remplit une grille 4×4 (tirage équilibré, partie lancée).
    const k16=ptirer(16,[]);
    const e16=applyCfg({mode:'grid',langue:'en',pack:'famille',size:'4',names:[],keys:k16});
    if(k16.length!==16||e16||!G||G.cells.length!==16||G.cells.some(c=>DATA[c.cat].langue!=='en'))ko.push('grille 4×4 en anglais : '+(e16||k16.length+' catégories'));
    toPrep();
    return ko;
  });
  attendu(!joues.length,'Catégories anglaises injouables : '+joues.join(' ; '));

  etape('en Pro, English refusé');
  await autre.goto(env.url+'index.html?mode=serieux&lang=fr&pack=pro');
  attendu(await autre.evaluate(()=>PACK==='pro'&&LANGC==='fr'),'Pro en français');
  attendu(await autre.evaluate(()=>document.querySelector('#home [data-lg="en"]').disabled&&!langueChoisir('en')&&LANGC==='fr'&&/Pro/.test(document.querySelector('#home [data-lgmsg]').textContent)),'English accepté en Pro');
  await autre.evaluate(()=>{localStorage.setItem('slc-pack','famille');localStorage.setItem('slc-langue','fr')});
  await autre.close();

  console.log('Langue : écran et régie, régie dans une autre langue que l’écran, '+e.cat.length+' catégories anglaises, Pro réservé au français');
},{largeur:1920,hauteur:1080});
