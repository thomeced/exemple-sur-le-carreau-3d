// Sur le carreau : régie du téléphone (#arbitre) : vue selon l'étape de l'écran, configuration, arbitrage.
/* ---------- Régie (téléphone) ----------
   Connexion à l'écran du jeu (code ou QR code), configuration de la partie (formulaire #setup, déplacé ici),
   puis arbitrage. La vue suit l'étape envoyée par l'écran (message gs). Le code est retenu (localStorage
   « slc-arb-code » et adresse #arbitre=CODE) : après une mise en veille ou un rechargement, la régie se reconnecte seule. */
let RJOIN=0,RLST='',RLMODE=null,ATK='',R,L,cool=false,AFACE='',AIMG={k:null,src:null},GSAT=0,RCODE='',CFGW=null,CFGT=0,PSK='',RWIN=null;
function arbRender(){
  if(!R){$('ast').textContent=T('regie.attente.duel');$('bok').disabled=$('bpass').disabled=true;if(typeof animRender==='function')animRender();return}
  $('ast').textContent='';
  const t=R.t.slice();if(R.started&&!R.over&&!R.fige)t[R.turn]-=performance.now()-R.at;
  for(let i=0;i<2;i++){const s=$('a'+i);s.querySelector('.nm').textContent=R.names[i];s.querySelector('.tm').textContent=Math.ceil(Math.max(0,t[i])/1000);s.classList.toggle('on',R.turn===i&&!R.over);s.classList.toggle('low',t[i]<=5000)}
  // Story 5.4 : « A contre B » avant le départ ; catégorie et niveau à côté de la vignette ; réponse attendue en grand.
  const avant=!R.started&&!R.count;
  $('avs').hidden=!avant;if(avant){$('avs0').textContent=R.names[0];$('avs1').textContent=R.names[1]}
  $('acard').hidden=avant;$('rduel').querySelector('.abtns').hidden=!R.started; // verdicts seulement une fois le duel parti
  const ctx=R.cat?(R.cat+(R.started&&!R.over?T('regie.niveau',{niveau:R.lvl}):'')):'';if($('actx').textContent!==ctx)$('actx').textContent=ctx;
  const qui=R.over?T('regie.termine'):R.count?T('duel.depart',{n:R.count}):!R.started?'':T('regie.arepondre',{nom:R.names[R.turn]});
  if($('aqui').textContent!==qui)$('aqui').textContent=qui;
  $('agold').textContent=R.gold||'';
  const rep=R.started&&!R.over&&R.card?R.card[1].split('|').map(x=>x.trim()):null;
  $('arep').hidden=!rep;
  if(rep){const a=rep[0].charAt(0).toUpperCase()+rep[0].slice(1),v=rep.length>1?T('regie.aussi',{rep:rep.slice(1).join(' / ')}):'';
    if($('arept').textContent!==a){$('arept').textContent=a;
      // Réponse longue (sigles développés, story 8.2) : plus petite, pour garder les boutons de verdict à l'écran.
      $('arept').dataset.l=a.length>50?'3':a.length>30?'2':'1'}
    if($('arepv').textContent!==v)$('arepv').textContent=v}
  // Consigne à annoncer aux joueurs : en grand avant le départ, réduite à une ligne (icône, type) pendant le duel.
  $('atype').hidden=!R.consigne;
  if(R.consigne)arbConsigne(!R.started||!!R.count);
  // Vignette de l'élément (association : sans la consigne, déjà dans #atype).
  const fk=R.started?'c|'+R.card[0]+'|'+R.disp+'|'+(R.type==='photo'&&AIMG.k===R.card[0]):'n|'+(R.count||'?');
  if(fk!==AFACE){AFACE=fk;if(R.started)paintCard($('acard'),R.type||'emoji',R.disp!=null?R.disp:R.card[0],AIMG.k===R.card[0]?AIMG.src:null,null,R.aff);else{$('acard').className='';$('acard').textContent=R.count||'?'}}
  $('aans').textContent=R.over?T('regie.termine'):R.count?T('duel.depart',{n:R.count}):!R.started?T('regie.pasdemarre'):T('regie.aans',{nom:R.names[R.turn],niveau:R.lvl,rep:R.card[1].split('|').join(' / ')});
  $('bok').disabled=$('bpass').disabled=!R.started||R.over||R.lock||cool;
  if(typeof animRender==='function')animRender(); // aide à l'animation (js/animation.js, story 1.5)
}
function arbConsigne(grand){
  const ic=R.icone||'🖼️',nom=R.tnom||T('type.emoji.nom'),k=grand+'|'+ic+'|'+nom+'|'+R.consigne+'|'+R.ccons;
  if(k===ATK)return;ATK=k; // arbRender tourne toutes les 100 ms : on ne touche au texte que s'il change
  const el=$('atype');el.classList.toggle('mini',!grand);el.textContent='';
  const i=document.createElement('span');i.className='ti';i.setAttribute('aria-hidden','true');i.textContent=ic+' ';el.append(i);
  // Pendant le duel : le nom du type, ou la consigne de la catégorie quand elle a la sienne (story 8.1).
  if(!grand)return el.append(R.ccons?R.consigne:nom);
  const b=document.createElement('strong');b.textContent=T('consigne.annoncez');el.append(b);
  // « Mot à trous, retrouvez le mot complet. » : la consigne suit le nom du type, sans majuscule.
  // Une consigne de catégorie écrite sans point final (« Donnez le nom du petit ») en reçoit un.
  const c=R.consigne.trim();
  el.append(T('consigne.annonce',{nom,consigne:c.charAt(0).toLowerCase()+c.slice(1)+(/[.!?…]$/.test(c)?'':'.')}));
}
function act(a){if(!L||!R||cool)return;L.send('act',{a,c:R.card[0]});cool=true;arbRender();setTimeout(()=>{cool=false;arbRender()},700)}
$('bok').onclick=()=>act('ok');
$('bpass').onclick=()=>act('pass');
const cmd=(c,p)=>{if(L)L.send('cmd',p==null?{c}:{c,p})};
// Vue de la régie : code, attente, configuration ou partie, d'après l'étape de l'écran du jeu.
function arbView(){
  const fresh=GS&&Date.now()-GSAT<9000,ph=GS&&GS.phase;
  const v=!RCODE?'code':!GS?'wait':ph==='prep'?'cfg':ph==='play'||ph==='over'?'play':'wait';
  $('rscreen').textContent=RCODE?T(fresh?'regie.ecran.ok':'regie.ecran.connexion',{code:RCODE}):'';$('rscreen').classList.toggle('on',!!fresh);
  $('rmenu').hidden=!RCODE;if(!RCODE)menuOpen(false);
  $('rsnd').hidden=!(fresh&&GS.son&&GS.son.on&&!GS.son.ok); // son bloqué sur l'écran du jeu (story 2.9)
  wifiAide();
  $('rj').hidden=v!=='code';$('rwait').hidden=v!=='wait';$('setup').hidden=v!=='cfg';$('rl').hidden=v!=='play';
  setSteps($('rsteps'),!GS?0:v==='play'?2:1);
  let m='',b='';
  if(v==='wait'){
    if(!GS)m=T('regie.connexion',{code:RCODE});
    else if(ph==='local'){m=T('regie.local');b=T('regie.local.bouton')}
    else if(ph==='launch')m=T('regie.lancement');
    else m=T('regie.connecte');
  }
  $('rlance').hidden=!(v==='wait'&&GS&&ph!=='local');
  $('rpack').hidden=!(v==='wait'&&GS); // édition (story 11.2) : aussi en tête de « Préparez la partie »
  $('rlangue').hidden=$('rpack').hidden; // langue (story 13.3) : idem
  packRender();if(isArb)reglagesMaj();
  if(v!=='play')$('rquit').hidden=!(v==='wait'&&ph==='launch'); // partie lancée, intro en cours : on peut encore l'arrêter
  // Bascule « Lancement sur l'écran » (attente et configuration) : reflète le mode retenu par l'écran du jeu.
  const lm=GS&&GS.mode==='serieux'?'serieux':'funky';
  document.querySelectorAll('[data-lm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lm===lm?'true':'false'));
  if($('rwmsg').textContent!==m)$('rwmsg').textContent=m;
  $('rwbtn').hidden=!b;$('rwbtn').textContent=b;
  if(v==='play'){
    $('rduel').hidden=!GS.duel;
    const inf=GS.duel||(GS.grid&&!GS.grid.over&&!GS.grid.draw)?'':GS.info||'';if($('rinfo').textContent!==inf)$('rinfo').textContent=inf;
    $('rgo').hidden=!GS.wait;$('rnew').hidden=ph!=='over';$('rquit').hidden=ph!=='play';rejouerRender(ph==='over');
    $('rback').hidden=!GS.back;$('ragain').hidden=!GS.again;
  }
  gridView(v==='play'&&!GS.duel&&GS.grid);
  if(typeof animRender==='function')animRender();
}
/* Choix en grille (story 2.8) : la régie choisit l'adversaire, la case d'or, lance le duel ou retourne sur le sol.
   L'écran du jeu applique (gridCmd) et renvoie son état ; on ne reconstruit que si l'état a changé (focus gardé). */
let RGK='';
function gridView(g){
  const box=$('rgrid'),k=g?JSON.stringify(g):'';
  box.hidden=!g||g.over||g.draw;
  if(k===RGK)return;
  const fid=document.activeElement&&box.contains(document.activeElement)?document.activeElement.dataset.f:null;
  RGK=k;box.textContent='';
  if(!g||g.over||g.draw)return;
  if(g.fin){finView(box,g.fin);const f=fid&&box.querySelector('[data-f="'+fid+'"]');if(f)f.focus();return} // finale (story 16.1, js/finale.js)
  const el=(t,txt,cl)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cl)e.className=cl;return e};
  const btn=(txt,cl,f,on)=>{const b=el('button',txt,cl);b.type='button';b.dataset.f=f;b.onclick=on;return b};
  // Mini-plateau aux couleurs de la TV (story 5.4) : où sont le joueur en cours et ses adversaires possibles.
  if(g.mini){
    const m=el('div',null,'rmini'),foes=(g.foes||[]).map(x=>x[0]);const pl=GPLANS[g.mini.plan];if(pl){m.classList.add('plan',pl.cle);m.style.aspectRatio=pl.cote+' / '+pl.rangs}else{m.style.gridTemplateColumns='repeat('+g.mini.n+',minmax(0,1fr))';m.style.aspectRatio=g.mini.n+' / '+(g.mini.r||g.mini.n)}
    m.setAttribute('role','img');m.setAttribute('aria-label',g.attente?T('regie.mini.attente',{n:g.nb}):T('regie.mini',{nom:g.name}));
    g.mini.c.forEach((o,i)=>{const c=el('span');if(pl){const q=pl.rects[i],pc=(v,t)=>'calc((100% - 5px)*'+(v/t).toFixed(4);c.style.left=pc(q[0],pl.cote)+' + 4px)';c.style.top=pc(q[1],pl.rangs)+' + 4px)';c.style.width=pc(q[2],pl.cote)+' - 3px)';c.style.height=pc(q[3],pl.rangs)+' - 3px)'}c.className=o===g.ch?'me':o===g.sel?'sel':g.mini.or[o]?'or':foes.includes(o)?'foe':'';m.append(c)});
    const top=el('div',null,'rgtop');top.append(m);
    const h=el('h3',null);
    if(g.attente)h.textContent=g.pret?T('plateau.pret'):T('plateau.allume');
    else h.append(el('span',g.name,'rme'),g.sel==null?T('regie.choisit'):T('regie.defie'));
    top.append(h);box.append(top);
  }
  // Ouverture du plateau (story 7.1) : l'animateur présente les joueurs, puis l'arbitre lance le tirage du premier attaquant.
  if(g.attente){
    box.append(el('p',T('regie.presentez'),'rtip'));
    const b=btn(T('tirage.lancer'),'big rtirage','tirage',()=>cmd('tirage'));b.id='rtirage';b.disabled=!g.pret;box.append(b);
  }else if(g.sel==null){
    box.append(el('p',T('regie.touchez'),'rtip'));
    const l=el('div',null,'rfoes');
    for(const[q,name,label,icone,gold]of g.foes){
      const b=btn(name,gold?'gold':'','sel'+q,()=>cmd('sel',q));
      b.append(el('small',(icone?icone+' ':'')+label+(gold?T('regie.foe.or'):'')));
      b.setAttribute('aria-label',T('regie.defier.aria',{nom:name,cat:label}));l.append(b);
    }
    box.append(l);
    if(g.hold)box.append(el('p',T('regie.or.detient',{nom:g.name,s:GOLD_SEC})));
    else if(g.streak)box.append(el('p',T(g.streak>1?'regie.serie.n':'regie.serie',{k:g.streak,reste:(g.serie||GOLD_STREAK)-g.streak})));
    if(g.sol)box.append(btn(T('plateau.sol'),'alt','sol',()=>cmd('sol')));
  }else{
    const f=g.foes.find(x=>x[0]===g.sel);
    box.append(el('p',f?T('regie.defie.cat',{nom:g.name,adv:f[1],cat:f[2]}):T('regie.defie.adv',{nom:g.name}),'rtip'));
    for(const[q,name,on]of g.gold){
      const b=btn((on?'★ ':'☆ ')+T('or.utilise',{nom:name,s:GOLD_SEC}),'alt rgold','or'+q,()=>cmd('or',q));
      b.setAttribute('aria-pressed',on?'true':'false');box.append(b);
    }
    box.append(btn(T('prep.lancer.duel'),'big','duel',()=>cmd('duel')),btn(T('regie.changeradv'),'alt','unsel',()=>cmd('unsel')));
  }
  const again=fid&&box.querySelector('[data-f="'+fid+'"]');if(again)again.focus();
}
// Catégories perso : créées sur l'ordinateur du jeu, la régie n'en reçoit que la liste (clé, nom, type, nombre).
function persoSync(list){
  const k=JSON.stringify(list||[]);if(k===PSK)return;PSK=k;
  for(const x of Object.keys(DATA))if(DATA[x].stub)delete DATA[x];
  for(const it of Array.isArray(list)?list:[]){
    const[key,label,type,n]=Array.isArray(it)?it:[];
    if(typeof key!=='string'||hasCat(key)||!TYPES[type])continue;
    DATA[key]={label:String(label),type,items:Array.from({length:Math.max(0,Math.min(999,+n||0))},()=>['','',1]),perso:true,stub:true};
  }
  catsUI();
}
const goText=()=>$('gmode').value==='grid'?T('prep.commencer'):T('prep.lancer.duel');
function cfgDone(err){
  CFGW=null;clearTimeout(CFGT);
  $('gosubmit').textContent=goText();pickRender();
  if(err){$('gosubmit').disabled=false;$('gowhy').hidden=false;$('gowhy').textContent=err}
}
function sendCfg(){
  if(!L||CFGW)return;
  const rid=rnd();CFGW=rid;
  $('gosubmit').disabled=true;$('gosubmit').textContent=T('cfg.envoi');$('gowhy').hidden=true;
  L.send('cfg',{rid,cfg:formCfg()});
  CFGT=setTimeout(()=>{if(CFGW===rid)cfgDone(T('cfg.pasdereponse'))},8000);
}
const ronmsg=(topic,d)=>{
  if(topic==='st'){if(d.img)AIMG={k:d.card[0],src:d.img};R=d;R.at=performance.now();arbRender()}
  else if(topic==='gs'){
    GS=d;GSAT=Date.now();persoSync(d.perso);
    if(PACKS[d.pack]&&d.pack!==PACK)packMet(d.pack); // la régie se cale sur l'édition de l'écran (story 11.2)
    if(LANGUES[d.langue]&&d.langue!==LANGC)langueMet(d.langue); // et sur la langue du contenu (story 13.3)
    if(RWIN!==!!d.win){RWIN=!!d.win;if(!$('setup').hidden)pickRender()}
    if(d.phase!=='play'&&d.phase!=='over')R=null;
    arbView();
  }else if(topic==='cfgr'&&d.rid===CFGW)cfgDone(d.ok?'':d.err||T('cfg.refusee'));
};
function arbJoin(c){
  RCODE=c;try{localStorage.setItem('slc-arb-code',c)}catch(e){}
  // L'adresse garde le code : un rechargement rejoint le même écran (replaceState ne recharge pas la page).
  try{if(location.hash!=='#arbitre='+c)history.replaceState(null,'','#arbitre='+c)}catch(e){}
  guideArbitre(false); // première fois sur ce téléphone : guide de l'arbitre (js/aide.js)
  relier();
  // Une seule fois : présence toutes les 3 s (le message porte le mode choisi : l'écran du jeu adapte ses cartes
  // « Comment jouer »), rafraîchissement de la vue.
  const hi=()=>{if(L)L.send('hi',{mode:$('gmode').value})};
  $('gmode').addEventListener('change',hi);setInterval(hi,3000);setInterval(arbRender,100);setInterval(arbView,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)hi()});
}
/* (Re)lance la liaison avec l'écran RCODE. « Réessayer » l'appelle sans recharger la page (story 2.11) : un
   rechargement coupait une connexion parfois sur le point d'aboutir. */
