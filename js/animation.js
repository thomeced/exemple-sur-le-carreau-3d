// Sur le carreau : aide à l'animation dans la régie (story 1.5).
/* ---------- Aide à l'animation (téléphone) ----------
   Encadré « 🎤 À dire » (#ranim) : 2 répliques d'animateur au plus, choisies selon l'étape de l'écran du jeu (GS, GS.grid)
   et du duel (R), avec les vrais prénoms et catégories. Masqué pendant le compte à rebours et le duel. « ↻ Autre idée »
   fait tourner les répliques de l'étape ; « Masquer » replie l'encadré (localStorage slc-anim). « Tout le script »
   (#ranfull et menu « ⋯ ») ouvre le script complet (#rscript). Source : doc « Sur le carreau : script de l'animateur ».
   Chaque réplique est un modèle : {a}, {b}… sont remplacés par animCtx() ; un modèle dont un champ manque est écarté.
   Story 1.6 : répliques propres à la catégorie du duel (ANIM_CAT), étapes de la finale, ordre mélangé à chaque soirée. */
/* Répliques (ANIM), phrase par type (ANIM_TYPE), répliques Pro (ANIM_PRO, story 11.6) et script complet (ANIM_SCRIPT) :
   dans js/textes.js (story 13.2), blocs « anim », « anim.type », « anim.pro » et « anim.script », lus dans la langue en cours. */
// Langue du contenu (LANGC, story 13.3) : l'animateur parle aux joueurs, dans la langue de l'écran, quelle que soit celle de la régie.
// Anglais adapté en story 13.8 ; les morceaux insérés dans les répliques (« et », « Léa en « Animaux » ») aussi, en LANGC.
Object.defineProperties(window,{ANIM:{get:()=>TB('anim',LANGC)},ANIM_TYPE:{get:()=>TB('anim.type',LANGC)},ANIM_PRO:{get:()=>TB('anim.pro',LANGC)},ANIM_SCRIPT:{get:()=>TB('anim.script',LANGC)},ANIM_CAT:{get:()=>TB('anim.cat',LANGC)}});
// Clé d'une catégorie d'après son nom (l'écran n'envoie que le nom) ; '' si elle n'a pas de réplique (catégorie perso).
const animCle=lab=>Object.keys(ANIM_CAT).find(k=>DATA[k]&&DATA[k].label===lab)||'';
// 2e réplique avant le départ : une phrase par type de jeu (clés de TYPES).

/* Édition Pro (story 11.6) : répliques en plus, par étape et par groupe ([1re réplique, 2e réplique]), ajoutées devant
   les répliques habituelles quand l'édition de l'écran est Pro (PACK, calé sur gs.pack). Jamais en Famille.
   Humour sur les situations de bureau, jamais sur des personnes. Pour « avant », le 2e groupe s'ajoute à la phrase du type. */

/* Étape de l'animation et valeurs des modèles, d'après l'état reçu de l'écran du jeu.
   null = rien à dire (pas de partie, ou compte à rebours et duel en cours). */
