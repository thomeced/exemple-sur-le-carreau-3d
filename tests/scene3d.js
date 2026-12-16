/* Test du socle 3D de la v2 (story 14.1).
   Lancer depuis la racine du dépôt :   node tests/scene3d.js

   Vérifie :
   - fichiers : vendor/three.module.min.js (avec sa ligne de licence MIT), vendor/LICENSE-three.txt, Three.js cité dans credits.html ;
   - navigateur avec WebGL 2, hors mode allégé : canvas #scene3d plein écran, transparent, sans clic ; SLC3D.pret vrai ;
     Three.js chargé avec la version du jeu (?v=) ; l'accueil reste cliquable ;
   - 3D coupée, sans canvas et sans téléchargement de Three.js : ?lite=1, prefers-reduced-motion, ?3d=0 (mémorisé,
     puis effacé par ?3d=1), sans WebGL 2 (simulé), sur la régie ;
   - ?3d=1 force la 3D en mode allégé ;
   - Three.js qui ne se charge pas (fichier cassé) : pas de canvas, pas d'erreur dans la console, raison affichée
     seulement dans le cadre ?debug=1. */
const fs=require('fs'),path=require('path');
const {lancer,RACINE}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

const etat=page=>page.evaluate(()=>{const c=document.getElementById('scene3d'),cs=c&&getComputedStyle(c);
  return{pret:!!(window.SLC3D&&SLC3D.pret),raison:window.SLC3D&&SLC3D.raison,canvas:!!c,
    pos:cs&&cs.position,clic:cs&&cs.pointerEvents,larg:c&&c.getBoundingClientRect().width,
    debug:(document.getElementById('slcdebug')||{}).textContent||null}});
// Attend que js/scene3d.js ait tranché (pret, ou une raison autre que « en attente »).
const tranche=page=>page.waitForFunction(()=>window.SLC3D&&(SLC3D.pret||SLC3D.raison!=='en attente'),null,{timeout:15000});

lancer('scene3d',async env=>{
  const three=fs.readFileSync(path.join(RACINE,'vendor/three.module.min.js'),'utf8');
  attendu(/^\/\*! three\.js r\d+ .*licence MIT/.test(three),'Ligne de licence absente en tête de vendor/three.module.min.js');
  attendu(/MIT License/.test(fs.readFileSync(path.join(RACINE,'vendor/LICENSE-three.txt'),'utf8')),'vendor/LICENSE-three.txt sans licence MIT');
  attendu(/three\.js/.test(fs.readFileSync(path.join(RACINE,'credits.html'),'utf8')),'three.js absent de credits.html');
  const telecharge=()=>env.requetes.some(r=>r.startsWith('vendor/three.module.min.js'));

  // 3D active.
  const p1=await env.page('3d');
  await p1.goto(env.url+'index.html?mode=serieux');
  await tranche(p1);
  let e=await etat(p1);
  attendu(e.pret&&e.canvas,'WebGL 2 hors mode allégé : 3D attendue ('+JSON.stringify(e)+')');
  attendu(e.pos==='fixed'&&e.clic==='none'&&e.larg===1440,'Canvas #scene3d : '+JSON.stringify(e));
  const version=await p1.getAttribute('meta[name="slc-version"]','content');
  attendu(env.requetes.includes('vendor/three.module.min.js?v='+version),'Three.js pas chargé avec ?v='+version+' : '+env.requetes.filter(r=>r.includes('three')).join(', '));
  const transparent=await p1.evaluate(()=>{SLC3D.rendre();const g=SLC3D.renderer.getContext(),px=new Uint8Array(4);
    g.readPixels(10,10,1,1,g.RGBA,g.UNSIGNED_BYTE,px);return px[3]===0});
  attendu(transparent,'Scène vide : le canvas devrait être transparent');
  const dessus=await p1.evaluate(()=>{const b=document.querySelector('#home button:not([hidden])');if(!b)return'aucun bouton';
    const r=b.getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return el&&el.id==='scene3d'?'canvas':'ok'});
  attendu(dessus==='ok','Le canvas cache un bouton de l’accueil ('+dessus+')');
  await p1.close();

  // Cas où la 3D est coupée : ni canvas, ni Three.js téléchargé.
  const coupee=async(nom,adresse,raison,prep)=>{
    env.requetes.length=0;
    const p=await env.page(nom);
    if(prep)await prep(p);
    await p.goto(env.url+adresse);
    await tranche(p);
    const e=await etat(p);
    attendu(!e.pret&&!e.canvas&&e.raison===raison,nom+' : 3D coupée attendue, raison « '+raison+' » ('+JSON.stringify(e)+')');
    attendu(!telecharge(),nom+' : Three.js ne devrait pas être téléchargé');
    return p;
  };
  await (await coupee('lite','index.html?mode=serieux&lite=1','mode allégé')).close();
  // ?lite=1 est mémorisé : on l'efface avant la suite.
  const nettoie=async()=>{const p=await env.page('nettoyage');await p.goto(env.url+'index.html?mode=serieux&lite=0&3d=1');await tranche(p);await p.close()};
  await nettoie();
  await (await coupee('mouvement','index.html?mode=serieux','animations réduites',p=>p.emulateMedia({reducedMotion:'reduce'}))).close();
  await (await coupee('3d=0','index.html?mode=serieux&3d=0','coupée par ?3d=0')).close();
  await (await coupee('3d=0 mémorisé','index.html?mode=serieux','coupée par ?3d=0, mémorisé')).close();
  await (await coupee('sans WebGL','index.html?mode=serieux&3d=1','pas de WebGL 2',
    p=>p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return/webgl/.test(t)?null:g.call(this,t,...a)}}))).close();
  await (await coupee('régie','index.html#arbitre','régie')).close();

  // ?3d=1 force la 3D en mode allégé.
  const p2=await env.page('forcée');
  await p2.goto(env.url+'index.html?mode=serieux&lite=1&3d=1');
  await tranche(p2);
  e=await etat(p2);
  attendu(e.pret&&e.canvas,'?lite=1&3d=1 : 3D forcée attendue ('+JSON.stringify(e)+')');
  await p2.close();
  await nettoie();

  // Three.js cassé : repli v1 silencieux, raison visible seulement avec ?debug=1.
  await env.contexte.route(u=>u.pathname.endsWith('/vendor/three.module.min.js'),r=>r.fulfill({status:200,contentType:'text/javascript',body:'export const x=;'}));
  for(const debug of [false,true]){
    const p=await env.page('cassé'+(debug?' debug':''));
    await p.goto(env.url+'index.html?mode=serieux'+(debug?'&debug=1':''));
    await tranche(p);
    e=await etat(p);
    attendu(!e.pret&&!e.canvas&&e.raison==='erreur au chargement','Three.js cassé : '+JSON.stringify(e));
    if(debug)attendu(e.debug&&e.debug.includes('3D : non (erreur au chargement)'),'Cadre ?debug=1 sans l’état de la 3D : « '+e.debug+' »');
    await p.close();
  }
});
