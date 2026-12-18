// Sur le carreau : grille de territoires (état G, case d'or, voisinage, noms des joueurs).
/* ---------- Grille de territoires ----------
   Une case par joueur, chacune avec une catégorie tirée au sort. Le joueur « qui a la main » défie
   le propriétaire d'une case voisine ; le duel se joue dans la catégorie de cette case. Le perdant
   est éliminé, le gagnant prend toutes ses cases et a la main pour le duel suivant. La catégorie jouée sort du jeu :
   un défenseur vainqueur hérite de celle de l'attaquant (voir gridAfterDuel). */
let G=null;
/* Case d'or : un joueur qui gagne GOLD_STREAK duels d'affilée (en attaque comme en défense) reçoit la case d'or,
   un bonus de GOLD_SEC secondes qu'il peut ajouter à son chrono au début d'un duel ultérieur (décidé avant le duel).
   Retourner sur le sol remet la série à zéro. Un seul bonus à la fois : une 3e victoire en le détenant déjà est
   sans effet (sauf s'il vient de servir dans ce duel). Le bonus est consommé à la fin du duel où il a servi ; il disparaît avec son détenteur s'il est éliminé. */
const GOLD_STREAK=3,GOLD_SEC=5;
// Le gagnant de ce duel obtiendrait-il la case d'or ? (Pas lors du dernier duel : la partie est finie ; ni lors de celui qui mène à la finale, où le bonus est interdit.)
function goldEarns(w){if(!G||w==null)return false;const p=G.players[w],spent=S&&S.goldUse&&S.goldUse.includes(w);return(!p.gold||spent)&&(p.streak||0)+1>=GOLD_STREAK&&G.players.filter(q=>q.alive).length>(FINALE?3:2)} // ni avant la finale (story 16.1)
/* Tailles de grille : valeur de #gsize → [colonnes, rangs]. 4×3 = 12 joueurs (4 colonnes, 3 rangs, plus large que
   profonde : elle remplit mieux un écran 16:9). G.size = nombre de colonnes (longueur d'un rang), G.rows = nombre de rangs ;
   la case i est au rang floor(i / G.size), colonne i % G.size. */
const GTAILLES={'2':[2,2],'3':[3,3],'4x3':[4,3],'4':[4,4]},GORDRE=['2','3','4x3','4']; // ordre d'affichage (les clés numériques passent sinon en tête)
const gdim=v=>GTAILLES[String(v)]||null;
const gdimNom=v=>{const d=gdim(v)||[2,2];return d[0]+'×'+d[1]};
const gadj=(size,a,b)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;
// Adversaires possibles : joueurs dont le territoire touche celui du joueur en cours.
function gfoes(){const f=new Set();G.cells.forEach((c,i)=>{if(c.owner!==G.ch&&G.cells.some((d,j)=>d.owner===G.ch&&gadj(G.size,i,j)))f.add(c.owner)});return[...f]}
// Cases cliquables : toutes les cases de ces adversaires (on attaque un joueur, pas une case).
function gtargets(){const f=gfoes();return G.cells.map((_,i)=>i).filter(i=>f.includes(G.cells[i].owner))}
/* ---------- Joueurs et spécialités (story 9.1) ----------
   Sous chaque nom, une catégorie attribuée (« spécialiste » de sa case) ou « Au hasard ». Noms et spécialités des
   16 places sont retenus sur l'appareil qui configure (localStorage slc-joueurs) ; une grille réduite cache les
   joueurs du bout sans les oublier. Une spécialité inconnue sur cet appareil ou hors de l'édition en cours (catégorie perso pas encore arrivée,
   ou supprimée) est ignorée sans être effacée. Le lien avec PICK est dans js/choix-categories.js (pspecMet…). */
const GMAX=16;
let gnbtnRender=null; // bouton « Joueurs et spécialités » de la régie (js/regie.js)
/* Spécialités par édition (story 11.2) et par langue (story 13.3) : SPECS = {famille: {fr, en}, pro: {fr}}, SPEC =
   celles de l'édition et de la langue du contenu en cours (PACK, LANGC). Les noms sont communs à tout.
   Anciens formats repris en français : spec en liste (avant 11.2) = Famille ; {famille: [...], pro: [...]} (11.2). */
