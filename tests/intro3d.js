/* Test de l'intro « Allumage » en 3D (story 14.8).
   Lancer depuis la racine du dépôt :   node tests/intro3d.js

   Vérifie, avec la 3D (WebGL logiciel ici) :
   - l'intro est dessinée en 3D (SLC_INTRO.en3d) : canvas #scene3d affiché par-dessus le jeu (html.slc3d-intro), sous les
     boutons « Son » et « Passer l'intro » ; rendu du plateau en pause (SLC3D.introActive) ; aucun calque v1 ;
   - les 24 photos (20 candidats, 4 de la famille), les 4 poses de l'animateur (sans tête), sa main et le logo sont demandés avec ?v= ;
   - au fil du temps (SLC_INTRO.t) : tout est éteint avant le coup d'entrée (1,56 s) ; tous les personnages sont allumés
     après le dernier rang ; la pose de l'animateur suit les coups (menton, bras ouvert, il pointe, il présente) et la face du carreau
     qui lui sert de tête aussi (story 14.11 : fissure à 12,15 et 12,55 s, « oups » à 12,85 s) ; le logo
     est allumé après le coup final (16,06 s) ;
   - « Passer l'intro » : canvas rendu au plateau, scène de l'intro libérée ;
   - une photo 3D manquante : intro v1 (53 calques), sans erreur.
   Sans 3D, l'intro v1 reste celle de tests/intro.js. Durée : ~1 min. */
const {lancer,pause}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
// Pose attendue de l'animateur au temps t (host-1 menton, 2 bras ouvert, 4 pointe le public, 3 présente l'écran).
const teteA=t=>t>=12.85?5:t>=12.55?31:t>=12.15?30:poseA(t);
const poseA=t=>t>=11.81?3:t>=10.81?4:t>=10.05?2:1;