function animCtx(){
  if(typeof GS==='undefined'||!GS||!RCODE)return null;
  const ph=GS.phase,g=GS.grid;
  if(ph==='prep')return{k:'prep'};
  if(ph!=='play'&&ph!=='over')return null;
  const fin=()=>{
    if(!R||!R.over||!R.names)return null;
    const w=R.t[0]>R.t[1]?0:1;
    return{win:R.names[w],lose:R.names[1-w]};
  };
  if(ph==='over'){const f=fin();return f?{k:'sacre',...f}:{k:'sacre'}}
  if(g){
    if(g.over)return null;
    if(g.fin){ // finale (story 16.1) : {ch} choisit l'ordre ; {a} commence la manche contre {b}
      const f=g.fin;
      if(f.ph==='ordre')return{k:'finOrdre',ch:f.a,foe1:f.b};
      if(f.ph==='pret')return{k:'finPret',a:f.first,b:f.first===f.a?f.b:f.a,cat:f.cat,ck:animCle(f.cat)};
      if(f.ph==='mystere')return{k:'finMystere',a:f.a,b:f.b};
      return null;
    }
    if(g.attente){
      const sp=(g.spec||[]).map(x=>T('anim.spec',{nom:x[0],cat:x[1]},LANGC)),spec=sp.length<2?sp.join(''):sp.slice(0,-1).join(', ')+T('et',null,LANGC)+sp[sp.length-1];
      return spec?{k:'attente',nb:g.nb?String(g.nb):'',suite:'specialistes',spec}:{k:'attente',nb:g.nb?String(g.nb):''};
    }
    if(g.draw)return{k:'tirage'};
    const foes=g.foes||[],noms=foes.map(f=>f[1]),liste=noms.length<2?noms.join(''):noms.slice(0,-1).join(', ')+T('et',null,LANGC)+noms[noms.length-1];
    // Voisin taquiné : pas toujours le premier de la liste, mais le même tant que le choix est à l'écran.
    const t=foes.length?foes[(g.name.length+noms.join('').length)%foes.length]:[];
    const v={ch:g.name,foes:liste,foe1:t[1],cat1:t[2]};
    if(g.sel!=null){
      const f=foes.find(x=>x[0]===g.sel);if(f){v.foe=v.def=f[1];v.att=g.name;v.cat=f[2];v.ck=animCle(f[2])}
      const or=(g.gold||[]).filter(x=>x[2]).map(x=>x[1]);
      if(or.length)return{k:'defiOr',suite:'defi',...v,orq:or.join(T('et',null,LANGC))};
      return{k:'defi',...v};
    }
    const vivants=g.mini?new Set(g.mini.c).size:0;
    if(vivants===2)return{k:'dernier',...v};
    if(g.hold&&g.streak===(g.serie||GOLD_STREAK))return{k:'or',suite:'choix',...v};
    return{k:g.sol&&g.streak>0?'choixSol':'choix',...v};
  }
  if(!R||GS.duel&&R.over)return null; // un nouveau duel s'ouvre : on attend son premier message
  if(R.over){const f=fin();return f?{k:R.md===2?'finManche':'fin',cat:R.cat,ck:animCle(R.cat),...f}:null} // R.md : 2 = manche de la finale
  if(R.started||R.count)return null; // l'arbitre arbitre : rien d'autre à l'écran
  const cs=String(R.consigne||'').trim(),point=/[.!?…]$/.test(cs)?'':'.',consigne=cs?cs.charAt(0).toLowerCase()+cs.slice(1)+point:'';
  return{k:'avant',a:R.names[0],b:R.names[1],cat:R.cat,ck:animCle(R.cat),type:R.type,consigne,...(R.md===1?{att:R.names[0],def:R.names[1]}:{})}; // en grille, l'attaquant est le premier
}
// Temps de la partie : celui de l'écran une fois lancée, sinon celui que ce téléphone va demander (story 17.1).
const animTemps=()=>typeof GS!=='undefined'&&GS&&GS.temps&&(GS.phase==='play'||GS.phase==='over')?GS.temps:TEMPS;
const ANIMST={k:'',n:0,vus:{},rendu:'',cache:false};
try{ANIMST.cache=localStorage.getItem('slc-anim')==='0'}catch(e){}
// Plateaux à 5 et 6 joueurs (stories 12.3 et 12.4) : la case d'or s'y gagne en deux duels, pas en trois.
const animSerie=s=>typeof GS!=='undefined'&&GS&&GS.grid&&GS.grid.serie===2?s.replace(/trois (duels|victoires)/gi,(m,x)=>(m[0]==='T'?'Deux ':'deux ')+x).replace(/three (duels|wins|in a row)/gi,(m,x)=>(m[0]==='T'?'Two ':'two ')+x):s;
const animFill=(m,v)=>{let ok=true;const s=m.replace(/\{(\w+)\}/g,(_,x)=>{if(v[x]==null||v[x]==='')ok=false;return v[x]==null?'':v[x]});return ok?animSerie(tempsTxt(s,animTemps())):null};
// Ordre tiré au hasard une fois par soirée, liste par liste : tout passe avant de revenir, et la soirée suivante diffère (story 1.6).
const ANIMORD=new WeakMap();
const animOrdre=l=>{if(!l||l.length<2)return l||[];if(!ANIMORD.has(l))ANIMORD.set(l,shuffle(l.slice()));return ANIMORD.get(l)};
/* Répliques de la catégorie (story 1.6), devant ou derrière les répliques habituelles du 2e groupe :
   devant à l'adversaire choisi, à la manche de finale prête et à la fin du duel ; derrière la phrase du type avant le départ. */