const specLue=a=>Array.from({length:GMAX},(_,i)=>Array.isArray(a)&&typeof a[i]==='string'?a[i]:'');
const SPEC_LANGUES={famille:['fr','en'],pro:['fr']};
let NOMS=Array(GMAX).fill(''),SPECS={famille:{fr:specLue(),en:specLue()},pro:{fr:specLue()}};
try{const m=JSON.parse(localStorage.getItem('slc-joueurs')||'null');
  if(m&&Array.isArray(m.names))NOMS=Array.from({length:GMAX},(_,i)=>typeof m.names[i]==='string'?m.names[i].slice(0,14):'');
  if(m&&Array.isArray(m.spec))SPECS.famille.fr=specLue(m.spec);
  else if(m&&m.spec&&typeof m.spec==='object')for(const p of Object.keys(SPEC_LANGUES)){
    const v=m.spec[p];if(Array.isArray(v)){SPECS[p].fr=specLue(v);continue}
    if(v&&typeof v==='object')for(const l of SPEC_LANGUES[p])SPECS[p][l]=specLue(v[l]);
  }
}catch(e){}
// Spécialités de l'édition et de la langue demandées (une combinaison sans liste, comme Pro en anglais, en reçoit une vide, non retenue).
const specDe=(p,l)=>SPECS[p]&&SPECS[p][l]||specLue();
let SPEC=specDe(PACK,LANGC);
function joueursSave(){try{localStorage.setItem('slc-joueurs',JSON.stringify({names:NOMS,spec:SPECS}))}catch(e){}}
const gnb=()=>{const d=gdim($('gsize').value)||[2,2];return d[0]*d[1]};
const nomDe=i=>NOMS[i].trim()||T('joueur.n',{n:i+1});
// Spécialités en jeu : une par joueur affiché, catégorie connue ici, la première attribution d'une catégorie l'emporte.
function specs(){
  const n=gnb(),out=Array(n).fill(null),vu=new Set();
  for(let i=0;i<n;i++){const k=SPEC[i];if(k&&enCatalogue(k)&&!vu.has(k)){out[i]=k;vu.add(k)}}
  return out;
}
const specKeys=()=>specs().filter(Boolean);
const specQui=k=>specs().indexOf(k); // joueur qui a cette spécialité, ou -1
function gnamesRender(focus){
  const n=gnb(),box=$('gnames');
  box.textContent='';
  for(let i=0;i<n;i++){
    const row=document.createElement('div'),l=document.createElement('label'),inp=document.createElement('input');
    const ls=document.createElement('label'),sel=document.createElement('select');
    row.className='gpl';ls.className='gspl';
    l.append(T('joueur.n',{n:i+1}),inp);inp.maxLength=14;inp.placeholder=T('joueur.n',{n:i+1});inp.autocomplete='off';inp.value=NOMS[i];inp.id='gn'+i;
    sel.id='gs'+i;sel.setAttribute('aria-label',T('spec.aria',{nom:nomDe(i)}));
    const o0=document.createElement('option');o0.value='';o0.textContent=T('spec.hasard.option');sel.append(o0);
    for(const t of ptypes()){
      const g=document.createElement('optgroup');g.label=(TYPES[t].icone?TYPES[t].icone+' ':'')+TYPES[t].nom;
      for(const k of pkeys(t)){const o=document.createElement('option');o.value=k;o.dataset.l=plabel(k);g.append(o)}
      sel.append(g);
    }
    inp.oninput=()=>{NOMS[i]=inp.value;joueursSave()};
    inp.onchange=()=>{gspecMaj();pickRender()}; // le nouveau nom apparaît dans les autres listes et sur la puce
    sel.onchange=()=>pspecMet(i,sel.value);
    ls.append(T('prep.categorie'),sel);row.append(l,ls);box.appendChild(row);
  }
  const raz=document.createElement('button');
  raz.type='button';raz.id='gsraz';raz.className='lnk';raz.textContent=T('spec.raz');
  raz.onclick=()=>{SPEC.fill('');joueursSave();pnote(T('spec.raz.note'));gspecMaj();pickRender();$('pdraw').focus()};
  box.appendChild(raz);
  gspecMaj();
  if(focus){const el=$(focus);if(el)el.focus()}
}
// Met les listes à jour sans les refaire (le focus reste où il est) : choix de chacun, catégories prises par un autre
// joueur grisées avec son nom, libellés pour les lecteurs d'écran, bouton « Tout remettre au hasard », bouton de la régie.
function gspecMaj(){
  const sp=specs();
  sp.forEach((k,i)=>{
    const sel=$('gs'+i);if(!sel)return;
    for(const o of sel.querySelectorAll('option[data-l]')){const j=sp.indexOf(o.value),autre=j>=0&&j!==i;o.disabled=autre;o.textContent=o.dataset.l+(autre?' · '+nomDe(j):'')}
    sel.value=k||'';sel.setAttribute('aria-label',T('spec.aria',{nom:nomDe(i)}));sel.closest('.gpl').classList.toggle('spec',!!k);
  });
  const raz=$('gsraz');if(raz)raz.hidden=!sp.some(Boolean);
  if(gnbtnRender)gnbtnRender();
}
