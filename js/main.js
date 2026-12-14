// Sur le carreau : démarrage, chargé en dernier (régie ou écran du jeu selon l'adresse).
textesAppliquer(); // textes du balisage dans la langue en cours (js/textes.js, story 13.2)
logosMaj(); // logo et titre de la page dans la langue du contenu (story 13.9)
if(isArb){
  document.documentElement.classList.add('slc-arb');
  ['lead','toedit','tocredits','tophone'].forEach(id=>$(id).hidden=true);
  $('sh1').dataset.t='prep.titre';$('sh1').textContent=T('prep.titre'); // story 5.4 ; data-t gardé pour un changement de langue (story 13.3)
  $('arb').insertBefore($('setup'),$('rl'));
  show('arb');
  let saved='';try{saved=localStorage.getItem('slc-arb-code')||''}catch(e){}
  if(ARB_CODE.length===4)arbJoin(ARB_CODE);
  else{if(/^[A-Z0-9]{4}$/.test(saved))$('rc').value=saved;arbView()}
}
if(!isArb){
  setInterval(pairTick,1000);
  // Le code et le QR code s'affichent dès l'ouverture. Après un rechargement ou un retour de l'éditeur,
  // le même code est repris (sessionStorage « slc-code ») : le téléphone se reconnecte seul.
  let vue='';try{vue=sessionStorage.getItem('slc-vue')||''}catch(e){}
  if(vue==='setup'){ORIGIN='screen';HOMEST='prep';show('setup')}else show('home');
  getLink();pairRender();packRender(); // édition Famille ou Pro (story 11.2)
}
addEventListener('hashchange',()=>location.reload());
/* ?debug=1 : navigateur détecté et mode allégé, en petit dans un coin, pour vérifier la TV d'un coup d'œil (test réel). */
if(/[?&]debug=1(&|$)/.test(location.search)){
  const ua=navigator.userAgent,chr=(ua.match(/Chrom(?:e|ium)\/(\d+)/)||[])[1],v=(document.querySelector('meta[name="slc-version"]')||{}).content;
  const cm=!!(window.CSS&&CSS.supports&&CSS.supports('color','color-mix(in srgb, red, blue)'));
  document.documentElement.classList.add('slc-debug'); // affiche aussi l'état de la liaison sur l'accueil (#hlnk)
  const d=document.createElement('div');d.id='slcdebug';d.className='slcdebug';
  d.textContent='Version '+v+' · '+(chr?'Chromium '+chr:'moteur non Chromium')+' · color-mix : '+(cm?'oui':'non')+
    ' · mode allégé : '+(LITE?'oui':'non')+(!LITE?'':LITE_PARAM_V==='1'?' (forcé par ?lite=1, mémorisé)':LITE_MEMO?' (mémorisé)':SLC_TV?' (TV détectée)':'')+' · '+innerWidth+'×'+innerHeight+' · '+ua;
  document.body.append(d);
}
