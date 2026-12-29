/* Plein écran, application et anti-veille (story 17.6). Écran du jeu seulement, sauf l'anti-veille (régie aussi).
   - Bouton « Plein écran » (.slc-fs-btn, à gauche du bouton des sons) : Android, ordinateur, iPad. Sur un téléphone, l'écran
     est en plus bloqué en paysage si le navigateur le permet.
   - Repos (correctif du 29/12) : après 3 s sans geste, plein écran ou non, html.slc-repos efface les boutons posés sur le
     jeu (plein écran, sons, « Détails » si son panneau est fermé) et le pointeur ; souris, appui ou touche les ramène.
   - iPhone : Safari ne permet le plein écran que pour les vidéos. Le même bouton ouvre une aide (#fsaide) pour ajouter le
     jeu à l'écran d'accueil, d'où il s'ouvre sans barre d'adresse (manifest.webmanifest, balises apple-* d'index.html).
   - Pas de bouton si le jeu est déjà ouvert comme une application, ni sur une TV (sa télécommande a son plein écran).
   - Anti-veille : l'écran reste allumé dès qu'une régie est reliée et pendant la partie ; la régie, pendant la partie. */
{
  const doc=document,racine=doc.documentElement;
  const appli=()=>navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!enPlein();
  const enPlein=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement);
  const possible=!!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled),iphone=!possible&&navigator.standalone===false;
  const telephone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
  const paysage=()=>{try{const o=screen.orientation;if(telephone()&&o&&o.lock)Promise.resolve(o.lock('landscape')).catch(()=>{})}catch(e){}};
  const ICONE={entrer:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',sortir:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'};
  let bt=null;
  function majBouton(){
    if(!bt)return;const p=enPlein(),t=T(p?'plein.sortir':'plein.entrer');
    if(bt.dataset.e!==t){bt.dataset.e=t;bt.setAttribute('aria-label',t);bt.title=t;
      bt.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(p?ICONE.sortir:ICONE.entrer)+'"/></svg>'}
  }
  function basculer(){
    if(iphone)return aide(true);
    try{
      if(enPlein())return void Promise.resolve((doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)).catch(()=>{});
      Promise.resolve((racine.requestFullscreen||racine.webkitRequestFullscreen).call(racine,{navigationUI:'hide'})).then(paysage).catch(()=>{});
    }catch(e){}
  }
  // Aide de l'iPhone : fermée par « Compris », Échap ou un appui à côté ; le focus revient au bouton.
  function aide(ouvrir){
    const d=$('fsaide');d.hidden=!ouvrir;if(ouvrir)$('fsok').focus();else if(bt)bt.focus();
  }
  if(!isArb&&!SLC_TV&&!appli()&&(possible||iphone)){
    bt=doc.createElement('button');bt.type='button';bt.className='slc-fs-btn';bt.onclick=basculer;doc.body.appendChild(bt);majBouton();
    for(const e of['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(e,majBouton);
    $('fsok').onclick=()=>aide(false);
    $('fsaide').onclick=e=>{if(e.target===$('fsaide'))aide(false)};
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fsaide').hidden)aide(false)});
  }
  if(!isArb&&appli())paysage();

  /* Repos des boutons, TV et application comprises. */
  if(!isArb){
    const REPOS=3000;let minuterie=0,x=null,y=null;
    const eveil=()=>{racine.classList.remove('slc-repos');clearTimeout(minuterie);minuterie=setTimeout(()=>racine.classList.add('slc-repos'),REPOS)};
    const geste=e=>{
      // Le navigateur envoie aussi des « pointermove » sans mouvement, quand la page change sous un pointeur immobile.
      if(e.type==='pointermove'){if(e.screenX===x&&e.screenY===y)return;x=e.screenX;y=e.screenY}
      // Au doigt, on attend la fin de l'appui : sinon il tomberait sur un bouton qu'on ne voyait pas.
      if(e.pointerType==='touch'&&racine.classList.contains('slc-repos')){if(e.type==='pointerup'||e.type==='pointercancel')setTimeout(eveil,60);return}
      eveil();
    };
    for(const e of['pointermove','pointerdown','pointerup','pointercancel','keydown','wheel'])addEventListener(e,geste,{capture:true,passive:true});
    for(const e of['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(e,eveil);
    eveil();
  }

  /* Anti-veille (Screen Wake Lock) : le navigateur le retire quand la page est cachée, on le redemande à son retour. */
  let verrou=null,demande=false;
  const utile=()=>isArb?!!(typeof GS!=='undefined'&&GS&&GS.phase==='play'):!$('grid').hidden||!$('game').hidden||!$('hnprep').hidden;
  async function veille(){
    if(!navigator.wakeLock||demande)return;const oui=doc.visibilityState==='visible'&&utile();
    if(oui===!!verrou)return;
    demande=true;
    try{
      if(oui){const v=await navigator.wakeLock.request('screen');verrou=v;v.addEventListener('release',()=>{if(verrou===v)verrou=null})}
      else{const v=verrou;verrou=null;await v.release()}
    }catch(e){} // refusé (batterie faible, réglage de l'appareil) : nouvel essai au prochain passage
    demande=false;
  }
  doc.addEventListener('visibilitychange',veille);
  setInterval(()=>{majBouton();veille()},3000);
}