const ANIM_CAT_ETAPES={defi:[0,1],finPret:[0,1],fin:[1,1],finManche:[1,1],avant:[0,0]}; // étape : [avant ou après le duel, devant]
// Répliques de l'étape : la 1re de chaque groupe, décalée de n (« Autre idée »), en écartant les modèles incomplets.
function animLignes(c){
  const e=ANIM[c.k];if(!e)return[];
  const grp=[animOrdre(e[0]),animOrdre(e[1]===null?(ANIM_TYPE[c.type]||[]):e[1])];
  if(c.suite&&ANIM[c.suite])grp[1]=animOrdre(ANIM[c.suite][0]); // case d'or : l'annonce passe d'abord, puis le choix habituel
  // Édition Pro (story 11.6) : répliques Pro devant les habituelles (pour une suite, celles de la 1re réplique de la suite).
  if(typeof PACK!=='undefined'&&PACK==='pro'){
    const p=ANIM_PRO[c.k]||[],ps=c.suite&&ANIM_PRO[c.suite]?ANIM_PRO[c.suite][0]:null;
    grp[0]=(p[0]||[]).concat(grp[0]||[]);
    grp[1]=(ps||p[1]||[]).concat(grp[1]||[]);
  }
  const et=ANIM_CAT_ETAPES[c.k],lc=et&&c.ck&&ANIM_CAT[c.ck]?animOrdre(ANIM_CAT[c.ck][et[0]]):[];
  const plein=p=>(p||[]).map(m=>animFill(m,c)).filter(Boolean),vus=ANIMST.vus[c.k]||0,out=[];
  grp.forEach((p,i)=>{
    // Les répliques habituelles tournent d'un duel à l'autre ; celles de la catégorie restent à leur place, devant ou derrière.
    const ok=plein(p),d=ok.length?vus%ok.length:0,h=ok.slice(d).concat(ok.slice(0,d)),k=i===1?plein(lc):[],l=et&&et[1]?k.concat(h):h.concat(k);
    if(l.length)out.push(l[ANIMST.n%l.length]);
  });
  return out.slice(0,2);
}
function animRender(){
  const box=$('ranim');if(!box)return;
  const c=isArb?animCtx():null;
  box.hidden=!c;
  if(!c){ANIMST.rendu='';return}
  if(c.k!==ANIMST.k){ANIMST.k=c.k;ANIMST.n=0;ANIMST.vus[c.k]=(ANIMST.vus[c.k]||0)+1} // chaque retour à l'étape montre d'autres répliques
  const l=animLignes(c),key=ANIMST.cache+'|'+l.join('\n');
  if(key===ANIMST.rendu)return; // arbRender tourne toutes les 100 ms : on ne touche au DOM que si ça change
  ANIMST.rendu=key;
  $('ranbody').hidden=ANIMST.cache;box.classList.toggle('replie',ANIMST.cache);
  $('ranhide').textContent=ANIMST.cache?T('anim.afficher'):T('anim.masquer');$('ranhide').setAttribute('aria-expanded',String(!ANIMST.cache));
  $('ranext').hidden=ANIMST.cache;
  const ul=$('ranl');ul.textContent='';
  for(const t of l){const li=document.createElement('li');li.textContent=t;ul.append(li)}
}
$('ranext').onclick=()=>{ANIMST.n++;animRender()};
$('ranhide').onclick=()=>{ANIMST.cache=!ANIMST.cache;try{localStorage.setItem('slc-anim',ANIMST.cache?'0':'1')}catch(e){}animRender()};

