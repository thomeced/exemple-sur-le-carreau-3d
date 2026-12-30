// Sur le carreau : écran du jeu côté liaison (messages reçus, code, #pair, connexion de la régie) et écran d'accueil (QR code, HOMEST, lancement).
let LINKP=null,LINK=null,LCODE='',lastHi=0,LSTAT=null;
const onmsg=(topic,d)=>{
  if(topic==='hi'){
    const was=arbOn();lastHi=Date.now();if(S)S.imgK=null;
    homeArb();pairTick();
    if(!was)gsSend(true);
    push();
  }else if(topic==='act'&&S&&S.oral&&S.started&&!S.over&&!S.lock&&d.c===S.cur[0]){d.a==='ok'?good():d.a==='pass'&&skip()}
  else if(topic==='cfg'){
    lastHi=Date.now();
    const ph=gphase();
    const err=ph==='prep'||ph==='local'?applyCfg(d.cfg):T('cfg.encours');
    if(!err)ORIGIN='phone';
    if(LINK)LINK.send('cfgr',{rid:d.rid,ok:!err,err});
    gsSend(true);
  }else if(topic==='cmd'){
    lastHi=Date.now();
    if(d.c==='go'){if(S&&S.oral&&S.link&&!S.started&&!S.counting&&!S.over&&!$('game').hidden)launch()}
    else if(d.c==='new'&&G&&G.over)gnouvelle(); // après le sacre : fondu au noir et logo (story 7.3)
    else if(d.c==='new'||d.c==='quit'||d.c==='prep')toPrep();
    else if(d.c==='lance')lanceDistant(d.p);
    else if(d.c==='pack')packChoisir(d.p); // édition choisie sur la régie (story 11.2), refusée pendant une partie
    else if(d.c==='langue')langueChoisir(d.p); // langue choisie sur la régie (story 13.3), refusée pendant une partie
    else gridCmd(d);
    gsSend(true);
  }
};
function getLink(){
  if(LINKP)return LINKP;
  return LINKP=(async()=>{
    let saved='';try{saved=sessionStorage.getItem('slc-code')||''}catch(e){}
    const garde=/^[A-Z0-9]{4}$/.test(saved);
    for(let n=0;n<10;n++){
      // On reprend d'abord le code de cet onglet (rechargement, retour de l'éditeur) : l'arbitre se reconnecte seul.
      // Juste après un rechargement, le serveur PeerJS peut garder l'ancien code réservé quelques secondes :
      // on le redemande 3 fois (2,5 s d'écart) avant d'en tirer un nouveau, que le téléphone ne connaîtrait pas (story 2.11).
      const reprise=garde&&n<3;
      if(reprise&&n>0)await new Promise(r=>setTimeout(r,2500));
      const code=reprise?saved:Array.from({length:4},()=>CH[Math.floor(Math.random()*CH.length)]).join('');
      const l=await link(code,'game',onmsg,(m,st)=>{LSTAT=[m,st];pairTick()});
      if(!l.taken){LINK=l;LCODE=code;try{sessionStorage.setItem('slc-code',code)}catch(e){}pairRender();return l}
    }
    return null;
  })();
}
function resetLink(){if(LINK&&LINK.close)LINK.close();LINK=null;LINKP=null;LCODE='';lastHi=0;LSTAT=null;try{sessionStorage.removeItem('slc-code')}catch(e){}}
/* ---------- Connexion de l'arbitre ----------
   Écran « Connecter l'arbitre » (#pair) : ouvert au premier lancement dans l'onglet, puis par le badge
   « Arbitre » ou le bouton du panneau d'attente. Seul endroit où le code (et son QR code) s'affiche.
   L'arbitre est « connecté » s'il a envoyé un « hi » depuis moins de 7 s (il en envoie toutes les 3 s). */
const arbOn=()=>Date.now()-lastHi<7000;
let pairBack=null;
function pairURL(){return /^https?:$/.test(location.protocol)?location.origin+location.pathname+'#arbitre='+LCODE:''}
// QR code (SVG) du lien de la régie, dans la boîte donnée.
function qrInto(box,u){
  box.textContent='';if(!u)return;
  const m=SLC_QR(u),n=m.length,q=3,NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 0 '+(n+2*q)+' '+(n+2*q));svg.setAttribute('shape-rendering','crispEdges');
  let d='';m.forEach((row,r)=>row.forEach((on,c)=>{if(on)d+='M'+(c+q)+' '+(r+q)+'h1v1h-1z'}));
  const bg=document.createElementNS(NS,'rect');bg.setAttribute('width',n+2*q);bg.setAttribute('height',n+2*q);bg.setAttribute('fill','#fff');
  const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','#03040E');
  svg.append(bg,p);box.appendChild(svg);
}
const HOWTXT=u=>u?T('pair.comment.qr')
  :T('pair.comment');
