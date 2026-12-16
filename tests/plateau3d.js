/* Test du plateau en 3D (stories 14.2 et 14.3). Écran en 960×540 (le rendu 3D est logiciel dans les tests : petite fenêtre).
   Lancer depuis la racine du dépôt :   node tests/plateau3d.js

   Vérifie, sur une grille 4×4 lancée depuis la régie, avec la 3D active :
   - le canvas #scene3d n'apparaît que sur le plateau (html.slc3d-grid), le plateau SVG y est gardé mais invisible et ne
     reçoit plus les clics, le décor CSS de la v1 (ciel, sol quadrillé) est masqué ;
   - 16 dalles ; chacune prend la couleur de sa zone SVG (après les transitions) ;
   - une ligne blanche par bord marqué fr ou bd dans le SVG, et rien d'autre ;
   - une étiquette par nom affiché dans le SVG ;
   - un clic sur le canvas, à l'endroit d'une case adversaire, la choisit (G.sel), comme un clic sur la zone SVG ;
   - le focus clavier sur une zone ciblable est montré sur sa dalle ;
   - capture : les dalles prises passent à la couleur du gagnant ;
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
  attendu(await jeu.evaluate(()=>G.sel),'Clic sur la dalle sans effet (case '+cible.i+')');
  attendu(await jeu.evaluate(o=>G.sel===o,cible.o),'Mauvais adversaire choisi');

  etape('focus clavier');
  await jeu.keyboard.press('Shift');await jeu.evaluate(()=>document.querySelector('#gboard path.gz.t').focus());await pause(150);
  const foc=await jeu.evaluate(()=>{const i=+document.activeElement.getAttribute('data-i'),d=SLC3D.plateau.dalles()[i],f=SLC3D.plateau.focus();return!!f&&f.x===d.position.x&&f.z===d.position.z});
  attendu(foc,'Focus clavier non montré sur la dalle');

  etape('capture');
  const avant=await jeu.evaluate(()=>{const o=G.sel;return G.cells.map((c,i)=>c.owner===o?i:-1).filter(i=>i>=0)});
  await jeu.evaluate(()=>{S={winP:G.ch,loseP:G.sel,goldUse:[]};gridAfterDuel()});
  // Zoom de retour (1,8 s) puis vague case par case (au plus 260 ms par case de distance + 700 ms).
  for(let k=0;k<40;k++){await jeu.clock.runFor(250);await pause(15)}
  await pause(400);
  e=await ecarts(jeu);attendu(!e.length,'Après la capture, dalles différentes des zones : '+e.join(', '));
  const prises=await jeu.evaluate(a=>a.map(i=>G.cells[i].owner),avant);
  attendu(prises.every(o=>o===prises[0]),'Cases du perdant pas toutes reprises : '+JSON.stringify(prises));

  etape('retour à l’accueil');
  await jeu.evaluate(()=>show('home'));await pause(150);
  attendu(await jeu.evaluate(()=>getComputedStyle(document.getElementById('scene3d')).display==='none'),'Canvas encore affiché hors du plateau');
},{avec3d:true,largeur:960,hauteur:540,delai:480000});
