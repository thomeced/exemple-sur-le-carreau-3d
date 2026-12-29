/* Test du téléphone en paysage (story 17.5) : l'écran du jeu tient sans défiler sur un écran large et peu haut.
   Lancer depuis la racine du dépôt :   node tests/paysage.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Quatre tailles de téléphone (667×375, 740×360, 844×390, 932×430), en changeant de taille à chaque étape comme quand on
   tourne l'appareil : accueil, plateau 4×4 puis 5×4, duel (attente, compte à rebours, élément, fin), finale et sacre
   d'une grille 2×2. À chaque étape : pas de défilement, éléments principaux entièrement à l'écran, bandeau du duel sous
   le grand écran. Tous les éléments des catégories Famille (français et anglais) et Pro, hors photos et emojis, tiennent
   dans la carte du duel, et tous les noms de catégorie dans l'onglet. « Détails » garde 44 px. Témoin : au-dessus de 500 px de haut, rien ne change (--hu absent). */
const {lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer,reveiller}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const TAILLES=[[667,375],[740,360],[844,390],[932,430]];

async function avancerJusqua(jeu,cond,{pas=1000,max=120000,quoi='condition'}={}){
  for(let t=0;t<=max;t+=pas){if(await jeu.evaluate(cond))return;await jeu.clock.runFor(pas);await pause(40)}
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}
// À chaque taille : pas de défilement, chaque élément visible de `sels` entier à l'écran, et `plus` (contrôle propre à l'étape).
async function tient(jeu,quoi,sels,plus){
  for(const [w,h] of TAILLES){
    await jeu.setViewportSize({width:w,height:h});await pause(60);await jeu.clock.runFor(200);await pause(60);
    const r=await jeu.evaluate(sels=>{
      const de=document.documentElement,pb=[];
      if(de.scrollHeight>innerHeight+1)pb.push('défilement : '+de.scrollHeight+' px de haut');
      for(const s of sels){const e=document.querySelector(s),b=e&&e.getBoundingClientRect();
        if(!b||!b.width||!b.height){pb.push(s+' absent');continue}
        if(b.top<-1||b.left<-1||b.bottom>innerHeight+1||b.right>innerWidth+1)pb.push(s+' dépasse : '+[b.left,b.top,b.right,b.bottom].map(Math.round))}
      return pb;
    },sels);
    if(plus)r.push(...await jeu.evaluate(plus));
    attendu(!r.length,quoi+' en '+w+'×'+h+' : '+r.join(' ; '));
  }
}
const contenu=sel=>'(()=>{const e=document.querySelector('+JSON.stringify(sel)+'),b=e.getBoundingClientRect();return[...e.children].filter(c=>c.offsetHeight&&!c.hidden).map(c=>[c,c.getBoundingClientRect()]).filter(([c,q])=>q.top<b.top-1||q.bottom>b.bottom+1).map(([c])=>"coupé dans '+sel+' : "+(c.className||c.id||c.tagName))})()';
const bandeau=()=>{const s=document.querySelector('.dscreen').getBoundingClientRect(),b=document.querySelector('.dband').getBoundingClientRect(),p=[];
  if(s.bottom>b.top+1)p.push('grand écran sous le bandeau');if(s.height<innerHeight*.6)p.push('grand écran trop petit : '+Math.round(s.height)+' px');return p};

async function plateau(jeu,regie,taille){
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');await regie.selectOption('#gsize',taille);
  await regie.click('#pdraw');await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  await allumerEtTirer(jeu,regie);await avancerJusqua(jeu,()=>!G.draw,{quoi:'fin du tirage'});
}
async function ouvrir(env){
  const p=await ouvrirEcranEtRegie(env);await p.regie.setViewportSize({width:390,height:844});await p.jeu.setViewportSize({width:844,height:390});return p;
}
async function lancerDuel(jeu,regie){
  await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
  await avancerJusqua(jeu,()=>S&&S.started,{pas:500,quoi:'début du duel'});await regie.waitForSelector('#bok:not([disabled])');
}
// Mène le duel à sa fin, gagné par le joueur `g` (indice), puis revient au plateau.
async function gagner(jeu,regie,g){
  if(await jeu.evaluate(g=>S.pid[S.turn]===g,g)){await regie.click('#bok');await jeu.waitForFunction(g=>S.pid[S.turn]!==g,g)}
  await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{pas:2000,quoi:'fin du duel'});
}
const auPlateau=jeu=>avancerJusqua(jeu,()=>!document.getElementById('grid').hidden&&document.getElementById('game').hidden&&!G.hold&&!gAnimT,{pas:500,quoi:'retour au plateau'});