function pairRender(){
  $('pcode').textContent=LCODE||'…';$('hcode').textContent=$('hncode').textContent=LCODE||'…';
  const u=LCODE&&window.SLC_QR&&pairURL();
  qrInto($('pqr'),u);qrInto($('hqr'),u);qrInto($('hnqr'),u);
  $('phow').textContent=$('hhow').textContent=HOWTXT(u);
  pairTick();
}
function pairTick(){
  if(isArb)return;
  const on=arbOn(),b=$('arbadge'),busy=S&&(S.counting||(S.started&&!S.over));
  b.textContent=on?T('pair.connectee.ok'):T('pair.nonconnectee');b.classList.toggle('on',on);
  b.setAttribute('aria-label',T('pair.badge.aria',{etat:on?T('pair.connectee'):T('pair.nonconnectee')}));
  b.hidden=!$('pair').hidden||!LINKP||!$('home').hidden;
  document.documentElement.classList.toggle('slc-badge',!b.hidden);
  const st=$('pst'),txt=!LCODE?T('code.creation'):on?T('pair.connectee.ok'):T('attente.telephone');
  if(st.textContent!==txt)st.textContent=txt;st.classList.toggle('on',on);
  $('plnk').textContent=$('hlnk').textContent=LSTAT?linkMsg(LSTAT[0],LSTAT[1]):'';
  homeRender();gsSend();
  $('pok').textContent=on?T('pair.continuer'):T('pair.continuer.sans');$('pok').className=on?'':'alt';
  $('pnew').disabled=!!busy;
  // Panneau d'attente avant un duel : pas de code, seulement l'état et, si besoin, l'accès à la connexion.
  if(S&&S.oral&&!S.started&&!S.counting&&!S.over){
    $('go').disabled=!on||!S.link;$('wpair').hidden=on;
    const w=on?T('attente.duel.ok'):T('attente.duel.non');
    if($('wst').textContent!==w)$('wst').textContent=w;
  }
}
function openPair(){
  if(isArb)return;
  pairBack=document.activeElement;$('pair').hidden=false;
  getLink();pairRender();$('pok').focus();
}
function closePair(){
  $('pair').hidden=true;pairTick();
  const t=pairBack&&pairBack!==document.body&&document.contains(pairBack)&&!pairBack.closest('[hidden]')?pairBack:null;pairBack=null;
  (t||(!$('wait').hidden&&!$('game').hidden?($('go').disabled?$('wpair'):$('go')):null)||(!$('setup').hidden?$('gosubmit'):null)||($('home').hidden?$('arbadge'):document.body)).focus();
}
$('pok').onclick=closePair;
$('pair').addEventListener('keydown',e=>{if(e.key==='Escape')closePair()});
$('arbadge').onclick=openPair;
$('wpair').onclick=openPair;
$('pnew').onclick=()=>{
  if(S&&(S.counting||(S.started&&!S.over)))return;
  resetLink();if(S)S.link=null;pairRender();
  getLink().then(()=>{if(S&&S.oral&&!S.started)attach(S)});
};
/* ---------- Écran d'accueil de l'écran du jeu ----------
   HOMEST : 'home' (QR code, en attente du téléphone), 'prep' (le téléphone configure la partie), 'launch' (partie
   lancée, intro en cours : voir avecIntro).
   ORIGIN : d'où vient la partie en cours ('phone' ou 'screen'), pour savoir où revenir à la fin. */
