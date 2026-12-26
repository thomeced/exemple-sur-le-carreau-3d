// Sur le carreau v2 : socle 3D (story 14.1, epic E14).
/* Chargé en dernier par index.html, en <script type="module"> : il s'exécute après tous les scripts classiques.
   Il expose window.SLC3D aux scripts existants, qui font comme en v1 tant que SLC3D.pret est faux.

   La 3D est coupée (rendu v1 à l'identique, Three.js n'est même pas téléchargé) :
   - sur la régie (#arbitre) ;
   - en mode allégé (LITE, donc la TV Samsung) ;
   - avec prefers-reduced-motion ;
   - avec ?3d=0 (secours, mémorisé sur l'appareil dans localStorage « slc-3d », comme ?lite=1) ;
   - sans WebGL 2 (exigé par Three.js), ou si le contexte WebGL est perdu en cours de route ;
   - si le chargement de Three.js ou la création de la scène échoue (l'erreur n'apparaît qu'avec ?debug=1).
   ?3d=1 efface le choix mémorisé et force la 3D malgré le mode allégé et prefers-reduced-motion (tests, essais sur la TV).

   Rendu à la demande : rien ne tourne quand rien ne bouge. SLC3D.rendre() dessine une image ; les stories suivantes
   lanceront leur propre boucle le temps d'une animation, puis l'arrêteront.
   Story 14.2 : js/salle3d.js (salle, estrade, écran et plateau) est importé ici ; il remplace SLC3D.rendre et ajoute
   SLC3D.plateau. Le canvas n'est affiché que sur le plateau (html.slc3d-grid).
   Story 14.8 : js/intro3d.js ajoute SLC3D.intro (intro en 3D, pilotée par intro.js ; canvas par-dessus le jeu pendant
   l'intro, html.slc3d-intro ; SLC3D.introActive met en pause le rendu du plateau).
   Événement « slc3d » sur window quand l'état change (detail : SLC3D). */
const S3={pret:false,raison:'en attente',THREE:null,scene:null,camera:null,renderer:null,canvas:null,rendre(){},stop(){}};
window.SLC3D=S3;

const P3=/[?&]3d=([01])(&|$)/.exec(location.search),P3V=P3?P3[1]:null;
const MEMO3=(()=>{try{
  if(P3V==='0')localStorage.setItem('slc-3d','0');
  if(P3V==='1')localStorage.removeItem('slc-3d');
  return localStorage.getItem('slc-3d')==='0';
}catch(e){return false}})();
const DEBUG3=/[?&]debug=1(&|$)/.test(location.search);

function changer(pret,raison){
  S3.pret=pret;S3.raison=raison;
  const d=document.getElementById('slcdebug'); // cadre ?debug=1 (js/main.js)
  if(d){d.textContent=d.textContent.replace(/ · 3D : [^·]*$/,'')+' · 3D : '+(pret?'oui':'non ('+raison+')')}
  dispatchEvent(new CustomEvent('slc3d',{detail:S3}));
}

// Raison de couper la 3D avant tout téléchargement, ou '' si on peut essayer.
function refus(){
  if(location.hash.startsWith('#arbitre'))return'régie';
  if(P3V==='0'||MEMO3)return'coupée par ?3d=0'+(P3V==='0'?'':', mémorisé');
  const force=P3V==='1';
  if(!force&&typeof LITE!=='undefined'&&LITE)return'mode allégé';
  if(!force&&matchMedia('(prefers-reduced-motion: reduce)').matches)return'animations réduites';
  try{const c=document.createElement('canvas');if(!(window.WebGL2RenderingContext&&c.getContext('webgl2')))return'pas de WebGL 2'}
  catch(e){return'pas de WebGL 2'}
  return'';
}

async function demarrer(){
  const r=refus();
  if(r)return changer(false,r);
  try{
    const v=(document.querySelector('meta[name="slc-version"]')||{}).content||'';
    const THREE=await import(new URL('../vendor/three.module.min.js'+(v?'?v='+v:''),import.meta.url).href);
    const canvas=document.createElement('canvas');canvas.id='scene3d';canvas.setAttribute('aria-hidden','true');
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.setClearColor(0x000000,0);
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.1,200);
    camera.position.set(0,6,10);camera.lookAt(0,0,0);
    const taille=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();S3.rendre()};
    Object.assign(S3,{THREE,scene,camera,renderer,canvas,
      rendre(){if(S3.pret)renderer.render(scene,camera)},
      stop(raison){
        if(!S3.renderer)return;
        removeEventListener('resize',taille);
        try{renderer.dispose()}catch(e){}
        canvas.remove();
        Object.assign(S3,{scene:null,camera:null,renderer:null,canvas:null,rendre(){}});
        changer(false,raison||'arrêtée');
      }});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();S3.stop('contexte WebGL perdu')});
    document.body.prepend(canvas);
    addEventListener('resize',taille);
    // Salle et plateau (story 14.2) : module chargé avec la même version que le jeu.
    const salle=await import(new URL('./salle3d.js'+(v?'?v='+v:''),import.meta.url).href);
    salle.monter(S3);
    // Intro « Allumage » en 3D (story 14.8) : construite seulement au lancement de l'intro, par intro.js.
    const intro=await import(new URL('./intro3d.js'+(v?'?v='+v:''),import.meta.url).href);
    const carreau=await import(new URL('./carreau3d.js'+(v?'?v='+v:''),import.meta.url).href); // tête de l'animateur (story 14.11)
    S3.monterCarreau=carreau.monterCarreau;
    intro.monter(S3);
    changer(true,'');
    taille();
  }catch(e){
    if(DEBUG3)console.warn('Sur le carreau, 3D : '+(e&&e.message||e));
    if(S3.renderer)S3.stop('erreur');
    changer(false,'erreur au chargement');
  }
}
demarrer();