lancer('paysage',async env=>{
  const seul=await env.page('accueil');await seul.clock.install();
  await seul.goto(env.url+'index.html?mode=serieux');await seul.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  etape('accueil');
  await tient(seul,'accueil',['#hnoir','.hnqr','.hncode','.hmore']);
  await seul.close();

  let jeu,regie;
  for(const t of ['5x4','4']){
    ({jeu,regie}=await ouvrir(env));
    etape('plateau '+t);await plateau(jeu,regie,t);
    await tient(jeu,'plateau '+t,['#gboard','#gboard svg','#gdet'],()=>{const p=[];
      if(document.getElementById('gdet').offsetHeight<44)p.push('« Détails » trop petit');
      const s=document.querySelector('#gboard svg').getBoundingClientRect();if(s.height<innerHeight*.75)p.push('plateau trop petit : '+Math.round(s.height));
      const d=document.getElementById('gdet').getBoundingClientRect();for(const z of GV.zones.map(z=>(z.el||z.z||z)).filter(z=>z.getBoundingClientRect)){const b=z.getBoundingClientRect();if(b.right>d.left&&b.left<d.right&&b.bottom>d.top&&b.top<d.bottom){p.push('« Détails » sur une case');break}}
      return p});
    await reveiller(jeu);await jeu.click('#gdet');await tient(jeu,'détails '+t,['#gdetails','#gdet']);await reveiller(jeu);await jeu.click('#gdet');
    if(t==='5x4'){await jeu.close();await regie.close()};
  }
  etape('duel : attente');
  await regie.locator('#rgrid [data-f^="sel"]').first().click();await regie.waitForSelector('#rgrid [data-f="duel"]');await regie.click('#rgrid [data-f="duel"]');
  await regie.waitForSelector('#rgo:not([hidden])');await jeu.clock.runFor(3000);await pause(100);
  await tient(jeu,'attente du duel',['.dscreen','.dband','.dlogo'],bandeau);
  await regie.click('#rgo');await avancerJusqua(jeu,()=>/\bph-cd\b/.test(document.getElementById('game').className),{pas:200,quoi:'compte à rebours'});
  await tient(jeu,'compte à rebours',['.dscreen','.dband'],contenu('.dcd'));
  await avancerJusqua(jeu,()=>S.started,{pas:500,quoi:'début du duel'});
  etape('duel : élément');
  await tient(jeu,'duel',['.dscreen','.dband','#card'],bandeau);
  etape('toutes les cartes');
  for(const [w,h] of TAILLES){
    await jeu.setViewportSize({width:w,height:h});await pause(80);
    const r=await jeu.evaluate(()=>{const el=document.getElementById('card'),pb=[];let n=0;
      for(const k of Object.keys(DATA)){const d=DATA[k],t=d.type;if(d.perso||t==='photo'||t==='emoji'||t==='silhouette')continue;
        for(const it of d.items){n++;const mot=it[1].split('|')[0],disp=t==='indices'?it[3].clues.join('\n'):t==='assoc'?it[3].aso:t==='envers'?it[3].env:t==='trous'?SLC_PERSO.masque(mot,it[2]):SLC_PERSO.melange(mot,it[2]);
          paintCard(el,t,disp,null,consigneDe(d),d.affichage);const b=el.firstElementChild;
          if(b.offsetHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)pb.push(k+' : '+disp.replace(/\n/g,' / ')+' ('+b.offsetHeight+' px pour '+el.clientHeight+')')}}
      // Onglet : aucun nom de catégorie coupé.
      for(const k of Object.keys(DATA)){if(DATA[k].perso)continue;bandCat(DATA[k].label);bandFit();const e=document.getElementById('dcat');if(e.scrollWidth>e.clientWidth)pb.push('onglet coupé : '+DATA[k].label)}
      return{n,pb}});
    attendu(r.n>5000,'Trop peu d’éléments vérifiés : '+r.n);
    attendu(!r.pb.length,r.pb.length+' élément(s) débordent en '+w+'×'+h+' : '+r.pb.slice(0,5).join(' | '));
  }
  etape('fin du duel');
  await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{pas:2000,quoi:'fin du duel'});
  await tient(jeu,'fin du duel',['.dscreen','.dband'],contenu('#end'));
  await jeu.close();await regie.close();

  etape('finale (2×2)');
  ({jeu,regie}=await ouvrir(env));
  await plateau(jeu,regie,'2');
  while(await jeu.evaluate(()=>!G.fin)){
    await regie.waitForSelector('#rgrid:not([hidden]) [data-f^="sel"]');
    await regie.locator('#rgrid [data-f^="sel"]').first().click();await regie.waitForSelector('#rgrid [data-f="duel"]');await regie.click('#rgrid [data-f="duel"]');
    await lancerDuel(jeu,regie);await gagner(jeu,regie,await jeu.evaluate(()=>S.pid[0]));await auPlateau(jeu);
  }
  await avancerJusqua(jeu,()=>G.fin.libre,{pas:250,max:14000,quoi:'grand écran de la finale'});
  await tient(jeu,'écran de la finale',['.gfinc'],contenu('.gfinc'));
  const a=await jeu.evaluate(()=>G.fin.a);
  await regie.click('#rgrid [data-f="ford0"]');await jeu.waitForFunction(()=>G.fin.ph==='pret');
  await tient(jeu,'écran de la manche 1',['.gfinc','#gboard svg'],contenu('.gfinc'));
  for(let m=1;m<3;m++){
    await regie.waitForSelector('#rgrid [data-f="fman"]');await regie.click('#rgrid [data-f="fman"]');
    await lancerDuel(jeu,regie);if(m===1)await tient(jeu,'duel de la finale',['.dscreen','.dband'],bandeau);
    await gagner(jeu,regie,a);if(m===1)await auPlateau(jeu);
  }
  etape('sacre');
  await avancerJusqua(jeu,()=>{const e=document.querySelector('.gsacrec');return!!e&&+getComputedStyle(e).opacity>.95},{pas:500,quoi:'carton du sacre'});
  await tient(jeu,'sacre',['.gsacrec'],contenu('.gsacrec'));

  etape('témoin : TV inchangée');
  await jeu.setViewportSize({width:1920,height:1080});
  attendu(await jeu.evaluate(()=>!getComputedStyle(document.documentElement).getPropertyValue('--hu')&&!PAYSAGE.matches),'Règles du paysage actives en 1920×1080');
},{delai:400000,finale:true});