/* Script complet (#rscript) : par-dessus la régie, construit une fois à la première ouverture.
   Blocs : ['p', texte] paragraphe, ['q', texte] réplique à dire, ['ul', [lignes]] liste. */

// Édition Pro (story 11.6) : une partie de plus à la fin du script, seulement quand l'écran est en Pro.
Object.defineProperty(window,'ANIM_SCRIPT_PRO',{get:()=>[T('anim.script.pro.titre',null,LANGC),[
  ['p',T('anim.script.pro.p',null,LANGC)],
  ['q',ANIM_PRO.prep[0][0]],['q',ANIM_PRO.prep[1][1]],
  ['ul',[ANIM_PRO.attente[1][0],ANIM_PRO.choix[1][0],ANIM_PRO.avant[1][0],ANIM_PRO.defi[1][0],ANIM_PRO.or[1][0],ANIM_PRO.tirage[1][0],ANIM_PRO.fin[1][0].replace('{lose}',T('anim.prenom',null,LANGC))]],
  ['q',ANIM_PRO.sacre[0][0].replace('{win}',T('anim.prenom',null,LANGC))],['q',ANIM_PRO.sacre[1][0]]]]});
const SCRIPT={ouvert:false,retour:null,fait:false};
function scriptConstruire(){
  const ed=typeof PACK!=='undefined'?PACK:'famille';
  const cle=ed+'|'+LANGC+'|'+animTemps(); // refait quand l'édition ou la langue du contenu change (story 13.3)
  if(SCRIPT.fait===cle)return;SCRIPT.fait=cle;
  const b=$('rscbody'),el=(t,x,cl)=>{const e=document.createElement(t);if(x!=null)e.textContent=tempsTxt(x,animTemps());if(cl)e.className=cl;return e};
  b.textContent='';
  for(const[titre,blocs]of ed==='pro'?ANIM_SCRIPT.concat([ANIM_SCRIPT_PRO]):ANIM_SCRIPT){
    const s=el('section');s.append(el('h3',titre));
    for(const[t,x]of blocs){
      if(t==='ul'){const u=el('ul');x.forEach(l=>u.append(el('li',l)));s.append(u)}
      else s.append(el(t==='q'?'blockquote':'p',x));
    }
    b.append(s);
  }
}
function scriptOuvrir(depuis){
  if(SCRIPT.ouvert)return;scriptConstruire();
  SCRIPT.ouvert=true;SCRIPT.retour=depuis||null;
  $('rscript').hidden=false;$('rscbody').scrollTop=0;document.documentElement.classList.add('slc-script');
  $('rsct').focus();
}
function scriptFermer(){
  if(!SCRIPT.ouvert)return;SCRIPT.ouvert=false;
  $('rscript').hidden=true;document.documentElement.classList.remove('slc-script');
  const r=SCRIPT.retour&&!SCRIPT.retour.hidden&&SCRIPT.retour.offsetParent?SCRIPT.retour:$('rmenu').hidden?$('rhelp'):$('rmenu');r.focus();
}
$('ranfull').onclick=()=>scriptOuvrir($('ranfull'));
$('rscr').onclick=()=>{menuOpen(false);scriptOuvrir($('rmenu'))};
$('rscclose').onclick=scriptFermer;
$('rscript').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();scriptFermer()}});
