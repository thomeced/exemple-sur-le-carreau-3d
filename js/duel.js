// Sur le carreau : le duel (niveaux, tirage des éléments, cartes, chronos, bonne réponse et « Passé », envoi à la régie).
const lvl=()=>niveauPour(S.joues); // S.joues : éléments déjà joués dans ce duel (S.n compte les ticks du chrono)
function fill(){PRE.vu.clear();S.pool=LVLS.map(()=>[]).concat([[]]);for(const it of S.src)S.pool[it[2]].push(it);S.pool.forEach(p=>vusTrier(S.vk,p))}
function card(){
  const L=lvl(),order=[L,L-1,L+1,L-2,L+2,L-3,L+3,L-4,L+4].filter(l=>l>=1&&l<=LVL_MAX);
  if(!S.pool[L].length)S.pool[L]=vusTrier(S.vk,S.src.filter(x=>x[2]===L&&x!==S.cur));
  let l=order.find(x=>S.pool[x].length);
  if(!l){fill();l=order.find(x=>S.pool[x].length)}
  S.cur=S.pool[l].pop();
  S.lvl=S.cur[2]; // niveau affiché : celui de l'élément tiré
  const P=window.SLC_PERSO,t=S.type;
  S.disp=t==='trous'&&P?P.masque(S.cur[1],S.cur[2]):t==='melange'&&P?P.melange(S.cur[1],S.cur[2]):t==='photo'?'':t==='indices'?S.cur[3].clues.join('\n'):t==='envers'?S.cur[3].env:t==='assoc'?S.cur[3].aso:t==='silhouette'?S.cur[3].sil:S.cur[0];
  showCard();
  precharger();
}
/* Préchargement des photos (ENF2, TV) : la photo tirée (affichée au départ du duel) et les 3 suivantes. Les réserves
   S.pool sont déjà mélangées et card() prend le dernier élément : les suivantes sont donc connues d'avance. On prend
   aussi les 2 prochaines du niveau au-dessus, au cas où le niveau monterait. Seule la catégorie en jeu est chargée. */
const PRE={vu:new Set(),im:[]};
function precharger(){
  if(S.type!=='photo')return;
  const L=lvl(),up=Math.min(LVL_MAX,L+1),next=[S.cur].concat(S.pool[L].slice(-3).reverse(),up!==L?S.pool[up].slice(-2).reverse():[]);
  for(const it of next){
    const src=it&&it[3]&&it[3].img;if(!src||PRE.vu.has(src))continue;
    PRE.vu.add(src);const im=new Image();im.src=src;PRE.im.push(im); // garder une référence : le navigateur ne l'abandonne pas
    if(PRE.im.length>12)PRE.im.shift();
  }
}
// Carte affichée : emoji (texte), mot à trous ou lettres mélangées (tuiles), photo, indices (liste), titre à l'envers
// association (cons : consigne courte rappelée au-dessus du mot) ou silhouette de pays (disp = code). Sert aussi à la page arbitre.
function paintCard(el,type,disp,img,cons,aff){
  el.className=type==='trous'||type==='melange'?'mot':type==='photo'?'pho':type==='indices'?'ind':type==='envers'?'env':type==='assoc'?'aso':type==='silhouette'?'sil':'';
  if(type==='assoc'&&aff==='touches'&&window.SLC_PERSO){el.classList.add('touches');return SLC_PERSO.renderTouches(el,disp,cons)} // story 11.4
  if(type==='assoc'&&window.SLC_PERSO)return SLC_PERSO.renderAso(el,disp,cons);
  if(type==='silhouette'&&window.SLC_PERSO)return SLC_PERSO.renderSil(el,disp);
  if((type==='trous'||type==='melange')&&window.SLC_PERSO)return SLC_PERSO.renderMot(el,disp);
  if(type==='envers'&&window.SLC_PERSO)return SLC_PERSO.renderEnv(el,disp);
  if(type==='indices'&&window.SLC_PERSO)return SLC_PERSO.renderInd(el,disp);
  if(type==='photo'){el.textContent='';if(img){const im=new Image();im.src=img;im.alt=T('duel.photo.alt');el.appendChild(im)}else el.textContent='📷';return}
  el.textContent=disp;
}
function showCard(){
  if(!S.started){$('card').className='';$('card').textContent='';return}
  vuMarque(S.vk,S.cur); // affiché : il ne reviendra qu'après les autres (story 17.1)
  paintCard($('card'),S.type,S.disp,S.cur[3]&&S.cur[3].img,S.consigne||TYPES[S.type].consigne,S.affichage);
}
function flash(cls,txt){$('msg').className=cls;$('msg').textContent=txt;clearTimeout(flashT);flashT=setTimeout(()=>{$('msg').className='';$('msg').textContent=''},1000)}
/* Story 14.7 (Ced, 17/12) : un nom ou une catégorie trop long pour son bloc du bandeau resserre ses lettres, puis rapetisse
   jusqu'à 1,46 vw (28 px en 1920 px) ; au-delà, points de suspension. Refait seulement si le texte ou la largeur change.
   Correctif du 18/12 (titres longs) : l'onglet peut avoir une version courte (finale : la catégorie sans « Manche 2 · »),
   prise seulement si la version longue ne tient pas au plancher ; mesures refaites quand une police finit de charger
   (Poppins arrive de Google Fonts après coup : mesuré avec la police de secours, le titre restait coupé). */