let RLIENS=0;
function relier(){
  if(L){try{L.close()}catch(e){}L=null}
  const n=++RLIENS;RJOIN=GSAT=Date.now();RLST='';
  arbView();$('alk').textContent=$('rwlk').textContent=T('liaison.connexion');
  link(RCODE,'arb',ronmsg,(m,st)=>{if(n!==RLIENS)return;RLST=st;RLMODE=m;$('alk').textContent=$('rwlk').textContent=linkMsg(m,st)}).then(l=>{
    if(n!==RLIENS){l.close();return}
    L=l;L.send('hi',{mode:$('gmode').value});
  });
}
/* Régie qui ne joint pas l'écran (stories 2.10 et 2.11) : encadré d'aide et « Réessayer » si l'écran n'a jamais répondu
   depuis 20 s (WIFI_JOIN_MS : PeerJS met parfois plus de 10 s à relier les deux appareils), ou plus depuis 10 s pendant
   une partie (WIFI_MS : le téléphone est peut-être passé en 4G). La liaison continue d'essayer pendant ce temps.
   Écran introuvable (code inconnu) : on le dit aussi, avec le même rappel. */
const WIFI_MS=10000,WIFI_JOIN_MS=20000;
function wifiAide(){
  const box=$('rwifi'),seul=!!RCODE&&(GS?Date.now()-GSAT>WIFI_MS:Date.now()-RJOIN>WIFI_JOIN_MS);
  if(box.hidden===!seul&&(!seul||box.dataset.k===RLST))return;
  box.hidden=!seul;box.dataset.k=RLST;if(!seul)return;
  $('rwifit').textContent=(!GS&&RLST==='search'?T('wifi.introuvable',{code:RCODE}):T('wifi.joindre'))+
    T('wifi.meme');
}
$('rwifib').onclick=()=>{$('rwifi').hidden=true;relier()};
$('rj').onsubmit=e=>{
  e.preventDefault();
  const c=$('rc').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(c.length!==4){$('rc').setCustomValidity(T('regie.code.4'));$('rc').reportValidity();return}
  arbJoin(c);
};
$('rc').oninput=()=>$('rc').setCustomValidity('');
$('rwbtn').onclick=()=>cmd('prep');
$('rgo').onclick=()=>cmd('go');
$('rback').onclick=()=>cmd('back');
$('ragain').onclick=()=>cmd('grille');
if(isArb)document.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{if(b.dataset.pk!==PACK&&packLibre()&&!(b.dataset.pk==='pro'&&LANGC!=='fr'))cmd('pack',b.dataset.pk)});
if(isArb)document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{if(b.dataset.lg!==LANGC&&packLibre()&&PACK!=='pro')cmd('langue',b.dataset.lg)});
/* Langue de la régie (story 13.3, menu « ⋯ ») : Comme l'écran (par défaut), Français ou English, retenue sur le
   téléphone (slc-arb-langue). Change seulement l'interface de la régie, à tout moment : réponse attendue, consigne et
   répliques restent dans la langue du contenu (celle de l'écran), puisque ce sont les mots que les joueurs entendent. */
