/* Test du grand écran 3D pendant la finale (correctif du 29/12/2026). Écran en 960×540.
   Lancer depuis la racine du dépôt :   node tests/finale3d.js [dossier de captures]

   Grille 4×4 amenée directement à deux joueurs, puis bascule, manche 1, retour au plateau, manche 2 et sacre. Vérifie :
   - le grand écran ne change de taille qu'une fois, dans le noir et entre deux battements, puis garde cette taille
     jusqu'au bout (duels, zooms, retours et sacre compris) ;
   - le contenu HTML du duel tombe sur les quatre coins de l'écran 3D pendant tout le zoom, à 1,5 px près, et le texte
     grossit dans la même proportion que l'écran. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const DOS=process.argv[2];

lancer('finale3d',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.waitForFunction(()=>window.SLC3D&&(SLC3D.pret||SLC3D.raison!=='en attente'),null,{timeout:15000});
  attendu(await jeu.evaluate(()=>SLC3D.pret&&!!SLC3D.plateau),'3D attendue');
  // Rendu logiciel lent ici, inutile aux mesures : l'image n'est dessinée que pour les captures.
  await jeu.evaluate(()=>{const c=SLC3D.plateau.rendu,r=c.render.bind(c);window.__rendre=r;c.render=()=>{}});
  const photo=async n=>{if(!DOS)return;await jeu.evaluate(()=>{SLC3D.plateau.rendu.render=window.__rendre});await jeu.clock.runFor(150);await jeu.screenshot({path:DOS+'/'+n+'.png'});await jeu.evaluate(()=>{SLC3D.plateau.rendu.render=()=>{}})};
  // Avance par petits pas ; note la taille de l'écran et l'écart entre le contenu HTML et l'écran 3D.
  const tailles=[],ecarts=[],textes=[];
  const mesure=()=>jeu.evaluate(()=>{const e=SLC3D.plateau.ecran(),d=document.querySelector('#game .dscreen'),R=document.documentElement.classList,F=G&&G.fin;
    const o={k:+e.k.toFixed(4),t:F&&F.t0&&!F.tFin?performance.now()-F.t0:null,sal:SLC3D.plateau.finale().sal};
    if(R.contains('slc3d-pose')){const m=new DOMMatrix(getComputedStyle(d).transform),w=d.offsetWidth,h=d.offsetHeight;
      const c=[[0,h],[w,h],[w,0],[0,0]].map(([x,y])=>{const p=m.transformPoint(new DOMPoint(x,y));return[p.x/p.w,p.y/p.w]});
      o.ec=Math.max(...c.map(([x,y],i)=>Math.hypot(x-e.coins[i][0],y-e.coins[i][1])));
      const n=document.getElementById('dcdn');if(n&&n.offsetWidth){const r=n.parentElement.getBoundingClientRect();o.tx=r.height/(e.coins[0][1]-e.coins[3][1])}}
    return o});
  const avancer=async(ms,pas=200)=>{for(let t=0;t<ms;t+=pas){await jeu.clock.runFor(pas);await pause(15);const m=await mesure();tailles.push(m);if(m.ec!=null)ecarts.push(m.ec);if(m.tx)textes.push(m.tx)}};
  const jusqua=async(f,quoi,max=20000)=>{for(let t=0;t<max;t+=200){if(await jeu.evaluate(f))return;await avancer(200)}throw new Error('Toujours pas atteint : '+quoi)};

  etape('grille 4×4 amenée à deux joueurs');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');await regie.selectOption('#gsize','4');
  await jeu.clock.pauseAt(await jeu.evaluate(()=>Date.now()+500));
  await regie.click('#pdraw');await regie.click('#gosubmit');
  await jeu.clock.runFor(600);
  for(let k=0;k<100&&(await jeu.evaluate(()=>G.lit!=='attente'));k++){await jeu.clock.runFor(200);await pause(10)}
  await jeu.evaluate(()=>{G.lit=true;G.draw=null;G.ch=0;G.cells.forEach((c,i)=>{c.owner=i%4<2?0:3});G.players.forEach((p,i)=>{p.alive=i===0||i===3});gridRender()});
  await jeu.clock.runFor(2500);await pause(50);

  etape('bascule : un seul changement de taille, dans le noir');
  await jeu.evaluate(()=>{gfinPrepare();gfinale()});
  await avancer(8200,100);await photo('1-finale');
  const ch=tailles.filter((m,i)=>i&&m.k!==tailles[i-1].k);
  attendu(ch.length===1&&ch[0].k===1.5&&ch[0].sal<.02&&ch[0].t>=2400&&ch[0].t<3000,'Changements de taille pendant la bascule : '+JSON.stringify(ch));

  const manche=async(n,gagnant)=>{
    await jeu.evaluate(()=>gfinLancer());
    await jusqua(()=>document.documentElement.classList.contains('slc3d-pose'),'vue Duel');await avancer(600);await photo(n+'a-attente');
    await jeu.evaluate(()=>launch());await avancer(800,100);await photo(n+'b-debut-zoom');await avancer(700,100);await photo(n+'c-zoom');await avancer(3000,100);await photo(n+'d-duel');
    await jeu.evaluate(g=>{S.turn=S.pid.indexOf(g)===0?1:0;S.t[S.turn]=0;finish()},gagnant);await avancer(1000,100);await photo(n+'e-fin');
    await avancer(3000);
    if(await jeu.evaluate(()=>!document.getElementById('game').hidden&&!document.getElementById('game').classList.contains('dsort3')))await jeu.evaluate(()=>{if(G.fin.ph==='duel')gridAfterDuel()});
    await avancer(1600);await photo(n+'f-retour');
  };
  etape('manche 1 et retour : écran de taille fixe, texte collé à l’écran');
  await jeu.evaluate(()=>gfinOrdre(0));await avancer(1600);await photo('1-manche');
  const d0=tailles.length;
  await manche(2,0);
  await jusqua(()=>G.fin.libre&&document.getElementById('game').hidden,'retour au plateau');await avancer(1500);await photo('2g-manche2');

  etape('manche 2, puis sacre');
  await manche(3,0);await avancer(14000,400);await photo('4-sacre');
  attendu(await jeu.evaluate(()=>G.over&&!!SLC3D.plateau.etat().sacre),'Sacre attendu');
  const k=new Set(tailles.slice(d0).map(m=>m.k));
  attendu(k.size===1&&k.has(1.5),'Le grand écran change de taille pendant la finale : '+[...k].join(', '));
  attendu(ecarts.length>20&&Math.max(...ecarts)<1.5,'Contenu du duel décalé de l’écran 3D : '+Math.max(...ecarts)+' px ('+ecarts.length+' mesures)');
  attendu(textes.length>5&&Math.max(...textes)/Math.min(...textes)<1.06,'Le compte à rebours ne suit pas la taille de l’écran : '+textes.map(x=>x.toFixed(3)).join(' '));

  etape('partie suivante : écran revenu à sa taille');
  await jeu.evaluate(()=>gnouvelle());await jeu.clock.runFor(2500);await pause(50);
  await regie.waitForSelector('#arb #setup:not([hidden])');await regie.click('#pdraw');await regie.click('#gosubmit');
  await jeu.clock.runFor(1500);await pause(50);const suite=await mesure();
  attendu(suite.k===1,'Partie suivante : écran encore agrandi ('+suite.k+')');
},{largeur:960,hauteur:540,avec3d:true,finale:true,delai:600000});