function bandCat(txt,court){const e=$('dcat');e.dataset.long=txt||'';e.dataset.court=court&&court!==txt?court:'';e.dataset.fit='';e.textContent=txt||''}
function bandFit1(e,min){
  e.style.fontSize='';e.style.letterSpacing='';
  if(e.scrollWidth<=e.clientWidth)return true;
  e.style.letterSpacing='.04em';let f=parseFloat(getComputedStyle(e).fontSize);
  while(e.scrollWidth>e.clientWidth&&f>min){f=Math.max(min,f-1);e.style.fontSize=f+'px'}
  return e.scrollWidth<=e.clientWidth;
}
function bandFit(){
  const min=PAYSAGE.matches?11:Math.max(16,innerWidth*.0146); // téléphone en paysage (story 17.5) : plancher plus bas
  for(const id of ['nm0','nm1','dcat']){
    const e=$(id),long=id==='dcat'&&e.dataset.long?e.dataset.long:'',k=(long||e.textContent)+'|'+innerWidth;if(e.dataset.fit===k)continue;
    if(long&&e.textContent!==long)e.textContent=long;
    e.style.fontSize='';e.style.letterSpacing='';if(!e.clientWidth){e.dataset.fit='';continue}
    e.dataset.fit=k;
    if(!bandFit1(e,min)&&long&&e.dataset.court){e.textContent=e.dataset.court;bandFit1(e,min)}
  }
}
function bandRefit(){for(const id of ['nm0','nm1','dcat'])if($(id))$(id).dataset.fit='';if(typeof S!=='undefined'&&S&&!$('game').hidden)bandFit()}
if(document.fonts){document.fonts.ready.then(bandRefit);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',bandRefit)}
addEventListener('resize',bandRefit);
// Story 17.5 : téléphone tourné ou barre du navigateur repliée pendant le duel : l'élément est redessiné à la nouvelle taille.
{let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{
  if(typeof S!=='undefined'&&S&&S.started&&!S.over&&S.cur&&S.type!=='photo'&&!$('game').hidden)paintCard($('card'),S.type,S.disp,null,S.consigne||TYPES[S.type].consigne,S.affichage)},150)})}
function render(){
  for(let i=0;i<2;i++){
    $('nm'+i).textContent=S.names[i];
    $('tm'+i).textContent=Math.ceil(Math.max(0,S.t[i])/1000);
    const n=S.sc[i];$('sc'+i).textContent=T(n>1?'duel.trouves':'duel.trouve',{n});
    $('s'+i).classList.toggle('on',S.turn===i);
    $('s'+i).classList.toggle('low',S.t[i]<=5000);
  }
  $('who').textContent=S.counting?T('duel.depart',{n:S.count}):T('duel.ajouer',{nom:S.names[S.turn],niveau:S.lvl});
  dphase();bandRender();bandFit();
}
/* Duel en bandeau (story 5.2, docs/ux.md §5.5). Étape du duel en classe sur #game (ph-wait, ph-cd, ph-run, ph-end) ;
   zone de réponse du bandeau (#dans) : « Prêts ? », « Départ dans 3… », niveau en cours, puis la réponse après une
   bonne réponse (vert) ou un « Passé » (rouge), et le vainqueur à la fin (violet). */
