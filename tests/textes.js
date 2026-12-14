/* Test des textes de l'interface (story 13.2) : js/textes.js est la seule source des textes.
   Lancer depuis la racine du dépôt :   node tests/textes.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - dans js/textes.js : aucune clé en double ;
   - dans le code : chaque clé de T('…') et TB('…'), de data-t et de data-ta existe dans TXT.fr ; chaque clé de TXT.fr
     sert quelque part (pas de texte oublié) ; les blocs (aide, anim…) sont bien des blocs ;
   - index.html garde le texte français de chaque data-t et data-ta : textesAppliquer(), passé sur la page telle que le
     serveur l'envoie, ne change rien (sinon, le HTML et js/textes.js ont divergé) ;
   - écran du jeu et régie ouverts : AIDE_TXT, ANIM… se lisent (accesseurs) et les constantes sont remplies ;
     T() remplace les {params} et laisse les autres.
   Le test échoue à la moindre erreur JavaScript ou console.error (une clé inconnue en est une). */
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const {lancer,ouvrirEcranEtRegie,etape,RACINE}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

// TXT.fr, lu hors du navigateur
const bac={console,location:{search:'',hash:''},document:{documentElement:{hasAttribute:()=>false}}};vm.createContext(bac); // textes.js lit l'adresse et le balisage (story 13.3)
vm.runInContext(fs.readFileSync(path.join(RACINE,'js/textes.js'),'utf8')+';this.TXT=TXT;',bac);
const FR=bac.TXT.fr;
// Fichiers qui utilisent les textes (pas l'éditeur : hors périmètre, il ne charge textes.js que pour TYPES)
const FICHIERS=['index.html','perso.js','sons.js','intro.js',...fs.readdirSync(path.join(RACINE,'js')).filter(f=>f.endsWith('.js')&&f!=='textes.js').map(f=>'js/'+f)];
// Clés composées dans le code : préfixes autorisés (pplural : 'nb.'+w)
const COMPOSEES=['nb.'];

lancer('textes',async env=>{
  etape('clés du code');
  const src=fs.readFileSync(path.join(RACINE,'js/textes.js'),'utf8'),vu=new Set(),doubles=[];
  for(const m of src.matchAll(/^"([^"]+)":/gm)){if(vu.has(m[1]))doubles.push(m[1]);vu.add(m[1])}
  attendu(!doubles.length,'Clés en double dans js/textes.js (la dernière gagne) : '+doubles.join(', '));
  const vues=new Set(),manquent=[];
  for(const f of FICHIERS){
    const s=fs.readFileSync(path.join(RACINE,f),'utf8');
    const cles=[...s.matchAll(/\bTB?\('([^']+)'/g)].map(m=>m[1]).concat([...s.matchAll(/\bT\((?:[^()]*\?)?'([^']+)':'([^']+)'/g)].flatMap(m=>[m[1],m[2]]))
      .concat([...s.matchAll(/data-t="([^"]+)"/g)].map(m=>m[1]))
      .concat([...s.matchAll(/data-ta="([^"]+)"/g)].flatMap(m=>m[1].split(';').map(p=>p.slice(p.indexOf(':')+1).trim())));
    for(const k of cles){if(COMPOSEES.includes(k))continue;vues.add(k);if(!(k in FR))manquent.push(f+' : '+k)}
  }
  // T(cond?'a':'b',…) : les deux clés
  for(const f of FICHIERS){const s=fs.readFileSync(path.join(RACINE,f),'utf8');for(const m of s.matchAll(/'([a-z][\w]*(?:\.[\w]+)+)'/g))if(m[1] in FR)vues.add(m[1])}
  attendu(!manquent.length,'Clés absentes de TXT.fr :\n'+manquent.join('\n'));
  const orphelines=Object.keys(FR).filter(k=>!vues.has(k)&&!COMPOSEES.some(p=>k.startsWith(p)));
  attendu(!orphelines.length,'Textes de TXT.fr qui ne servent nulle part : '+orphelines.join(', '));
  for(const b of ['aide','anim','anim.type','anim.pro','anim.script'])attendu(FR[b]&&typeof FR[b]==='object','Bloc absent : '+b);
  for(const w of ['element','categorie','specialite'])attendu(typeof FR['nb.'+w]==='string'&&typeof FR['nb.'+w+'s']==='string','Pluriel absent : nb.'+w);

  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  for(const [nom,p] of [['écran',jeu],['régie',regie]]){
    etape('balisage identique à TXT.fr ('+nom+')');
    const diff=await p.evaluate(async()=>{
      const src=await (await fetch('index.html')).text();
      const d=new DOMParser().parseFromString(src,'text/html'),out=[];
      const els=[...d.querySelectorAll('[data-t],[data-ta]')],avant=els.map(e=>e.outerHTML);
      textesAppliquer(d);
      els.forEach((e,i)=>{if(e.outerHTML!==avant[i])out.push(avant[i].slice(0,160)+'\n  → '+e.outerHTML.slice(0,160))});
      return{n:els.length,out};
    });
    attendu(diff.n>80,'Trop peu d’éléments data-t : '+diff.n);
    attendu(!diff.out.length,'index.html et js/textes.js ont divergé :\n'+diff.out.join('\n'));
  }

  etape('blocs et paramètres');
  const v=await regie.evaluate(()=>({
    cartes:AIDE_TXT.cartes.map(c=>c.texte).join(' | '),or:AIDE_TXT.bandeau.or,
    anim:ANIM.prep[0].length,atype:ANIM_TYPE.photo[0].slice(0,10),pro:ANIM_SCRIPT_PRO[0],script:ANIM_SCRIPT.length,
    t:T('duel.ajouer',{nom:'Léa',niveau:3}),reste:T('duel.ajouer',{nom:'Léa'}),
    type:TYPES.trous.nom+' / '+TYPES.trous.consigne,ed:PACKS.pro
  }));
  attendu(v.cartes.includes('Chacun a 40 s.')&&v.cartes.includes('3 duels gagnés d’affilée : +5 s'),'Cartes : constantes pas remplies : '+v.cartes);
  attendu(v.or==='{n} peut utiliser sa case d’or : +5 s.','Bandeau : '+v.or);
  attendu(v.anim>0&&v.atype==='Une photo '&&v.pro==='13. Édition Pro'&&v.script>10,'Blocs de l’animation : '+JSON.stringify(v));
  attendu(v.t==='À Léa de jouer (niveau 3)'&&v.reste==='À Léa de jouer (niveau {niveau})','T() et ses paramètres : '+v.t+' / '+v.reste);
  attendu(v.type==='Mot à trous / Retrouvez le mot complet.'&&v.ed==='Pro','TYPES ou PACKS : '+v.type+' / '+v.ed);
  attendu((await jeu.evaluate(()=>document.documentElement.lang))==='fr','<html lang>');
});