let HOMEST='home',ORIGIN='phone';
const setSteps=(ol,cur)=>[...ol.children].forEach((li,i)=>{li.className=i<cur?'done':i===cur?'cur':'';if(i===cur)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
/* Intro (Funky) au lancement de la première partie de l'onglet (Ced, 11/12 : plus à la connexion du téléphone).
   La configuration est déjà vérifiée ; la partie démarre à la fin de l'intro (tout de suite en Sérieux ou si l'intro
   a déjà été vue). LANCE : lancement en attente de la fin de l'intro (étape « launch » pour la régie). */
let LANCE=null;
/* LNOIR : l'intro a démarré ; l'écran noir reste vide (ni réplique, ni texte, ni « Autres options ») jusqu'au retour à
   la préparation (toPrep). Sans ça, la dernière réplique réapparaissait un instant entre la fin de l'intro et le plateau. */
let LNOIR=false;
function avecIntro(go){
  const I=window.SLC_INTRO;
  if(!I||I.started||window.SLC_INTRO_DONE)return go();
  const me=LANCE={go};
  repliquesStop();
  if(HOMEST==='prep')HOMEST='launch';
  homeRender();
  document.addEventListener('slc:intro-end',()=>{
    if(LANCE!==me)return; // partie arrêtée pendant l'intro
    LANCE=null;if(HOMEST==='launch')HOMEST='prep';
    go();gsSend(true);
  },{once:true});
  I.start();LNOIR=true;homeRender();gsSend(true);
}
function lanceStop(){LANCE=null;if(HOMEST==='launch')HOMEST='prep';if(window.SLC_INTRO&&SLC_INTRO.stop)SLC_INTRO.stop()}
// Le téléphone vient de se connecter : attente de la configuration (l'intro attend le lancement de la partie).
function homeArb(){
  if(isArb||HOMEST!=='home'||$('home').hidden)return;
  if(HOPTS)homeOptions(false,true);
  HOMEST='prep';homeRender();
}
/* Écrans noirs (story 15.1) : QR code seul, puis préparation avec les répliques (js/aide.js). « Autres options »
   (sur les deux écrans noirs, pas pendant l'intro) ouvre l'ancien accueil (HOPTS, classe opts) ; « ← Retour » le
   referme ; la connexion du téléphone et le retour après une partie le referment aussi. Le focus passe au bouton qui
   fait le chemin inverse (télécommande). */
let HOPTS=false;
function homeOptions(on,sansFocus){
  HOPTS=!!on&&HOMEST!=='launch';homeRender();
  if(!sansFocus)$(HOPTS?'hretour':'hmore').focus();
}
$('hmore').onclick=()=>homeOptions(true);
$('hretour').onclick=()=>homeOptions(false);
function homeRender(){
  if(isArb)return;
  const on=arbOn(),prep=HOMEST!=='home';
  $('hconnect').hidden=prep&&on;$('hprep').hidden=!prep;
  $('hh2').textContent=prep?T('accueil.reconnectez'):T('accueil.scan');
  $('home').classList.toggle('hp',prep&&on);
  const t=!LCODE?T('code.creation'):on?T('accueil.connecte'):T('attente.telephone'),st=$('hst');
  if(st.textContent!==t)st.textContent=t;st.classList.toggle('on',on);
  const pt=on?T('accueil.reliee',{code:LCODE}):T('accueil.deconnectee'),ps=$('hpst');
  if(ps.textContent!==pt)ps.textContent=pt;ps.classList.toggle('on',on);
  $('hph2').textContent=HOMEST==='launch'?T('accueil.lancement'):T('accueil.prep');
  setSteps($('hsteps'),prep&&on?1:0);
  packRender();
  // Écrans noirs (story 15.1) : QR code tant que le téléphone n'est pas là (ou s'il s'est déconnecté), sinon préparation.
  if(HOPTS&&HOMEST==='launch')HOPTS=false;
  $('home').classList.toggle('opts',HOPTS);
  const qr=!prep||!on;$('hnqrv').hidden=!qr;$('hnprep').hidden=qr||LNOIR;$('hmore').hidden=HOMEST==='launch'||LNOIR;
  $('hnq').hidden=HOMEST==='launch'; // pas de réplique pendant le lancement
  $('hnpt').textContent=HOMEST==='launch'?T('accueil.lancement'):T('attente.prep');
  // Répliques (js/aide.js) : seulement pendant la préparation sur le téléphone, régie connectée.
  if(!$('home').hidden&&!HOPTS&&!LNOIR&&HOMEST==='prep'&&on)repliques();else if(REPL.on)repliquesStop();
}
// Étape de l'écran du jeu, envoyée à la régie : home, launch, prep, local (configuration sur l'écran), play, over.
function gphase(){
  if(LANCE)return'launch'; // intro du lancement en cours
  if(G&&G.lit===false&&$('grid').hidden)return'play'; // fondu au noir de l'ouverture du plateau (story 7.1)
  if(!$('home').hidden)return HOMEST;
  if(!$('setup').hidden)return'local';
  if(G&&!$('grid').hidden)return G.over?'over':'play';
  if(S&&S.pid)return'play';
  if(S&&S.over&&!$('end').hidden)return'over';
  return S?'play':'prep';
}
function ginfo(){
  if(G&&!$('grid').hidden)return $('gtitle').textContent;
  if(!$('end').hidden){
    // Retour automatique au plateau (story 7.2) : la régie affiche le compte à rebours.
    const k=S&&S.retourAt&&!S.retourFait?Math.max(1,Math.ceil((S.retourAt-Date.now())/1000)):0;
    return $('win').textContent+(k?T('retour.plateau.dans',{s:k}):'');
  }
  if(S&&!$('game').hidden)return T('info.duel',{a:S.names[0],b:S.names[1],cat:S.cat});
  return'';
}
/* Choix en grille envoyés par la régie (story 2.8) : l'écran du jeu reste passif, la télécommande n'est plus utile.
   Mêmes conditions que les boutons de l'écran, qui restent utilisables. */
function gridCmd(d){
  if(!G||G.over)return;
  const onGrid=!$('grid').hidden&&!G.draw&&G.lit===true&&!G.hold,p=+d.p;
  // Finale (story 16.1) : seulement l'ordre des manches et le lancement d'une manche, une fois la vague finie.
  if(G.fin){if(onGrid&&!gAnimT){if(d.c==='ford')gfinOrdre(p);else if(d.c==='fman')gfinLancer(d.p)}return}
  if(d.c==='tirage'){if(!$('grid').hidden)gdrawOpen();return} // « Lancer le tirage » (story 7.1) : refusé pendant l'allumage, un tirage ou après
  if(d.c==='sel'&&onGrid&&gfoes().includes(p)){G.sel=p;gridRender()}
  else if(d.c==='unsel'&&onGrid&&G.sel!=null){G.sel=null;gridRender()}
  else if(d.c==='or'&&onGrid&&G.sel!=null&&(p===G.ch||p===G.sel)&&G.players[p].gold){G.use.has(p)?G.use.delete(p):G.use.add(p);gridRender()}
  else if(d.c==='duel'&&onGrid&&G.sel!=null)startGridDuel();
  else if(d.c==='sol'&&onGrid&&G.sel==null&&gdrawPool().pool.length)gdraw();
  else if(d.c==='back'&&!$('wback').hidden&&!$('game').hidden)$('wback').onclick();
  else if(d.c==='grille'&&S&&S.pid&&S.over&&!$('end').hidden&&S.winP!=null)gridAfterDuel();
}
/* Lancement Funky ou Sérieux (story 5.1) : bascule toujours visible sur l'accueil (et dans le formulaire de départ),
   ou choix envoyé par la régie (cmd « lance »). Le mode est retenu par intro.js (slc-mode) et s'applique à la
   connexion du téléphone. */
const lmode=()=>window.SLC_INTRO&&SLC_INTRO.mode?SLC_INTRO.mode():'funky';
function modeRender(){const m=lmode();document.querySelectorAll('[data-lm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lm===m?'true':'false'))}
function lanceDistant(m){if(window.SLC_INTRO&&SLC_INTRO.setMode)SLC_INTRO.setMode(m,false);modeRender()}
if(!isArb){
  document.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{if(window.SLC_INTRO&&SLC_INTRO.setMode)SLC_INTRO.setMode(b.dataset.lm,true);modeRender();gsSend(true)});
  modeRender();
}
// État de la grille pour la régie : qui a la main, adversaires possibles, choix en cours, case d'or.
// Dimensions du mini-plateau ; plan : forme particulière (moulinet, dessinée par .rmini.m5 dans style.css).
const gminiDim=()=>G.plan?{n:3,r:3,plan:G.plan.cle}:{n:G.size,r:G.rows};
function gridState(){
  if(!G||$('grid').hidden&&G.lit!==false)return null;
  if(G.over)return{over:1};
  if(G.fin)return{fin:gfinState()}; // finale (story 16.1)
  // Ouverture du plateau (story 7.1) : allumage (pret 0), puis attente de « Lancer le tirage » (pret 1).
  if(G.lit!==true)return{attente:1,pret:G.lit==='attente'?1:0,nb:G.players.length,serie:gserie(),mini:{...gminiDim(),c:G.cells.map(c=>c.owner),or:G.players.map(()=>0)},
    spec:G.players.map((p,i)=>p.spec?[p.name,(DATA[G.cells[i].cat]||{}).label||'']:null).filter(Boolean)}; // spécialistes à présenter (story 9.1)
  if(G.draw)return{draw:1};
  const P=G.players,cat=q=>{const c=DATA[G.cells[q].cat]||{};return[c.label||'',c.type?(TYPES[c.type]||{}).icone||'':'']};
  return{ch:G.ch,name:P[G.ch].name,sel:G.sel,
    foes:gfoes().map(q=>[q,P[q].name,...cat(q),!!P[q].gold]),
    gold:G.sel==null?[]:[G.ch,G.sel].filter(q=>P[q].gold).map(q=>[q,P[q].name,G.use.has(q)]),
    sol:G.sel==null&&gdrawPool().pool.length>0,hold:!!P[G.ch].gold,streak:P[G.ch].streak||0,serie:gserie(),
    mini:{...gminiDim(),c:G.cells.map(c=>c.owner),or:P.map(p=>p.alive&&p.gold?1:0)}}; // mini-plateau de la régie (story 5.4)
}
const persoList=()=>Object.keys(DATA).filter(k=>DATA[k].perso).map(k=>[k,DATA[k].label,DATA[k].type,DATA[k].items.length]);
let GSK='',GST=0;
document.addEventListener('slc:son',()=>gsSend(true));
function gsSend(force){
  if(isArb||!LINK)return;
  const d={phase:gphase(),code:LCODE,info:ginfo(),win:/Windows/.test(navigator.userAgent),perso:persoList(),
    duel:!!(S&&!S.over&&!$('game').hidden),wait:!!(S&&S.oral&&S.link&&!S.started&&!S.counting&&!S.over&&!$('game').hidden),
    grid:gridState(),back:!!(S&&S.pid&&!S.fin&&!S.started&&!S.counting&&!S.over&&!$('game').hidden),again:!!(S&&S.pid&&S.over&&!$('end').hidden&&S.winP!=null&&!S.retourFait),
    mode:lmode(),temps:TEMPS,pack:PACK, // édition de l'écran (story 11.2) : la régie s'y cale
    langue:LANGC, // langue du contenu (story 13.3) : la régie s'y cale
    son:window.SLC_SND?{on:SLC_SND.enabled(),ok:SLC_SND.unlocked()}:null}; // son bloqué sur l'écran du jeu : la régie le signale (story 2.9)
  const k=JSON.stringify(d);
  if(!force&&k===GSK&&Date.now()-GST<3000)return;
  GSK=k;GST=Date.now();LINK.send('gs',d);
}
// Retour à l'attente de la configuration par le téléphone (nouvelle partie, partie arrêtée).
function toPrep(){
  if(isArb)return;
  lanceStop();
  if(S){clearInterval(S.h);clearInterval(S.cd);clearTimeout(S.retourT);if(!S.over){S.over=true;push()}}
  gretourStop();gsacreStop();gnouvelleStop();gfinStop();
  if(G){clearTimeout(G.drawT);G.draw=false}
  gallumageStop();
  if(gAnimT){cancelAnimationFrame(gAnimT);gAnimT=null}
  S=null;G=null;ORIGIN='phone';HOMEST='prep';HOPTS=false;LNOIR=false;
  try{sessionStorage.removeItem('slc-vue')}catch(e){}
  if(!$('pair').hidden)$('pair').hidden=true;
  show('home');pairTick();gsSend(true);
}
function backToStart(){
  if(ORIGIN!=='screen')return toPrep();
  lanceStop();
  if(S)clearTimeout(S.retourT);
  gretourStop();gsacreStop();gnouvelleStop();gfinStop();if(G)G.hold=false;
  if(G){clearTimeout(G.drawT);G.draw=false}
  gallumageStop();if(G&&G.lit===false)G.lit='attente'; // allumage interrompu : ses minuteries ne reprennent pas
  show('setup');gsSend(true);
}
$('hlocal').onclick=()=>{ORIGIN='screen';HOMEST='prep';try{sessionStorage.setItem('slc-vue','setup')}catch(e){}show('setup');pairTick();gsSend(true);$('gmode').focus()};
$('tophone').onclick=toPrep;
function attach(me){
  getLink().then(l=>{
    if(me!==S)return;
    if(!l){$('wst').textContent=T('code.impossible');return}
    S.code=LCODE;S.link=l;pairTick();
    push();
  });
}
function startDuel(o){
  if(S){clearInterval(S.h);clearInterval(S.cd)}
  repliquesStop();
  const bo=o.bonus||[0,0];
  VUS.n++; // nouveau duel, pour l'ordre des éléments déjà vus (story 17.1)
  S={names:o.names,vk:vuCle(o.src),t:[o.T+bo[0],o.T+bo[1]],goldUse:o.goldUse||[],gold:o.gold||'',turn:o.turn===0||o.turn===1?o.turn:Math.random()<.5?0:1,fin:o.fin||null,sc:[0,0],src:o.src,cat:o.cat,type:TYPES[o.type]?o.type:'emoji',consigne:o.consigne||'',affichage:o.affichage||'',disp:'',imgK:null,imgN:0,pid:o.pid||null,pool:null,lvl:1,last:performance.now(),lock:false,over:false,started:false,counting:false,count:0,oral:o.oral,n:0,joues:0};
  fill();card();render();show('game');$('msg').textContent='';bandCat(o.tab||o.cat,o.court);bandFit(); // la catégorie seule, sans son type (Ced, 28/11)
  $('dgold').textContent=S.gold;
  $('f2').hidden=$('pass').hidden=o.oral;$('wait').hidden=!o.oral;$('wback').hidden=!S.pid||!!S.fin; // finale (story 16.1) : pas de « Changer d'adversaire »
  if(!o.oral)return launch();
  $('go').disabled=true;$('wst').textContent='';
  if(LINK)S.link=LINK;
  attach(S);pairTick();
}
// Configuration lue sur le formulaire de départ (le même sur l'écran du jeu et sur la régie).
function formCfg(){
  if($('gmode').value==='grid')return{mode:'grid',temps:TEMPS,pack:PACK,langue:LANGC,size:$('gsize').value,names:[...$('gnames').querySelectorAll('.gpl input')].map(x=>x.value.trim()),keys:PICK.slice(),spec:specs(),place:places().slice(0,pneed())};
  return{mode:'duel',temps:TEMPS,pack:PACK,langue:LANGC,names:[$('n0').value.trim(),$('n1').value.trim()],cat:$('cat').value};
}
// Vérifie une configuration et lance la partie. Renvoie un message d'erreur, ou '' si tout va bien.
function applyCfg(c){
  if(!c||typeof c!=='object')return T('cfg.illisible');
  const temps=c.temps===undefined?DUEL_SEC:c.temps; // ancienne régie en cache : 40 s
  if(!TEMPS_CHOIX.includes(temps))return T('cfg.illisible');
  // Édition (story 11.2) : la régie doit être sur celle de l'écran (elle s'y cale dès qu'elle reçoit gs.pack).
  if(c.pack!==undefined&&c.pack!==PACK)return T('cfg.edition',{ed:PACKS[PACK]});
  // Langue du contenu (story 13.3) : même règle. Une catégorie d'une autre langue est refusée avec son propre message.
  if(c.langue!==undefined&&c.langue!==LANGC)return T('cfg.langue',{langue:LANGUES[LANGC]});
  const horsLg=ks=>ks.filter(k=>hasCat(k)&&(DATA[k].langue||'fr')!==LANGC).map(k=>DATA[k].label);
  const horsEd=ks=>ks.filter(k=>hasCat(k)&&!enCatalogue(k)).map(k=>DATA[k].label);
  const nm=(a,n)=>Array.from({length:n},(_,i)=>(Array.isArray(a)&&typeof a[i]==='string'?a[i].replace(/\s+/g,' ').trim().slice(0,14):'')||T('joueur.n',{n:i+1}));
  if(c.mode==='grid'){
    const dim=gdim(c.size);if(!dim)return T('cfg.taille');
    const size=String(c.size),nb=dim[0]*dim[1];
    const keys=Array.isArray(c.keys)?[...new Set(c.keys)]:[];
    const miss=keys.filter(k=>!hasCat(k));
    if(miss.length)return T('cfg.inconnues',{cats:miss.join(', ')});
    const hl=horsLg(keys);if(hl.length)return T('cfg.horslangue',{langue:LANGUES[LANGC],cats:hl.join(', ')});
    const hors=horsEd(keys);if(hors.length)return T('cfg.horsedition',{ed:PACKS[PACK],cats:hors.join(', ')});
    if(keys.length!==nb)return T('cfg.nombre',{nb,taille:gdimNom(size),recues:keys.length});
    // Spécialistes (story 9.1) : une catégorie de la partie par joueur au plus, et pas deux joueurs sur la même.
    const spec=Array.from({length:nb},(_,i)=>Array.isArray(c.spec)&&typeof c.spec[i]==='string'&&c.spec[i]?c.spec[i]:null);
    const lab=k=>DATA[k]?DATA[k].label:k;
    for(const k of spec.filter(Boolean)){
      if(!keys.includes(k))return T('cfg.spec.absente',{cat:lab(k)});
      if(spec.indexOf(k)!==spec.lastIndexOf(k))return T('cfg.spec.double',{cat:lab(k)});
    }
    // Places (correctif du 18/12) : catégorie de chaque case, dans l'ordre des joueurs ; ignorée si elle ne reprend pas
    // exactement les catégories et les spécialités (ancienne régie : elles sont alors réparties au hasard, comme avant).
    const place=Array.isArray(c.place)&&c.place.length===nb&&new Set(c.place).size===nb&&c.place.every(k=>keys.includes(k))&&spec.every((k,i)=>!k||c.place[i]===k)?c.place.slice():null;
    tempsMet(temps);
    avecIntro(()=>startGrid({size,names:nm(c.names,nb),keys,spec,place}));return'';
  }
  if(c.mode==='duel'){
    const d=hasCat(c.cat)&&DATA[c.cat];if(!d)return T('cfg.inconnue');
    if(horsLg([c.cat]).length)return T('cfg.horslangue',{langue:LANGUES[LANGC],cats:d.label});
    if(horsEd([c.cat]).length)return T('cfg.horsedition',{ed:PACKS[PACK],cats:d.label});
    tempsMet(temps);
    avecIntro(()=>startDuel({names:nm(c.names,2),src:d.items,cat:d.label,type:d.type,consigne:d.consigne,affichage:d.affichage,T:TEMPS*1000,oral:true}));return'';
  }
  return T('cfg.mode');
}
$('form').onsubmit=e=>{
  e.preventDefault();
  if($('gmode').value==='grid'&&PICK.length!==pneed()){pickRender();return}
  if(isArb)return sendCfg();
  ORIGIN='screen';applyCfg(formCfg());
};

/* ---------- Édition Famille ou Pro (story 11.2) ----------
   Bascule « Édition » sur l'accueil, en tête du formulaire de départ et dans l'attente de la régie ([data-pk]).
   Changement seulement entre deux parties (accueil, préparation, configuration sur l'écran) : pendant une partie, la
   bascule est grisée avec « Changez d'édition après la partie ». L'écran du jeu fait foi : il retient l'édition
   (slc-pack), l'envoie à la régie (gs.pack) et applique celle que la régie demande (cmd « pack »). */
const PACK_LIBRE=['home','prep','local'];
function packLibre(){
  if(isArb)return!!GS&&PACK_LIBRE.includes(GS.phase)&&Date.now()-GSAT<9000&&!CFGW;
  return PACK_LIBRE.includes(gphase());
}
function packRender(){
  const libre=packLibre(),seulFr=LANGC!=='fr'; // Pro n'existe qu'en français (story 13.3)
  document.querySelectorAll('[data-pk]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.pk===PACK?'true':'false');b.disabled=!libre||seulFr&&b.dataset.pk==='pro'});
  document.querySelectorAll('[data-pkmsg]').forEach(m=>{m.hidden=(libre&&!seulFr)||isArb&&!GS;const t=libre?T('langue.pro'):T('edition.apres');if(m.textContent!==t)m.textContent=t});
  langueRender();
  document.querySelectorAll('.pkbadge:not(.hsub)').forEach(b=>b.hidden=PACK!=='pro');
  document.documentElement.dataset.pack=PACK;
}
// Écran du jeu : choix sur l'écran ou demandé par la régie. Renvoie true si l'édition est (déjà) celle demandée.
function packChoisir(p){
  if(isArb||!PACKS[p])return false;
  if(p!==PACK&&(!packLibre()||p==='pro'&&LANGC!=='fr')){packRender();return false} // Pro n'existe qu'en français (story 13.3)
  try{localStorage.setItem('slc-pack',p)}catch(e){}
  packMet(p);packRender();gsSend(true);return true;
}
document.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>tempsMet(+b.dataset.tp));tempsMet();
if(!isArb)document.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>packChoisir(b.dataset.pk)); // premier affichage : js/main.js

/* ---------- Langue (story 13.3, epic E13) ----------
   Bascule « Langue : Français | English » ([data-lg]) sous « Édition », sur l'accueil, en tête du formulaire de départ
   et dans l'attente de la régie. Mêmes règles que l'édition : changement entre deux parties seulement (packLibre),
   l'écran fait foi (slc-langue, gs.langue, cmd « langue »), tirage refait. Pro n'existe qu'en français : en anglais, la
   bascule Pro est grisée ; en Pro, la bascule English l'est, avec « L'édition Pro n'existe qu'en français ».
   Sur l'écran, l'interface suit la langue du contenu ; sur la régie, elle suit sa préférence (menu « ⋯ »). */
function langueRender(){
  const libre=packLibre(),pro=PACK==='pro';
  document.querySelectorAll('[data-lg]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.lg===LANGC?'true':'false');b.disabled=!libre||pro&&b.dataset.lg!=='fr'});
  document.querySelectorAll('[data-lgmsg]').forEach(m=>{m.hidden=(libre&&!pro)||isArb&&!GS;const t=libre?T('langue.pro'):T('langue.apres');if(m.textContent!==t)m.textContent=t});
  document.querySelectorAll('[data-rl]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rl===REG_LANGUE?'true':'false'));
  // Sous-titre du logo (story 13.4) : seulement s'il existe dans la langue (vide partout depuis la story 13.9, gardé si besoin) ; jamais avec le badge Pro.
  document.querySelectorAll('.hsub').forEach(e=>e.hidden=!T('accueil.soustitre')||PACK==='pro');
}
// Écran du jeu : choix sur l'écran ou demandé par la régie. Renvoie true si la langue est (déjà) celle demandée.
function langueChoisir(l){
  if(isArb||!LANGUES[l])return false;
  if(l!==LANGC&&(!packLibre()||PACK==='pro')){langueRender();return false}
  try{localStorage.setItem('slc-langue',l)}catch(e){}
  langueMet(l);langueRender();gsSend(true);return true;
}
/* Interface dans la langue LANG : balisage (textesAppliquer), <html lang>, puis tout ce que le code écrit lui-même.
   Appelé par langueMet (écran, ou régie « comme l'écran ») et par le choix de langue de la régie. */
/* Logo et titre de la page (story 13.9) : « Sur le carreau » en français, « On the Tiles » en anglais, selon la langue
   du contenu (LANGC : le nom du jeu auquel on joue, aussi sur une régie réglée dans l'autre langue). Les images
   [data-logo] d'index.html (accueil, attente du duel, fondu de fin, carton du sacre, régie) ont le même gabarit 1000×500 (2:1). */
// ?v= : même version que les scripts (balise <meta name="slc-version">), pour qu'un logo remplacé soit rechargé par la TV.
const LOGO_V=(v=>v?'?v='+v:'')((document.querySelector('meta[name="slc-version"]')||{}).content);
const LOGOS={fr:'assets/intro/logo.webp'+LOGO_V,en:'assets/intro/logo-en.webp'+LOGO_V};
function logosMaj(){
  const s=LOGOS[LANGC]||LOGOS.fr;
  document.querySelectorAll('img[data-logo]').forEach(i=>{if(i.getAttribute('src')!==s)i.setAttribute('src',s)});
  document.title=T('nom',null,LANGC);
}
function langueUI(){
  document.documentElement.lang=LANG;
  textesAppliquer();logosMaj();
  if(!isArb){
    pairRender();if(typeof repliquesStop==='function'&&REPL.on)repliquesStop();homeRender();
    if(typeof gmodeRender==='function')gmodeRender();
  }else if(typeof arbLangueUI==='function')arbLangueUI();
  packRender();modeRender();
}
if(!isArb)document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>langueChoisir(b.dataset.lg));