const repTxt=it=>{const a=String(it&&it[1]||'').split('|')[0].trim();return a.charAt(0).toUpperCase()+a.slice(1)};
function dphase(){
  const g=$('game'),ph=S.over?'end':S.counting?'cd':S.started?'run':'wait';
  if(g.dataset.ph!==ph){g.dataset.ph=ph;g.className='ph-'+ph}
}
let bandT=0;
function bandSet(k,tag,txt,ms){
  S.band={k,tag,txt};clearTimeout(bandT);
  const me=S;if(ms)bandT=setTimeout(()=>{if(me.band&&me.band.k===k){me.band=null;if(me===S)bandRender()}},ms);
  bandRender();
}
function bandRender(){
  if(!S)return;
  const b=S.band;let k='',tag='',txt='';
  if(S.over){k='end';tag=T('duel.fin');txt=T('duel.gagne',{nom:S.names[S.turn^1]})}
  else if(b){k=b.k;tag=b.tag;txt=b.txt}
  else if(S.counting)txt=T('duel.depart',{n:S.count});
  else if(!S.started)txt=T('duel.prets');
  else k='run'; // en cours : zone vide (correctif du 18/12, Ced : « Niveau 1 · à X de répondre » n'est pas nécessaire ; la main se voit en violet)
  const d=$('dans'),c='dans'+(k?' '+k:'');
  if(d.className!==c)d.className=c;
  if($('dtxt').textContent!==txt)$('dtxt').textContent=txt;
}
// « Passé » sur un mot à trous : le mot complet s'affiche, les lettres qui manquaient en couleur.
function revele(){
  if(S.type!=='trous'||!window.SLC_PERSO)return;
  const a=String(S.cur[1]).split('|')[0].toUpperCase(),d=[...String(S.disp)];
  if([...a].length!==d.length)return;
  paintCard($('card'),'trous',a);
  const spans=[...$('card').querySelectorAll('.slcm-l,.slcm-p')];let n=0;
  [...a].forEach((c,i)=>{if(/\s/.test(c))return;const sp=spans[n++];if(sp&&d[i]==='_')sp.classList.add('r')});
}
function push(){
  if(!(S&&S.oral&&S.link))return;
  const k=S.cur[0],d={names:S.names,t:S.t.map(Math.round),sc:S.sc,turn:S.turn,card:[k,S.cur[1],S.cur[2]],disp:S.disp,lvl:S.lvl,over:S.over,lock:S.lock,started:S.started,count:S.counting?S.count:0,cat:S.cat,type:S.type,tnom:TYPES[S.type].nom,icone:TYPES[S.type].icone,consigne:S.consigne||TYPES[S.type].consigne,ccons:S.consigne?1:0,aff:S.affichage||'',gold:S.gold,md:S.pid?S.fin?2:1:0}; // md : 1 = duel en grille, 2 = manche de la finale (répliques de l'animateur, story 1.6)
  // Photo : la vignette n'est envoyée à l'arbitre qu'au changement d'image (et de temps en temps, au cas où).
  if(S.type==='photo'&&S.cur[3]&&(S.imgK!==k||++S.imgN%8===0)){d.img=S.cur[3].thumb;S.imgK=k}
  S.link.send('st',d);
}
const snd=(n,a)=>{try{window.SLC_SND&&SLC_SND.play(n,a)}catch(e){}};
// Pulsation discrète pendant le duel (sons.js) : elle s'arrête d'elle-même dès que le duel n'est plus en cours.
const ambDuel=()=>{try{window.SLC_SND&&SLC_SND.ambiance&&SLC_SND.ambiance(()=>!!(S&&S.started&&!S.over&&!$('game').hidden))}catch(e){}};
const RETOUR_MS=4000; // vainqueur affiché avant le retour automatique au plateau (story 7.2)
function finish(){
  snd('end');S.over=true;clearInterval(S.h);clearInterval(S.cd);
  if(!S.pid){const s0=S;setTimeout(()=>{if(S===s0)snd('win')},1300)} // duel simple : ce duel est toute la partie
  const w=S.turn^1;
  // « NOM » puis, à la ligne, « remporte le duel ! » (Ced, 28/11 : le point d'exclamation ne doit pas rester seul).
  const W=$('win');W.textContent='';const wn=document.createElement('span');wn.textContent=S.names[w];const wl=document.createElement('span');wl.className='wl';wl.textContent=S.fin&&S.pid?T(gfinGagne(S.pid[w])?'fin.remporte.finale':'fin.remporte.manche'):T('duel.remporte');W.append(wn,' ',wl);S.band=null;
  let res=T('duel.bilan',{a:S.names[0],na:T(S.sc[0]>1?'duel.trouves':'duel.trouve',{n:S.sc[0]}),b:S.names[1],nb:T(S.sc[1]>1?'duel.trouves':'duel.trouve',{n:S.sc[1]})});
  if(S.pid&&G){
    S.winP=S.pid[w];S.loseP=S.pid[w^1];
    const nc=G.cells.filter(c=>c.owner===S.loseP).length;
    if(!S.fin)res+=T(nc>1?'duel.prend.cases':'duel.prend.case',{a:S.names[w],n:nc,b:S.names[w^1]});
    if(goldEarns(S.winP))res+=T('duel.or.gagne',{nom:S.names[w],s:GOLD_SEC});
    $('again').textContent=T('retour.grille');
  }else $('again').textContent=T('partie.nouvelle');
  $('res').textContent=res;
  show('end');render();push();
  /* Retour automatique au plateau (story 7.2, docs/ux.md §6.2) : le vainqueur reste 4 s, puis gridAfterDuel est appelé
     seul ; « Retour à la grille » (régie ou écran) l'appelle plus tôt. Barre dorée qui se vidait retirée (Ced, 18/12). */
  if(S.pid&&G){
    const s0=S;S.retourAt=Date.now()+RETOUR_MS;
    S.retourT=setTimeout(()=>{if(S===s0&&!S.retourFait&&!$('end').hidden)gridAfterDuel()},RETOUR_MS);
  }
}
function tick(){
  const n=performance.now(),s0=Math.ceil(S.t[S.turn]/1000);S.t[S.turn]-=n-S.last;S.last=n;
  if(S.t[S.turn]<=0){S.t[S.turn]=0;render();return finish()}
  // Tic-tac des 5 dernières secondes : un son à chaque seconde franchie (5, 4, 3, 2, 1) du joueur qui a la main.
  const s1=Math.ceil(S.t[S.turn]/1000);if(s1<s0&&s1<=5)snd('urgent',s1);
  render();if(++S.n%10===0)push();
}
function launch(){
  if(!S||S.started||S.counting||S.over)return;
  S.counting=true;S.count=3;$('go').disabled=true;$('wait').hidden=true;
  const step=()=>{
    snd('beep',S.count);$('card').className='';$('card').textContent='';$('who').textContent=T('duel.depart',{n:S.count});
    $('dcdw').textContent=T('duel.commence',{nom:S.names[S.turn]});
    const n=$('dcdn');n.textContent=S.count;n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop'); // le chiffre arrive en grossissant
    render();push();
  };
  step();
  S.cd=setInterval(()=>{S.count--;if(S.count>0)return step();clearInterval(S.cd);S.counting=false;S.count=0;begin()},1000);
}
function begin(){snd('go');S.started=true;ambDuel();dphase();showCard();S.last=performance.now();S.h=setInterval(tick,100);$('wait').hidden=true;push();$('ans').focus()}
function good(){const r=repTxt(S.cur);snd('good');S.sc[S.turn]++;S.joues++;S.turn^=1;card();flash('ok',T('verdict.bonne'));bandSet('good',T('verdict.bonne'),r,1400);render();push()}
function skip(){
  if(!S.started||S.lock||S.over)return;
  S.lock=true;S.joues++;S.t[S.turn]-=3000;
  if(S.t[S.turn]<=0){S.t[S.turn]=0;render();return finish()}
  snd('pass');clearTimeout(flashT);$('msg').className='';$('msg').textContent=T('duel.cetait',{rep:S.cur[1].split('|')[0]});
  bandSet('pass',T('duel.passe.band',{nom:S.names[S.turn]}),repTxt(S.cur),1300);revele();
  render();push();
  setTimeout(()=>{if(S.over)return;S.lock=false;card();$('msg').textContent='';render();push();$('ans').focus()},1300);
}
