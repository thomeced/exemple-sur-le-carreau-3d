/* Test du plateau en 3D (stories 14.2 à 14.4). Écran en 960×540 (le rendu 3D est logiciel dans les tests : petite fenêtre).
   Lancer depuis la racine du dépôt :   node tests/plateau3d.js

   Vérifie, sur une grille 4×4 lancée depuis la régie, avec la 3D active :
   - le canvas #scene3d n'apparaît que sur le plateau (html.slc3d-grid), le plateau SVG y est gardé mais invisible et ne
     reçoit plus les clics, le décor CSS de la v1 (ciel, sol quadrillé) est masqué ;
   - 16 dalles ; chacune prend la couleur de sa zone SVG (après les transitions) ;
   - une ligne blanche par bord marqué fr ou bd dans le SVG, et rien d'autre ;
   - une étiquette par nom affiché dans le SVG ;
   - un clic sur le canvas, à l'endroit d'une case adversaire, la choisit (G.sel), comme un clic sur la zone SVG ;
   - le focus clavier sur une zone ciblable est montré sur sa dalle ;
   - story 14.4 : capture par une vague dessinée sur les dalles (zones SVG inchangées pendant la vague), dalles prises à la
     couleur du gagnant, nom du perdant effacé, nom du gagnant centré sur son territoire ; gain de la case d'or (reflet
     doré, salle dorée, territoire doré) ; mise en jeu (+5 s) ;
   - story 14.5 : sacre en 3D (dernière vague de 3,7 s avec la musique dès 9 s du générique, pénombre, caméra jusqu'au
     grand écran, carton sur l'écran, salle qui reste dorée), arrêté par « Nouvelle partie » ;
   - retour à l'accueil : canvas masqué ;
   - story 14.3 (horloge pas à pas) : allumage d'environ 10 s (salle éteinte, liseré tracé, rangs qui s'allument par un éclair, plateau plat, de l'avant
     vers le fond, cascade des lumières puis logo), vue des gradins ; tirage : glissement vers la vue Grille avant le
     clignotement, salle baissée, cases du joueur tiré qui pulsent, vue Grille gardée ensuite.
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

// Compare chaque dalle à sa zone SVG (couleur de la dalle divisée par l'assombrissement du rang du fond).
const ecarts=jeu=>jeu.evaluate(()=>{const d=SLC3D.plateau.dalles(),z=[...document.querySelectorAll('#gboard path.gz')],c=new SLC3D.THREE.Color(),out=[];
  z.forEach((e,i)=>{c.set(e.getAttribute('fill'));const m=d[i].material.color.clone().multiplyScalar(1/d[i].userData.fond);
    if(Math.abs(m.r-c.r)+Math.abs(m.g-c.g)+Math.abs(m.b-c.b)>.02)out.push(i+':'+e.getAttribute('fill')+'≠#'+m.getHexString())});return out});

lancer('plateau3d',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.waitForFunction(()=>window.SLC3D&&(SLC3D.pret||SLC3D.raison!=='en attente'),null,{timeout:15000});
  attendu(await jeu.evaluate(()=>SLC3D.pret&&!!SLC3D.plateau),'3D attendue : '+await jeu.evaluate(()=>SLC3D.raison));
  attendu(await jeu.evaluate(()=>!document.documentElement.classList.contains('slc3d-grid')&&getComputedStyle(document.getElementById('scene3d')).display==='none'),'Canvas affiché sur l’accueil');

  etape('lancement d’une grille 4×4');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');await regie.selectOption('#gsize','4');
  await jeu.clock.pauseAt(await jeu.evaluate(()=>Date.now()+500));
  await regie.click('#pdraw');await regie.click('#gosubmit');
  await jeu.clock.runFor(600);

  etape('allumage en 3D (story 14.3) : environ 10 s');
  const etat3d=()=>jeu.evaluate(()=>({...SLC3D.plateau.etat(),lit:G.lit,trace0:G.litTrace,rangs:G.litRows||0}));
  const suivre=async(fin,ms=150,max=200)=>{for(let k=0;k<max;k++){const e=await etat3d();if(fin(e))return e;await jeu.clock.runFor(ms);await pause(10)}return etat3d()};
  let e3=await suivre(e=>e.trace0&&e.trace>0&&e.trace<1);
  attendu(e3.lit===false&&e3.niv===0&&e3.vue==='gradins','Liseré en cours de tracé, salle éteinte, vue des gradins : '+JSON.stringify(e3));
  e3=await suivre(e=>e.rangs>=1&&e.rangs<4);
  attendu(e3.trace===1&&e3.niv===0,'Rangs qui s’allument, salle encore éteinte : '+JSON.stringify(e3));
  await jeu.clock.runFor(120);await pause(30);
  const montee=await jeu.evaluate(()=>{const d=SLC3D.plateau.dalles(),n=x=>(x.userData.f||'').toLowerCase()===GC.dark.toLowerCase();
    return d.slice(12).every(x=>!n(x))&&d.slice(0,4).every(n)&&d.slice(12).some(x=>x.material.emissiveIntensity>.1)&&d.every(x=>x.position.y===0)&&SLC3D.plateau.lignes().some(t=>t.pale)});
  attendu(montee,'Premier rang allumé (éclair, plateau plat), fond encore éteint aux bords pâles');
  e3=await suivre(e=>e.rangs>=4&&e.niv>0&&e.niv<1);
  attendu(e3.lit===false,'Cascade des lumières pendant l’allumage : '+JSON.stringify(e3));
  e3=await suivre(e=>e.lit==='attente');
  await jeu.clock.runFor(1500);await pause(50);e3=await etat3d();
  attendu(e3.niv===1&&e3.logo===1&&e3.vue==='gradins','Plateau allumé, salle et logo allumés : '+JSON.stringify(e3));

  etape('tirage en vue Grille');
  await regie.waitForSelector('#rtirage:not([disabled])');await regie.click('#rtirage');
  await jeu.waitForFunction(()=>G.draw&&G.drawOpen);
  await jeu.clock.runFor(300);await pause(50);
  e3=await etat3d();attendu(e3.vue==='grille'&&e3.glisse,'La caméra ne part pas vers la vue Grille : '+JSON.stringify(e3));
  const fixes=await jeu.evaluate(()=>[...document.querySelectorAll('#gboard path.gz')].map(z=>z.getAttribute('fill')).join());
  await jeu.clock.runFor(900);await pause(50);
  attendu(await jeu.evaluate(f=>[...document.querySelectorAll('#gboard path.gz')].map(z=>z.getAttribute('fill')).join()===f,fixes),'Le clignotement commence avant la fin du glissement de caméra');
  await jeu.clock.runFor(1200);await pause(50);
  e3=await etat3d();attendu(!e3.glisse&&e3.tamis<1,'Vue Grille atteinte, salle baissée pendant le tirage : '+JSON.stringify(e3));
  e3=await suivre(e=>false,200,1);
  for(let k=0;k<80&&!(await jeu.evaluate(()=>!!document.querySelector('#gboard path.gz.pick')));k++){await jeu.clock.runFor(150);await pause(10)}
  await jeu.clock.runFor(500);await pause(50);
  let tiree={n:0,pulse:false};for(let k=0;k<6&&!tiree.pulse;k++){tiree=await jeu.evaluate(()=>{const z=[...document.querySelectorAll('#gboard path.gz.pick')].map(z=>+z.getAttribute('data-i')),d=SLC3D.plateau.dalles();return{n:z.length,pulse:z.some(i=>d[i].material.emissiveIntensity>.07),plat:d.every(x=>x.position.y===0)}});if(!tiree.pulse){await jeu.clock.runFor(60);await pause(20)}}
  attendu(tiree.n>0&&tiree.pulse&&tiree.plat,'Cases du joueur tiré qui pulsent, plateau plat : '+JSON.stringify(tiree));
  // Fin du tirage : horloge avancée.
  for(let k=0;k<120&&!(await jeu.evaluate(()=>!G.draw&&G.ch!=null&&G.lit===true));k++){await jeu.clock.runFor(200);await pause(15)}
  e3=await etat3d();attendu(e3.vue==='grille','On reste en vue Grille après le tirage : '+JSON.stringify(e3));
  await jeu.clock.resume();
  attendu(await jeu.evaluate(()=>!G.draw),'Le tirage ne se termine pas');
  await jeu.clock.runFor(1000);await pause(200);

  const etat=await jeu.evaluate(()=>{const h=document.documentElement,svg=document.querySelector('#gboard svg'),cs=getComputedStyle(svg);
    return{classe:h.classList.contains('slc3d-grid'),canvas:getComputedStyle(document.getElementById('scene3d')).display,op:cs.opacity,clic:cs.pointerEvents,
      ciel:getComputedStyle(document.body,'::after').display,dalles:SLC3D.plateau.dalles().length}});
  attendu(etat.classe&&etat.canvas==='block'&&etat.op==='0'&&etat.clic==='none'&&etat.ciel==='none'&&etat.dalles===16,'Plateau 3D affiché : '+JSON.stringify(etat));

  etape('couleurs, lignes et étiquettes recopiées');
  let e=await ecarts(jeu);attendu(!e.length,'Dalles différentes des zones SVG : '+e.join(', '));
  const lg=await jeu.evaluate(()=>{const L=SLC3D.plateau.lignes();let faux=0,vus=0;GV.E.forEach((x,k)=>{const v=/\b(fr|bd)\b/.test(x.el.getAttribute('class'));if(v)vus++;if(L[k].visible!==v)faux++});return{faux,vus,n:L.length,e:GV.E.length}});
  attendu(lg.n===lg.e&&lg.faux===0&&lg.vus>=16,'Lignes blanches : '+JSON.stringify(lg));
  const et=await jeu.evaluate(()=>({svg:document.querySelectorAll('#gboard text.gl').length,d3:SLC3D.plateau.etiquettes().size}));
  attendu(et.svg===16&&et.d3===16,'Étiquettes : '+JSON.stringify(et));

  etape('clic sur une case adversaire');
  const cible=await jeu.evaluate(()=>{const z=document.querySelector('#gboard path.gz.t');if(!z)return null;const i=+z.getAttribute('data-i'),d=SLC3D.plateau.dalles()[i];
    d.updateMatrixWorld();const p=d.getWorldPosition(new SLC3D.THREE.Vector3()).project(SLC3D.plateau.camera);return{i,o:G.cells[i].owner,x:(p.x+1)/2*innerWidth,y:(1-p.y)/2*innerHeight}});
  attendu(cible,'Aucune case adversaire');
  await jeu.mouse.click(cible.x,cible.y);await pause(200);
  attendu(await jeu.evaluate(()=>G.sel!=null),'Clic sur la dalle sans effet (case '+cible.i+')');
  attendu(await jeu.evaluate(o=>G.sel===o,cible.o),'Mauvais adversaire choisi');

  etape('focus clavier');
  await jeu.keyboard.press('Shift');await jeu.evaluate(()=>document.querySelector('#gboard path.gz.t').focus());await pause(150);
  const foc=await jeu.evaluate(()=>{const i=+document.activeElement.getAttribute('data-i'),d=SLC3D.plateau.dalles()[i],f=SLC3D.plateau.focus();return!!f&&f.x===d.position.x&&f.z===d.position.z});
  attendu(foc,'Focus clavier non montré sur la dalle');

  etape('capture en 3D (story 14.4) : vague sur les dalles, nom centré');
  const capturer=async()=>{
    const avant=await jeu.evaluate(()=>{const o=G.sel;return{cells:G.cells.map((c,i)=>c.owner===o?i:-1).filter(i=>i>=0),old:o,w:G.ch,
      fills:[...document.querySelectorAll('#gboard path.gz')].map(z=>z.getAttribute('fill'))}});
    await jeu.evaluate(()=>{S={winP:G.ch,loseP:G.sel,goldUse:[]};gridAfterDuel()});
    for(let k=0;k<60&&!(await jeu.evaluate(()=>!!G.vague));k++){await jeu.clock.runFor(100);await pause(10)}
    attendu(await jeu.evaluate(()=>!!G.vague),'La vague 3D ne démarre pas');
    await jeu.clock.runFor(900);await pause(60);
    const mi=await jeu.evaluate(a=>{const e=SLC3D.plateau.etat(),z=[...document.querySelectorAll('#gboard path.gz')];
      return{r:e.vague,svg:a.cells.every(i=>z[i].getAttribute('fill')!==G.vague.col),plat:SLC3D.plateau.dalles().every(d=>d.position.y===0)}},avant);
    attendu(mi.r>0&&mi.svg&&mi.plat,'Vague en cours sur les dalles, zones SVG encore à l’ancienne couleur, plateau plat : '+JSON.stringify(mi));
    [avant.uuid,avant.fxT]=await jeu.evaluate(w=>{const m=SLC3D.plateau.etiquettes().get(w);return m?[m.uuid,m.userData.fxT||0]:[]},avant.w);
    /* Correctif du 18/12 : le nom du perdant, une fois effacé par le front de la vague, ne réapparaît plus (avant, il revenait
       un quart de seconde à la fin de la vague). On suit son opacité jusqu'à sa disparition. */
    await jeu.evaluate(a=>{const W=window;W.__suivi={vu0:false,max:0};W.__suiviT=setInterval(()=>{const m=SLC3D.plateau.etiquettes().get(a)||[...SLC3D.plateau.sortants()].find(x=>x.userData.i===a);
      const o=m&&m.visible?m.material.opacity:0;if(o<.02)W.__suivi.vu0=true;else if(W.__suivi.vu0)W.__suivi.max=Math.max(W.__suivi.max,o)},40)},avant.old);
    for(let k=0;k<40&&(await jeu.evaluate(()=>!!G.vague));k++){await jeu.clock.runFor(150);await pause(10)}
    // Correctif du 18/12 : le nom du gagnant passe à son nouveau centre par un fondu (0,3 s + 0,4 s), sans saut.
    avant.fondu=await jeu.evaluate(([w,t])=>{const m=SLC3D.plateau.etiquettes().get(w);return!!m&&(m.userData.fxT||0)>t},[avant.w,avant.fxT]); // fondu lancé après la vague (son temps réel ne se rattrape pas ici)
    await jeu.clock.runFor(1000);await pause(150);
    avant.remonte=await jeu.evaluate(()=>{clearInterval(window.__suiviT);return window.__suivi.max});
    return avant;
  };
  const avant=await capturer();
  e=await ecarts(jeu);attendu(!e.length,'Après la capture, dalles différentes des zones : '+e.join(', '));
  const apres=await jeu.evaluate(a=>{const m=SLC3D.plateau.etiquettes(),w=m.get(a.w),o=SLC3D.plateau.dalles()[a.w].position;
    return{prises:a.cells.every(i=>G.cells[i].owner===a.w),perdant:m.has(a.old),vague:SLC3D.plateau.etat().vague,
      centre:!!w&&w.position.distanceTo(w.userData.cible)<1e-6&&Math.hypot(w.position.x-o.x,w.position.z-o.z)>.1,op:w&&w.material.opacity}},avant);
  attendu(apres.prises&&!apres.perdant&&apres.vague===0&&apres.centre&&apres.op===1,'Après la vague : '+JSON.stringify(apres));
  attendu(avant.remonte<.05,'Le nom du perdant réapparaît après la vague (opacité '+avant.remonte+')');
  const garde=await jeu.evaluate(w=>{const m=SLC3D.plateau.etiquettes().get(w);return m&&m.uuid},avant.w);
  attendu(garde===avant.uuid&&avant.fondu,'Nom du gagnant recréé d’un coup au lieu d’un fondu : '+JSON.stringify({garde:garde===avant.uuid,fondu:avant.fondu}));

  etape('case d’or : gain, reflet doré, salle dorée, puis mise en jeu (+5 s)');
  const choisir=async()=>{const ok=await jeu.evaluate(()=>{const z=document.querySelector('#gboard path.gz.t');if(!z)return false;z.dispatchEvent(new MouseEvent('click',{bubbles:true}));return G.sel!=null});
    attendu(ok,'Aucun adversaire à choisir');};
  await choisir();
  await jeu.evaluate(()=>{G.players[G.ch].streak=GOLD_STREAK-1});
  const av2=await capturer();
  const gain=await jeu.evaluate(()=>({...SLC3D.plateau.etat(),or3:G.players[G.ch].gold}));
  attendu(gain.or3&&(gain.gain||gain.or>0),'Gain de la case d’or non montré en 3D : '+JSON.stringify(gain));
  for(let k=0;k<30&&(await jeu.evaluate(()=>SLC3D.plateau.etat().gain));k++){await jeu.clock.runFor(200);await pause(10)}
  await jeu.clock.runFor(600);await pause(100);
  e=await ecarts(jeu);attendu(!e.length,'Après le gain, dalles différentes des zones : '+e.join(', '));
  attendu(await jeu.evaluate(w=>G.cells.every((c,i)=>c.owner!==w||SLC3D.plateau.dalles()[i].material.userData.gold.value===1)&&SLC3D.plateau.etat().or===0,av2.w),'Territoire doré non marqué ou salle encore dorée');
  await choisir();
  await jeu.evaluate(()=>{G.use.add(G.ch);gridRender()});
  await jeu.clock.runFor(400);await pause(80);
  const plus=await jeu.evaluate(()=>SLC3D.plateau.etat());
  attendu(plus.plus&&plus.or>0,'Mise en jeu (+5 s) non montrée : '+JSON.stringify(plus));
  await jeu.clock.runFor(2200);await pause(80);
  attendu(await jeu.evaluate(()=>!SLC3D.plateau.etat().plus),'« +5 s » encore affiché');

  etape('vue Duel (story 14.6) : survol vers le grand écran, animateur qui sort, duel posé sur l’écran, retour puis vague');
  // L'adversaire est déjà choisi à l'étape précédente (case d'or mise en jeu).
  if(!(await jeu.evaluate(()=>G.sel!=null)))await choisir();
  // Correctif du 18/12 (flashs du bandeau) : au passage vers le duel, bandeau et écran restent à 0, sans transition.
  const flash=await jeu.evaluate(async()=>{startGridDuel();await Promise.resolve();/* après les observateurs (microtâches) */const o=[];for(const q of ['#game .dband','#game .dscreen']){const c=getComputedStyle(document.querySelector(q));o.push(+c.opacity,c.transitionDuration)}return o});
  attendu(flash[0]===0&&flash[2]===0&&flash[1]==='0s'&&flash[3]==='0s','Bandeau ou écran visible au passage vers le duel : '+JSON.stringify(flash));
  await jeu.clock.runFor(1500);await pause(60);
  let du=await jeu.evaluate(()=>({...SLC3D.plateau.etat(),cls:document.documentElement.className}));
  attendu(du.vue==='duel'&&du.glisse&&/slc3d-duel/.test(du.cls)&&!/slc3d-pose/.test(du.cls)&&du.anim.vu&&du.anim.x===0,'Départ vers la vue Duel : '+JSON.stringify(du));
  for(let k=0;k<30&&(await jeu.evaluate(()=>SLC3D.plateau.etat().glisse));k++){await jeu.clock.runFor(200);await pause(10)}
  await jeu.clock.runFor(3000);await pause(80);
  du=await jeu.evaluate(()=>{const e=SLC3D.plateau.etat(),r=document.querySelector('#game .dscreen').getBoundingClientRect(),c=getComputedStyle(document.querySelector('#game .dscreen'));
    return{...e,pose:document.documentElement.classList.contains('slc3d-pose'),canvas:getComputedStyle(document.getElementById('scene3d')).display,r:{l:r.left,t:r.top,w:r.width,h:r.height},pos:c.position,ratio:r.width/innerWidth,ih:innerHeight}});
  attendu(du.pose&&!du.glisse&&du.canvas==='block'&&du.pos==='fixed'&&du.ratio>.45&&du.ratio<.7&&du.r.t>0&&du.r.t+du.r.h<du.ih*.9&&du.anim.vu&&du.anim.x===0&&du.tamis<.5,'Vue Duel (animateur encore à sa console, salle tamisée) : '+JSON.stringify(du));
  attendu(du.logo>.9,'Logo du grand écran absent pendant l’attente : '+du.logo);
  await jeu.evaluate(()=>launch());await jeu.clock.runFor(4500);await pause(80);
  du=await jeu.evaluate(()=>({...SLC3D.plateau.etat(),run:/ph-run/.test(document.getElementById('game').className)}));
  attendu(du.run&&du.logo<.05&&!du.anim.vu,'Après le compte à rebours : logo effacé sous l’élément, animateur sorti : '+JSON.stringify(du));
  // Story 14.10 : zoom sur le grand écran (il remplit l'espace au-dessus du bandeau), salle au noir.
  du=await jeu.evaluate(()=>{const e=SLC3D.plateau.etat(),r=document.querySelector('#game .dscreen').getBoundingClientRect(),b=document.querySelector('#game .dband').getBoundingClientRect();
    return{zoom:e.zoom,ratio:r.width/innerWidth,t:r.top,bas:r.bottom,band:b.top,ih:innerHeight}});
  attendu(du.zoom===1&&du.ratio>.75&&du.t>0&&du.bas<du.band,'Zoom sur l’écran pendant le duel : '+JSON.stringify(du));
  /* Correctif du 18/12 : le texte de victoire reste 1,5 s, s'efface sur le logo (0,5 s), et seulement ensuite la caméra recule.
     L'ordre est noté dans la page même (le rendu logiciel d'ici décale les instants exacts). */
  await jeu.evaluate(()=>{const W=window;W.__ord={logo:false,recul:false,reculAvantLogo:false};
    W.__ordT=setInterval(()=>{const z=SLC3D.plateau.etat().zoom,cl=document.documentElement.classList.contains('slc3d-logo'),o=W.__ord;
      if(cl)o.logo=true;if(z<.999&&!o.recul){o.recul=true;if(!o.logo)o.reculAvantLogo=true}},20);S.t[S.turn]=0;finish()});
  for(let k=0;k<40&&!(await jeu.evaluate(()=>window.__ord.recul));k++){await jeu.clock.runFor(100);await pause(10)}
  const ord=await jeu.evaluate(()=>{clearInterval(window.__ordT);return window.__ord});
  attendu(ord.logo&&ord.recul&&!ord.reculAvantLogo,'Fin du duel : le logo doit revenir avant le recul de la caméra : '+JSON.stringify(ord));
  for(let k=0;k<40&&(await jeu.evaluate(()=>SLC3D.plateau.etat().zoom>0));k++){await jeu.clock.runFor(100);await pause(10)}
  await jeu.evaluate(()=>gridAfterDuel());await jeu.clock.runFor(400);await pause(60);
  du=await jeu.evaluate(()=>({...SLC3D.plateau.etat(),sort:document.getElementById('game').classList.contains('dsort3'),vagueG:!!G.vague}));
  attendu(du.vue==='grille'&&du.glisse&&du.sort&&!du.vagueG,'Retour : caméra vers la vue Grille, duel qui s’efface, vague pas encore partie : '+JSON.stringify(du));
  for(let k=0;k<40&&!(await jeu.evaluate(()=>!!G.vague));k++){await jeu.clock.runFor(200);await pause(10)}
  du=await jeu.evaluate(()=>({...SLC3D.plateau.etat(),game:document.getElementById('game').hidden,cls:document.documentElement.className}));
  attendu(!du.glisse&&du.game&&!/slc3d-duel/.test(du.cls)&&du.anim.vu&&du.anim.x===0,'Après le retour : '+JSON.stringify(du));
  for(let k=0;k<40&&(await jeu.evaluate(()=>!!G.vague));k++){await jeu.clock.runFor(200);await pause(10)}
  await jeu.clock.runFor(1000);await pause(80);
  e=await ecarts(jeu);attendu(!e.length,'Après le duel, dalles différentes des zones : '+e.join(', '));

  etape('sacre en 3D (story 14.5) : musique avec la dernière vague, caméra jusqu’au grand écran, carton sur l’écran');
  // Musique refusée : l'image suit alors l'horloge arrêtée du test, et non la lecture réelle du générique.
  await jeu.evaluate(()=>{HTMLMediaElement.prototype.play=function(){return Promise.reject(new Error('test'))}});
  await jeu.evaluate(()=>{
    G.sel=null;const a=G.ch,x=gfoes()[0];
    G.players.forEach((p,i)=>{if(i!==a&&i!==x){p.alive=false;p.gold=false}});
    G.cells.forEach(c=>{if(c.owner!==x)c.owner=a});G.sel=x;gridRender();
    S={winP:a,loseP:x,goldUse:[]};gridAfterDuel();
  });
  for(let k=0;k<80&&!(await jeu.evaluate(()=>!!G.vague));k++){await jeu.clock.runFor(100);await pause(10)}
  let sc=await jeu.evaluate(()=>({vague:!!G.vague,dur:G.vague&&G.vague.dur,sacre:!!SACRE,fait:G.sacreFait}));
  attendu(sc.vague&&sc.dur===3700&&sc.sacre&&sc.fait,'Le sacre ne part pas avec la dernière vague : '+JSON.stringify(sc));
  const t3=()=>jeu.evaluate(()=>({t:SACRE&&SACRE.t,...(SLC3D.plateau.etat().sacre||{}),vague:!!G.vague,carton2d:+getComputedStyle(document.getElementById('gsacrec')).opacity}));
  // Relevés tous les 100 ms d'horloge jusqu'à 17 s du générique, puis vérification de chaque phase.
  const rel=[];for(let k=0;k<400;k++){const r=await t3();rel.push(r);if(r.t>=17)break;await jeu.clock.runFor(100);await pause(6)}
  const vu=(nom,f)=>attendu(rel.some(f),nom+' : '+JSON.stringify(rel.map(r=>[+(r.t||0).toFixed(2),+(r.carton||0).toFixed(2),+(r.pen||0).toFixed(2),+(r.ecran||0).toFixed(2)])));
  vu('Début du sacre pendant la vague',r=>r.t<11&&r.vague&&r.carton===0&&r.ecran===0);
  vu('Pénombre et caméra en route',r=>!r.vague&&r.t>14&&r.t<16&&r.pen>.05&&r.ecran>0&&r.ecran<1);
  vu('Carton en fondu sur le grand écran (carton HTML transparent)',r=>r.carton>.2&&r.carton<.9&&r.carton2d===0);
  vu('Coup final : carton plein, caméra face à l’écran, salle dorée',r=>r.t>16.5&&r.carton===1&&r.ecran===1&&r.or>=.6&&r.pen<.05);
  await jeu.clock.runFor(6000);await pause(100);sc=await t3();
  attendu(sc.carton===1&&sc.or>=.6,'Après le sacre, carton et salle dorée gardés : '+JSON.stringify(sc));
  await jeu.evaluate(()=>gnouvelle());await jeu.clock.runFor(1200);await pause(80);
  attendu(await jeu.evaluate(()=>!SLC3D.plateau.etat().sacre),'Sacre 3D pas arrêté par « Nouvelle partie »');
  await jeu.clock.runFor(2500);await pause(150);

  etape('retour à l’accueil');
  await jeu.evaluate(()=>show('home'));await pause(150);
  attendu(await jeu.evaluate(()=>getComputedStyle(document.getElementById('scene3d')).display==='none'),'Canvas encore affiché hors du plateau');
},{avec3d:true,largeur:960,hauteur:540,delai:900000});
