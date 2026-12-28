/* Catégories personnelles de « Sur le carreau » (créées avec editeur.html).
 *
 * Partagé par le jeu (index.html) et l'éditeur (editeur.html) :
 * - les types de jeu (emoji, mot à trous, photos, indices, lettres mélangées, titres à l'envers) et la consigne que l'arbitre annonce
 *   à voix haute (« Annoncez : Mot à trous, retrouvez le mot complet. ») : phrase courte, « vous » ;
 * - les « indices » : plusieurs pistes visibles d'emblée, affichées en liste (renderInd) ;
 * - le « mot à trous » : lettres cachées au hasard (plus le niveau monte, plus il y en a), affichage en tuiles ;
 * - les « lettres mélangées » (melange), les « titres à l'envers » (renderEnv), les « associations » (renderAso) et
 *   les « silhouettes » de pays (renderSil),
 *   jouables mais pas dans l'éditeur ;
 * - l'enregistrement dans le navigateur : catégories dans localStorage (clé « slc-perso »),
 *   photos dans IndexedDB (base « slc-perso », magasin « photos »). Tout reste sur cet appareil,
 *   sauf à passer par la sauvegarde en fichier (exportData / importData).
 */
(function(){
  // Nom et consigne dans js/textes.js (story 13.2), lus à chaque usage pour suivre la langue.
  const TYPES={
    emoji:{get nom(){return T('type.emoji.nom')},icone:'🖼️',get consigne(){return T('type.emoji.consigne')}},
    trous:{get nom(){return T('type.trous.nom')},icone:'🔤',get consigne(){return T('type.trous.consigne')}},
    photo:{get nom(){return T('type.photo.nom')},icone:'📷',get consigne(){return T('type.photo.consigne')}},
    indices:{get nom(){return T('type.indices.nom')},icone:'🧩',get consigne(){return T('type.indices.consigne')}},
    melange:{get nom(){return T('type.melange.nom')},icone:'🔀',get consigne(){return T('type.melange.consigne')}},
    envers:{get nom(){return T('type.envers.nom')},icone:'🙃',get consigne(){return T('type.envers.consigne')}},
    // Association (story 8.1) : consigne de secours ; chaque catégorie donne en principe la sienne (champ « consigne »).
    assoc:{get nom(){return T('type.assoc.nom')},icone:'🔗',get consigne(){return T('type.assoc.consigne')}},
    // Silhouette (story 8.4) : la forme d'un pays (silhouettes.js), on donne son nom.
    silhouette:{get nom(){return T('type.silhouette.nom')},icone:'🗺️',get consigne(){return T('type.silhouette.consigne')}}
  };
  const IND_MIN=2,IND_MAX=5; // nombre d'indices par élément
  const MIN=5; // nombre minimal d'éléments pour qu'une catégorie perso apparaisse dans le jeu
  const isL=c=>/\p{L}/u.test(c);
  const first=a=>String(a).split('|')[0].trim();
  const letters=w=>[...first(w)].filter(isL).length;
  // Niveau automatique d'un mot à trous, d'après la longueur de son mot le plus long (« Léonard de Vinci » : 7 lettres).
  const autoLevel=w=>{const n=Math.max(0,...first(w).split(/[\s'’-]+/).map(x=>[...x].filter(isL).length));return n<=5?1:n<=8?2:3};
  // Niveau automatique d'un élément à indices : plus il y a d'indices, plus c'est facile (4 ou plus : 1, 3 : 2, 2 : 3).
  const autoLevelInd=n=>n>=4?1:n===3?2:3;
  /* Cache une partie des lettres, mot par mot : de 30 % au niveau 1 à 50 % au niveau 5 (story 17.1 : jusqu'à 78 % avant,
     injouable avec des mots déjà plus rares). La première lettre de chaque mot reste toujours visible, les petits mots
     (2 lettres ou moins : « de », « d' ») restent entiers ; au moins une lettre cachée en tout. « _ » = lettre cachée. */
  function masque(w,lvl){
    const ch=[...first(w).toUpperCase()],r=[0,.3,.35,.4,.45,.5][lvl]||.35,groups=[];let g=[];
    ch.forEach((c,i)=>{if(isL(c))g.push(i);else if(g.length){groups.push(g);g=[]}});if(g.length)groups.push(g);
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    let hid=0;
    groups.forEach(gr=>{
      if(gr.length<=2)return;
      // Story 17.1 : la 1re lettre de chaque mot reste toujours visible, et une autre aussi dans un mot de 3 lettres.
      const cand=shuf(gr.slice(1)),h=Math.min(gr.length-2,Math.max(1,Math.round(gr.length*r)));
      cand.slice(0,h).forEach(i=>{ch[i]='_';hid++});
    });
    if(!hid){const all=groups.flat();if(all.length>=2)ch[all[1+Math.floor(Math.random()*(all.length-1))]]='_'}
    return ch.join('');
  }
  // Niveau automatique d'un mot mélangé, d'après le nombre de lettres (5 ou moins : 1 … 12 ou plus : 5).
  const autoLevelMel=w=>{const n=letters(w);return n<=5?1:n<=7?2:n<=9?3:n<=11?4:5};
  /* Lettres mélangées, mot par mot (espaces, traits d'union et apostrophes restent en place ; les mots de 2 lettres
     ou moins aussi). Aux niveaux 1 et 2, la première lettre de chaque mot reste à sa place. Chaque mot mélangé est
     différent du mot de départ, sauf s'il n'a que des lettres identiques à déplacer. */
  function melange(w,lvl){
    const ch=[...first(w).toUpperCase()],groups=[];let g=[];
    ch.forEach((c,i)=>{if(isL(c))g.push(i);else if(g.length){groups.push(g);g=[]}});if(g.length)groups.push(g);
    const keep=lvl<=2;
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const r=ch.slice();
    groups.forEach(gr=>{
      const pos=keep?gr.slice(1):gr.slice();if(gr.length<=2||pos.length<2)return;
      const src=pos.map(i=>ch[i]),was=src.join('');let lt=src;
      for(let tr=0;tr<30&&lt.join('')===was;tr++)lt=shuf(src.slice()); // chaque mot change, si c'est possible
      pos.forEach((i,n)=>r[i]=lt[n]);
    });
    return r.join('');
  }
  // Affiche un titre « à l'envers » (texte), à une taille qui tient dans la largeur de l'élément.
  function renderEnv(el,disp){
    el.textContent='';
    const q=document.createElement('p');q.className='slcenv';q.textContent=typeof T==='function'?T('duel.envers',{titre:String(disp).trim()},typeof LANGC==='string'?LANGC:undefined):'« '+String(disp).trim()+' »'; // guillemets de la langue (story 13.5)
    const W=el.clientWidth||320,L=Math.max(8,String(disp).length+4),K=+(el.dataset.big||1);
    // Vise deux lignes au plus pour les titres longs, sans dépasser 52 px.
    q.style.fontSize=Math.max(18,Math.min(52*K,Math.floor(W*.9*2/(L*.58)),Math.floor(W/9)))+'px';
    el.appendChild(q);
    tenir(el,q,[q]);
  }
  /* Association (story 8.1) : le mot affiché en grand, sans guillemets, et la consigne de la catégorie rappelée
     au-dessus en plus petit (« Donnez le petit de l'animal »). */
  /* Silhouette (story 8.4) : la forme du pays `code` (SILHOUETTES de silhouettes.js, boîte de 1000 × 1000, forme
     centrée), en aplat doré à liseré clair, cadrée sur ses proportions (ratio) avec une petite marge. Aucun nom. */
  function renderSil(el,code){
    el.textContent='';
    const f=typeof SILHOUETTES!=='undefined'&&SILHOUETTES[code];
    if(!f)return;
    const B=1000,m=30,r=f.ratio>0?f.ratio:1,w=r>=1?B:B*r,h=r>=1?B/r:B,NS='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
    svg.setAttribute('viewBox',[(B-w)/2-m,(B-h)/2-m,w+2*m,h+2*m].map(Math.round).join(' '));
    svg.setAttribute('class','slcsil');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    p.setAttribute('d',f.d);p.setAttribute('fill-rule','evenodd');
    svg.appendChild(p);el.appendChild(svg);
  }
  /* Story 17.5 (téléphone en paysage) : un texte plus haut que sa carte rapetisse jusqu'à tenir. Ne fait rien s'il tient
     déjà (TV, ordinateur), ni sur la petite vignette de la régie. */
  function tenir(el,box,textes){
    if((el.clientWidth||0)<240)return;
    const cs=getComputedStyle(el),H=el.clientHeight-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0);
    for(let n=0;n<20&&H>0&&box.offsetHeight>H;n++)for(const x of textes)x.style.fontSize=Math.max(12,Math.floor(parseFloat(x.style.fontSize)*.92))+'px';
  }
  function renderAso(el,disp,cons){
    el.textContent='';
    const W=el.clientWidth||320,K=+(el.dataset.big||1),t=String(disp).trim(),box=document.createElement('div');
    box.className='slcaso-b';el.appendChild(box);
    if(cons){const c=document.createElement('p');c.className='slcaso-c';c.textContent=String(cons).trim();
      c.style.fontSize=Math.max(13,Math.min(22*K,Math.floor(W/18)))+'px';box.appendChild(c)}
    const q=document.createElement('p');q.className='slcaso';q.textContent=t;
    // Le mot le plus long tient sur une ligne ; deux lignes au plus pour un stimulus de plusieurs mots.
    const mots=t.split(/\s+/),L=Math.max(4,...mots.map(w=>[...w].length)),T=[...t].length;
    q.style.fontSize=Math.max(10,Math.min(64*K,Math.floor(W*.9/(L*.62)),Math.floor(W*.9*2/(T*.62)),Math.floor(W/6)))+'px';
    box.appendChild(q);
    tenir(el,box,[...box.children]);
  }
  /* Raccourci clavier en touches (story 11.4, catégories en `affichage: "touches"`, comme « Raccourcis clavier » du pack
     Pro). Le texte reste celui de la catégorie : « Ctrl (⌘) + Maj + T » (équivalent Mac d'une touche entre parenthèses,
     juste après elle), « Alt + Tab (⌘ + Tab) » (combinaison Mac entière entre parenthèses, à la fin), « F2 ».
     Rendu : chaque touche en tuile, reliées par « + » ; l'équivalent Mac d'une touche en petite tuile entre parenthèses
     à côté ; une combinaison Mac entière sur une seconde ligne, plus petite, entre parenthèses. */
  function touches(t){
    t=String(t).replace(/\s+/g,' ').trim();
    let mac=null;const m=/^(.*\S)\s*\(([^()]*\+[^()]*)\)$/.exec(t);
    if(m){t=m[1];mac=m[2]}
    const cles=s=>s.split(/\s+\+\s+/).map(k=>{const a=/^(.*\S)\s*\(([^()]+)\)$/.exec(k.trim());return a?{k:a[1],alt:a[2].trim()}:{k:k.trim()}}).filter(x=>x.k);
    return{win:cles(t),mac:mac?cles(mac):null};
  }
  function renderTouches(el,disp,cons){
    el.textContent='';
    const W=el.clientWidth||320,K=+(el.dataset.big||1),r=touches(disp),box=document.createElement('div');
    box.className='slcaso-b slck-b';el.appendChild(box);
    if(cons){const c=document.createElement('p');c.className='slcaso-c';c.textContent=String(cons).trim();
      c.style.fontSize=Math.max(13,Math.min(22*K,Math.floor(W/18)))+'px';box.appendChild(c)}
    const ligne=(ks,cl)=>{
      const p=document.createElement('p');p.className=cl;
      ks.forEach((x,i)=>{
        if(i){const plus=document.createElement('span');plus.className='slck-p';plus.textContent='+';p.appendChild(plus)}
        const g=document.createElement('span');g.className='slck-g';
        const k=document.createElement('kbd');k.className='slck';k.textContent=x.k;g.appendChild(k);
        if(x.alt){const a=document.createElement('span');a.className='slck-alt';a.append('(');const ka=document.createElement('kbd');ka.className='slck';ka.textContent=x.alt;a.append(ka,')');g.appendChild(a)}
        p.appendChild(g);
      });
      return p;
    };
    // Taille : la ligne Windows tient en largeur (longueur en caractères, touches et « + » compris).
    const len=ks=>ks.reduce((n,x)=>n+[...x.k].length+1.6+(x.alt?[...x.alt].length+2.4:0),0)+(ks.length-1)*1.6;
    const fs=Math.max(10,Math.min(64*K,Math.floor(W*.86/(len(r.win)*.66)),Math.floor(W/5)));
    const l1=ligne(r.win,'slck-l');l1.style.fontSize=fs+'px';box.appendChild(l1);
    if(r.mac){const l2=ligne(r.mac,'slck-l slck-mac');l2.style.fontSize=Math.max(9,Math.min(Math.round(fs*.62),Math.floor(W*.86/((len(r.mac)+2)*.66))))+'px';
      l2.prepend('(');l2.append(')');box.appendChild(l2)}
    tenir(el,box,[...box.children]);
    box.setAttribute('aria-label',String(disp));
  }
  // Affiche un mot masqué en tuiles, à une taille qui tient dans la largeur de l'élément.
  function renderMot(el,disp){
    el.textContent='';
    const box=document.createElement('div');box.className='slcm';
    // Un mot composé de plus de 12 caractères peut passer à la ligne après ses traits d'union (story 4.2 :
    // « Alpes-de-Haute-Provence » débordait sur un téléphone).
    const words=String(disp).split(/\s+/).filter(Boolean).flatMap(w=>[...w].length>12&&w.includes('-')?w.replace(/-/g,'-\u0001').split('\u0001').filter(Boolean):[w]),L=Math.max(1,...words.map(w=>[...w].length));
    const W=el.clientWidth||320,K=+(el.dataset.big||1); // data-big : grand écran du duel (TV), tailles maximales agrandies
    box.style.fontSize=Math.max(14,Math.min(46*K,Math.floor(W*.88/(L*1.22))))+'px';
    words.forEach(w=>{
      const g=document.createElement('span');g.className='slcm-w';
      [...w].forEach(c=>{
        const s=document.createElement('span');
        if(c==='_'){s.className='slcm-l h'}else if(isL(c)||/\d/.test(c)){s.className='slcm-l';s.textContent=c}else{s.className='slcm-p';s.textContent=c}
        g.appendChild(s);
      });
      box.appendChild(g);
    });
    box.setAttribute('aria-label',disp.replace(/_/g,T('trous.trou')).replace(/\s+/g,' '));
    el.appendChild(box);
    tenir(el,box,[box]);
  }
  // Affiche les indices (une ligne par indice dans « disp », séparées par des retours à la ligne).
  function renderInd(el,disp){
    el.textContent='';
    const lines=String(disp).split('\n').map(x=>x.trim()).filter(Boolean),ul=document.createElement('ul');ul.className='slcind';
    const L=Math.max(1,...lines.map(x=>x.length)),W=el.clientWidth||320,K=+(el.dataset.big||1);
    // Taille qui fait tenir l'indice le plus long sur deux lignes au plus.
    const FMIN=W<240?6:15; // petite vignette (régie) : on peut descendre plus bas pour qu'elle tienne
    ul.style.fontSize=Math.max(FMIN,Math.min(34*Math.min(K,1.8),Math.floor(W*.85*2/(L*.55+8)),Math.floor(W/14)))+'px';
    lines.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li)});
    ul.setAttribute('aria-label',T('indices.aria',{liste:lines.join(' ; ')}));
    el.appendChild(ul);
    // Story 10.2 : avec 4 ou 5 indices, la liste peut dépasser la hauteur de la carte (TV) : on réduit jusqu'à ce qu'elle tienne.
    const cs=getComputedStyle(el),H=el.clientHeight-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0);
    let fs=parseFloat(ul.style.fontSize);
    while(H>0&&ul.offsetHeight>H&&fs>FMIN){fs=Math.max(FMIN,Math.floor(fs*.92));ul.style.fontSize=fs+'px'}
  }
  (function css(){
    const st=document.createElement('style');
    st.textContent='.slcm{display:flex;flex-wrap:wrap;justify-content:center;gap:.25em .7em;padding:.35em .3em;line-height:1;font-family:Poppins,"DM Sans",system-ui,sans-serif}'+
      '.slcm-w{display:inline-flex;gap:.12em;white-space:nowrap}'+
      '.slcm-l{display:inline-flex;align-items:center;justify-content:center;width:1.05em;height:1.3em;border-radius:.12em;background:rgba(255,255,255,.14);border:.07em solid rgba(157,184,255,.75);color:#F4F6FF;font-weight:700}'+
      '.slcm-l.h{background:rgba(3,4,14,.55);border-style:dashed;border-color:#FFC53D}'+
      '.slcm-p{display:inline-flex;align-items:center;font-weight:700;color:#F4F6FF}'+
      '.slcind{list-style:none;margin:0 auto;padding:.3em .5em;display:grid;gap:.4em;max-width:30em;text-align:left;line-height:1.25;font-family:Poppins,"DM Sans",system-ui,sans-serif;font-weight:600;color:#F4F6FF}'+
      '.slcind li{position:relative;background:rgba(255,255,255,.1);border:.06em solid rgba(157,184,255,.6);border-radius:.3em;padding:.35em .6em .35em 1.5em;overflow-wrap:anywhere}'+
      '.slcenv{margin:0 auto;padding:.4em .5em;max-width:24em;text-align:center;line-height:1.2;font-family:Poppins,"DM Sans",system-ui,sans-serif;font-weight:700;color:#F4F6FF;overflow-wrap:anywhere;text-wrap:balance}'+
      '.slcaso-b{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-width:0}'+
      '.slcsil{display:block;width:100%;height:100%;max-width:100%;max-height:100%;overflow:visible}'+
      '.slcsil path{fill:#FFC53D;stroke:#FFF3C4;stroke-width:1.5px;stroke-linejoin:round;vector-effect:non-scaling-stroke}'+
      '.slcaso-c{margin:0 auto .35em;padding:0 .5em;text-align:center;line-height:1.2;font-family:Poppins,"DM Sans",system-ui,sans-serif;font-weight:600;color:#C9D6FF;letter-spacing:.01em}'+
      '.slcaso{margin:0 auto;padding:.1em .4em .2em;max-width:20em;text-align:center;line-height:1.1;font-family:Poppins,"DM Sans",system-ui,sans-serif;font-weight:800;color:#F4F6FF;overflow-wrap:anywhere;text-wrap:balance}'+
      '.slck-l{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.25em .3em;margin:0;line-height:1;font-family:Poppins,"DM Sans",system-ui,sans-serif;font-weight:700;color:#F4F6FF}'+
      '.slck-mac{margin-top:.5em;color:#C9D6FF;gap:.2em .25em}'+
      '.slck-g{display:inline-flex;align-items:center;gap:.2em;white-space:nowrap}'+
      '.slck{display:inline-block;min-width:1.4em;padding:.28em .45em .34em;border-radius:.22em;background:linear-gradient(#2A3C86,#16245E);border:.06em solid rgba(157,184,255,.85);box-shadow:0 .12em 0 #0A1238;font:inherit;text-align:center;color:#F4F6FF}'+
      '.slck-alt{display:inline-flex;align-items:center;gap:.08em;font-size:.6em;color:#C9D6FF}'+
      '.slck-p{color:#FFC53D;font-weight:800}'+
      '.slcind li::before{content:"";position:absolute;left:.6em;top:.82em;width:.4em;height:.4em;border-radius:50%;background:#FFC53D}';
    (document.head||document.documentElement).appendChild(st);
  })();

  // ---------- Enregistrement ----------
  const KEY='slc-perso';
  const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  function list(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');return d&&Array.isArray(d.cats)?d.cats:[]}catch(e){return[]}}
  function save(cats){localStorage.setItem(KEY,JSON.stringify({v:1,cats}))}
  let dbP=null;
  function db(){
    if(dbP)return dbP;
    return dbP=new Promise((ok,ko)=>{
      if(!window.indexedDB)return ko(new Error('IndexedDB indisponible'));
      const r=indexedDB.open('slc-perso',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});
      r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);
    });
  }
  const tx=(mode,fn)=>db().then(d=>new Promise((ok,ko)=>{const t=d.transaction('photos',mode),s=t.objectStore('photos'),r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error)}));
  const putPhoto=rec=>tx('readwrite',s=>s.put(rec));
  const getPhoto=id=>tx('readonly',s=>s.get(id));
  const delPhoto=id=>tx('readwrite',s=>s.delete(id));
  const allPhotos=()=>tx('readonly',s=>s.getAll()).then(a=>a||[]);
  function persist(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}

  // Réduit une photo (900 px pour le jeu, 200 px pour la vignette envoyée à l'arbitre).
  async function prepPhoto(file){
    let src,w,h,url=null;
    try{src=await createImageBitmap(file,{imageOrientation:'from-image'});w=src.width;h=src.height}
    catch(e){
      url=URL.createObjectURL(file);
      src=await new Promise((ok,ko)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ko(new Error('image illisible'));im.src=url});
      w=src.naturalWidth;h=src.naturalHeight;
    }
    const draw=max=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);return c};
    const big=draw(900),blob=await new Promise(ok=>big.toBlob(ok,'image/jpeg',.82)),thumb=draw(200).toDataURL('image/jpeg',.6);
    if(url)URL.revokeObjectURL(url);if(src.close)src.close();
    return{blob,thumb};
  }

  /* Catégories perso au format de categories.js, pour le jeu : { clé: {label, type, items} }.
     Mots à trous : ["mot", niveau] ; photos : [adresse de l'image, "réponse", niveau, vignette] ;
     indices : [["indice", …], "réponse", niveau].
     Seules les catégories d'au moins MIN éléments sont renvoyées. */
  async function load(){
    const cats=list(),out={};let photos={};
    if(cats.some(c=>c.type==='photo')){try{(await allPhotos()).forEach(p=>photos[p.id]=p)}catch(e){console.warn('Photos indisponibles :',e)}}
    for(const c of cats){
      let items=[];
      if(c.type==='trous')items=(c.items||[]).filter(it=>it&&it.a).map(it=>[it.a,it.l||autoLevel(it.a)]);
      else if(c.type==='indices')items=(c.items||[]).filter(it=>it&&it.a&&Array.isArray(it.c)&&it.c.length>=IND_MIN).map(it=>[it.c,it.a,it.l||autoLevelInd(it.c.length)]);
      else if(c.type==='photo')items=(c.items||[]).filter(it=>it&&it.a&&photos[it.id]).map(it=>[URL.createObjectURL(photos[it.id].blob),it.a,it.l||1,photos[it.id].thumb]);
      if(items.length>=MIN)out['perso_'+c.id]={label:c.label||'Ma catégorie',type:c.type,items,perso:true};
    }
    return out;
  }

  // Sauvegarde / restauration en fichier (pour changer d'appareil ou garder une copie).
  const toData=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});
  async function exportData(){
    const cats=list(),ph={},ids=new Set();
    cats.forEach(c=>c.type==='photo'&&(c.items||[]).forEach(it=>ids.add(it.id)));
    if(ids.size)for(const p of await allPhotos())if(ids.has(p.id))ph[p.id]={img:await toData(p.blob),thumb:p.thumb};
    return{app:'sur-le-carreau',v:1,date:new Date().toISOString(),cats,photos:ph};
  }
  async function importData(d){
    if(!d||d.app!=='sur-le-carreau'||!Array.isArray(d.cats))throw new Error('Ce fichier n’est pas une sauvegarde de Sur le carreau.');
    for(const [id,p] of Object.entries(d.photos||{})){
      if(!p||typeof p.img!=='string')continue;
      const blob=await (await fetch(p.img)).blob();await putPhoto({id,blob,thumb:p.thumb||p.img});
    }
    const cur=list(),byId=new Map(cur.map(c=>[c.id,c]));let n=0;
    d.cats.forEach(c=>{if(c&&c.id&&TYPES[c.type]&&Array.isArray(c.items)){byId.set(c.id,c);n++}});
    save([...byId.values()]);
    return n;
  }

  window.SLC_PERSO={TYPES,MIN,IND_MIN,IND_MAX,autoLevel,autoLevelInd,autoLevelMel,melange,renderEnv,renderAso,renderTouches,touches,renderSil,renderInd,masque,renderMot,letters,list,save,newId,putPhoto,getPhoto,delPhoto,allPhotos,prepPhoto,persist,load,exportData,importData};
})();