lancer('intro3d',async env=>{
  const p=await env.page('écran');
  await p.goto(env.url+'index.html?mode=funky&3d=1');
  await p.waitForFunction(()=>window.SLC3D&&(SLC3D.pret||SLC3D.raison!=='en attente'),null,{timeout:20000});
  attendu(await p.evaluate(()=>SLC3D.pret&&!!SLC3D.intro),'3D attendue, avec SLC3D.intro');
  env.requetes.length=0;
  await p.evaluate(()=>SLC_INTRO.start());
  await p.waitForSelector('.slci.slci-ready',{timeout:30000});
  const e0=await p.evaluate(()=>{const c=document.getElementById('scene3d'),cs=getComputedStyle(c),ctrl=document.querySelector('.slci-ctrl');
    return{en3d:SLC_INTRO.en3d,cl:document.documentElement.classList.contains('slc3d-intro'),pause:SLC3D.introActive,
      vu:cs.display!=='none',zc:+cs.zIndex,zi:+getComputedStyle(document.querySelector('.slci')).zIndex,
      dessus:(()=>{const r=ctrl.querySelector('.slci-skip').getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return el&&el.classList.contains('slci-skip')})(),
      calques:document.querySelectorAll('.slci img').length,etat:SLC3D.intro.etat()}});
  attendu(e0.en3d&&e0.cl&&e0.pause,'Intro 3D attendue : '+JSON.stringify(e0));
  attendu(e0.vu&&e0.zc<e0.zi,'Canvas de l’intro : affiché, sous le calque des boutons ('+JSON.stringify(e0)+')');
  attendu(e0.dessus,'« Passer l’intro » doit rester cliquable par-dessus la 3D');
  attendu(e0.calques===0,'Aucun calque v1 attendu en 3D ('+e0.calques+')');
  attendu(e0.etat&&e0.etat.cartes===24,'24 personnages attendus : '+JSON.stringify(e0.etat));
  const version=await p.getAttribute('meta[name="slc-version"]','content');
  const dem=env.requetes.map(r=>r.split('?')).filter(([f])=>/^assets\/intro3?d?\//.test(f));
  const vu=n=>dem.some(([f,q])=>f===n&&q==='v='+version);
  const voulus=[...Array(20)].map((_,i)=>'assets/intro3d/perso-'+String(i+1).padStart(2,'0')+'.webp')
    .concat(['ben','emi','kt','oli'].map(n=>'assets/intro3d/famille-'+n+'.webp'),[1,2,3,4,'1-main'].map(k=>'assets/intro3d/hote-'+k+'.webp'),['assets/intro/logo.webp']);
  const manque=voulus.filter(n=>!vu(n));
  attendu(!manque.length,'Images de l’intro 3D non demandées avec ?v='+version+' : '+manque.join(', '));

  // Échantillons pris au fil de l'intro : chaque état est comparé à ce qu'attend son temps t.
  const releve=()=>p.evaluate(()=>({t:SLC_INTRO.t,...SLC3D.intro.etat()}));
  const quand=s=>p.waitForFunction(s=>SLC_INTRO.t>=s,s,{timeout:(s+20)*1000,polling:100});
  let e=await releve();
  if(e.t<1.4)attendu(e.lum.every(l=>l<.05),'Avant le coup d’entrée, tout doit être éteint ('+e.t.toFixed(2)+' s)');
  let poses=new Set(),tetes=new Set(),logoVu=false,allumes=0;
  while(e.t<16.8){
    await pause(120);e=await releve();
    if(e.t>5.5&&e.t<13.9){attendu(e.lum.every(l=>l>.5),'À '+e.t.toFixed(2)+' s, tous les personnages doivent être allumés : '+e.lum.map(l=>l.toFixed(2)).join(' '));allumes++}
    if(e.t>=9.1&&e.t<12.1){attendu(e.pose===poseA(e.t),'À '+e.t.toFixed(2)+' s, pose '+poseA(e.t)+' attendue, pas '+e.pose);poses.add(e.pose)}
    if(e.t>=9.1&&e.t<13.8){attendu(e.tete===teteA(e.t),'À '+e.t.toFixed(2)+' s, face '+teteA(e.t)+' du carreau attendue, pas '+e.tete);tetes.add(e.tete)}
    if(e.t>=16.2&&e.t<19.5){attendu(e.logo>.95,'À '+e.t.toFixed(2)+' s, logo allumé attendu ('+e.logo+')');logoVu=true}
  }
  attendu(allumes>0&&logoVu,'Relevés manquants (rangs allumés : '+allumes+', logo : '+logoVu+')');
  attendu(poses.size>=3,'Changements de pose de l’animateur non vus : '+[...poses].join(', '));

  attendu(tetes.has(5),'Tête fissurée non vue : '+[...tetes].join(', '));

  // Passer l'intro : le canvas revient au plateau, la scène de l'intro est libérée.
  await p.click('.slci-skip');
  await p.waitForFunction(()=>window.SLC_INTRO_DONE&&!document.querySelector('.slci'),null,{timeout:5000});
  const f=await p.evaluate(()=>({cl:document.documentElement.classList.contains('slc3d-intro'),pause:SLC3D.introActive,etat:SLC3D.intro.etat()}));
  attendu(!f.cl&&!f.pause&&f.etat===null,'Après l’intro : '+JSON.stringify(f));
  await p.close();

  // Photo 3D manquante : retour à l'intro v1.
  await env.contexte.route(u=>u.pathname.endsWith('/assets/intro3d/perso-05.webp'),r=>r.fulfill({status:404,body:''}));
  const q=await env.page('repli');
  await q.goto(env.url+'index.html?mode=funky&3d=1');
  await q.waitForFunction(()=>window.SLC3D&&SLC3D.pret,null,{timeout:20000});
  await q.evaluate(()=>SLC_INTRO.start());
  await q.waitForSelector('.slci.slci-ready',{timeout:30000});
  const r=await q.evaluate(()=>({en3d:SLC_INTRO.en3d,cl:document.documentElement.classList.contains('slc3d-intro'),calques:document.querySelectorAll('.slci img').length,etat:SLC3D.intro.etat()}));
  attendu(!r.en3d&&!r.cl&&r.calques===53&&r.etat===null,'Photo manquante : intro v1 attendue ('+JSON.stringify(r)+')');
  // L'image manquante est la seule erreur attendue (ressource 404 dans la console).
  env.erreurs.splice(0,env.erreurs.length,...env.erreurs.filter(m=>!/404|Failed to load resource/.test(m)));
  await q.close();
},{avec3d:true,delai:240000});