function regieLangue(p){
  REG_LANGUE=LANGUES[p]?p:'';
  try{if(REG_LANGUE)localStorage.setItem('slc-arb-langue',REG_LANGUE);else localStorage.removeItem('slc-arb-langue')}catch(e){}
  const l=REG_LANGUE||LANGC;if(l!==LANG){LANG=l;langueUI()}else langueRender();
}
if(isArb)document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>regieLangue(b.dataset.rl));
// Interface de la régie refaite dans la langue LANG (langueUI, js/accueil.js) : caches de rendu vidés, vues redessinées.
let REG_SEGS=[];
function arbLangueUI(){
  ATK='';RGK='';
  REG_SEGS.forEach(f=>f());
  if(typeof ANIMST!=='undefined')ANIMST.rendu='';
  if(typeof SCRIPT!=='undefined'){SCRIPT.fait=null;if(SCRIPT.ouvert)scriptConstruire()}
  if(typeof GUIDE!=='undefined'&&GUIDE.ouvert)guidePage(GUIDE.i);
  gmodeRender();$('gosubmit').textContent=CFGW?T('cfg.envoi'):goText(); // formulaire, même caché (story 13.4)
  $('alk').textContent=$('rwlk').textContent=RLMODE?linkMsg(RLMODE,RLST):T('liaison.connexion'); // état de la liaison
  arbView();arbRender();
}
if(isArb)document.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{cmd('lance',b.dataset.lm);document.querySelectorAll('[data-lm]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lm===b.dataset.lm?'true':'false'))});
$('rnew').onclick=()=>cmd('new');
$('rquit').onclick=()=>{menuOpen(false);if(confirm(T('partie.arreter.confirm')))cmd('quit')};
$('rchange').onclick=()=>{try{localStorage.removeItem('slc-arb-code')}catch(e){}location.hash='#arbitre'};
/* Menu « ⋯ » (story 5.4) : « Arrêter la partie » et « Changer d'écran », à l'écart des boutons de jeu. */
function menuOpen(on){$('rmenup').hidden=!on;$('rmenu').setAttribute('aria-expanded',String(!!on))}
$('rmenu').onclick=e=>{e.stopPropagation();menuOpen($('rmenup').hidden);if(!$('rmenup').hidden){const b=[...$('rmenup').querySelectorAll('button')].find(x=>!x.hidden);if(b)b.focus()}};
document.addEventListener('click',e=>{if(!$('rmenup').hidden&&!$('rmenup').contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rmenup').hidden){menuOpen(false);$('rmenu').focus()}});
const RRES=[]; // lignes de résumé des réglages (reglagesMonter, plus bas)
/* Configuration compacte sur le téléphone (story 5.4) : mode et taille en boutons côte à côte (les listes restent,
   masquées, et gardent toute la logique) ; réglages sur une ligne de résumé ; joueurs et catégories en tête. */
if(isArb){
  const seg=(sel,lab)=>{
    const s=$(sel),box=document.createElement('div');box.className='seg segw';box.setAttribute('role','group');
    s.classList.add('sr');s.closest('label').after(box);
    const build=()=>{box.setAttribute('aria-label',T(lab));box.textContent='';[...s.options].forEach(o=>{
      const b=document.createElement('button');b.type='button';b.textContent=sel==='gsize'?gdimNom(o.value):o.textContent;b.disabled=o.disabled;if(GPLANS[o.value])b.className='forme';if(sel==='gsize')box.classList.add('tailles');
      b.setAttribute('aria-pressed',String(o.value===s.value));
      b.onclick=()=>{if(s.value===o.value)return;s.value=o.value;s.dispatchEvent(new Event('change'));build()};box.append(b)})};
    s.addEventListener('change',build);new MutationObserver(build).observe(s,{childList:true});build();
    return build;
  };
  REG_SEGS=[seg('gmode','prep.mode'),seg('gsize','prep.taille'),()=>reglagesMaj()]; // libellés relus à chaque construction (langue, story 13.3)
  // Joueurs et catégories toujours visibles sur la régie (correctif du 18/12) : c'est le cœur de la préparation.
  $('gnames').hidden=false;
  /* Réglages compacts (correctif du 18/12) : Édition, Langue et Lancement sur l'écran tiennent sur une ligne de résumé
     (« Famille · Français · Funky ✎ »), dans l'attente et en tête de « Préparez la partie ». Un appui ouvre un panneau
     avec les trois bascules ; « OK » ou un appui à côté le referme. Pendant une partie, la ligne est grisée avec le
     message habituel. La ligne affiche ce que l'écran du jeu a retenu (il fait toujours foi). */
  const lanceForm=$('form').querySelector('[data-lm]').closest('.lmode');
  reglagesMonter($('rwait'),[$('rlance'),$('rpack'),$('rlangue')],'rres0');
  reglagesMonter($('form'),[...$('form').querySelectorAll('.pkform'),lanceForm],'rres1');
  pickRender();
}
function reglagesMonter(parent,blocs,id){
  const ligne=document.createElement('button'),pan=document.createElement('div'),ok=document.createElement('button'),msg=document.createElement('p');
  ligne.type='button';ligne.id=id;ligne.className='rres';ligne.setAttribute('aria-expanded','false');ligne.setAttribute('aria-controls',id+'p');
  pan.id=id+'p';pan.className='rrespan';pan.hidden=true;msg.className='rnote rresmsg';msg.hidden=true;
  ok.type='button';ok.className='big';ok.textContent='OK';ok.onclick=()=>{reglagesOuvrir(R0,false);ligne.focus()};
  blocs[0].before(ligne,msg,pan);pan.append(...blocs,ok);
  const R0={ligne,pan,msg,blocs};RRES.push(R0);
  ligne.onclick=e=>{e.stopPropagation();reglagesOuvrir(R0,pan.hidden)}; // pendant le lancement, le mode reste modifiable (édition et langue grisées)
  pan.onkeydown=e=>{if(e.key==='Escape'){reglagesOuvrir(R0,false);ligne.focus()}};
  reglagesMaj();
}
function reglagesOuvrir(r,on){r.pan.hidden=!on;r.ligne.setAttribute('aria-expanded',String(!!on));if(on){const b=r.pan.querySelector('button:not([disabled])');if(b)b.focus()}}
// Texte de la ligne, état grisé et visibilité (la ligne suit les bascules qu'elle contient), à chaque vue de la régie.
function reglagesMaj(){
  const lm=GS&&GS.mode==='serieux'?'serieux':'funky',libre=packLibre();
  const txt=[PACK==='pro'?T('edition.pro'):T('edition.famille'),LANGUES[LANGC],lm==='serieux'?T('lancement.serieux'):T('lancement.funky')].join(' · ');
  for(const r of RRES){
    const vu=r.blocs.some(b=>!b.hidden);r.ligne.hidden=!vu;if(!vu)reglagesOuvrir(r,false);
    if(r.txt!==txt){r.txt=txt;r.ligne.textContent=txt+' ✎'}
    r.ligne.setAttribute('aria-label',T('reglages.aria',{r:txt}));r.ligne.classList.toggle('off',!libre);
    r.msg.hidden=!vu||libre;r.msg.textContent=libre?'':T('edition.apres');
  }
}
document.addEventListener('click',e=>{for(const r of RRES)if(!r.pan.hidden&&!r.pan.contains(e.target)&&e.target!==r.ligne)reglagesOuvrir(r,false)});
/* Deuxième partie (correctif du 18/12) : après le sacre, « Rejouer avec les mêmes joueurs » (même grille, mêmes noms,
   mêmes spécialités ; les places au hasard sont tirées à nouveau) ou « Nouveaux joueurs » (noms et spécialités vidés,
   réglages d'édition, de langue et de lancement inchangés). Les deux ramènent l'écran à la préparation, prête à lancer.
   Fonction à part, appelée par arbView, pour que la fin de partie (finale) puisse s'y brancher. */
function rejouerRender(fin){$('rrejouer').hidden=$('rnouveaux').hidden=!fin}
function rejouer(nouveaux){
  if(nouveaux){NOMS.fill('');for(const p of Object.keys(SPECS))for(const l of Object.keys(SPECS[p]))SPECS[p][l].fill('');joueursSave()}
  PTOUCH=true;pdraw();gnamesRender();pnote(T(nouveaux?'regie.nouveaux.note':'regie.rejouer.note'));pickRender();
  cmd('new');
}
$('rrejouer').onclick=()=>rejouer(false);
$('rnouveaux').onclick=()=>rejouer(true);
// Retour depuis la régie : on quitte #arbitre (la page se recharge sur l'écran d'accueil).
$('arback').onclick=()=>{location.hash=''};
