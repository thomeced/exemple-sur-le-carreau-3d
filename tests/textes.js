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
     T() remplace les {params} et laisse les autres ;
   - anglais (story 13.4) : chaque clé et chaque bloc de TXT.fr existe dans TXT.en, avec les mêmes {params} (sauf les
     textes de l'édition Pro, qui n'existe qu'en français) ; une partie 2×2 jouée en anglais depuis une régie en
     anglais (accueil, préparation, configuration, plateau, « Détails », duel, fin) n'affiche aucun texte français de
     TXT.fr, ni sur l'écran ni sur la régie, répliques de l'animateur comprises (story 13.8).
   Le test échoue à la moindre erreur JavaScript ou console.error (une clé inconnue en est une). */
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const {lancer,ouvrirEcranEtRegie,etape,pause,ouvrirDetails,allumerEtTirer,RACINE}=require('./serveur.js');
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
  const src=fs.readFileSync(path.join(RACINE,'js/textes.js'),'utf8'),doubles=[];
  for(const part of src.split(/\nen:\{/)){const vu=new Set();for(const m of part.matchAll(/^"([^"]+)":/gm)){if(vu.has(m[1]))doubles.push(m[1]);vu.add(m[1])}} // par langue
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

  etape('anglais : mêmes clés que le français');
  const EN=bac.TXT.en,PLUS_TARD=k=>/^anim(\.prenom|\.script\.pro|\.pro$)/.test(k); // édition Pro : en français seulement (story 13.3)
  const params=v=>JSON.stringify((typeof v==='string'?v:JSON.stringify(v)).match(/\{\w+\}/g)?.sort()||[]);
  const sansEn=Object.keys(FR).filter(k=>!PLUS_TARD(k)&&!(k in EN));
  attendu(!sansEn.length,'Textes absents de TXT.en : '+sansEn.join(', '));
  const enTrop=Object.keys(EN).filter(k=>!(k in FR));
  attendu(!enTrop.length,'Textes de TXT.en sans équivalent français : '+enTrop.join(', '));
  // Répliques de l'animateur : adaptées, pas traduites, donc pas ligne à ligne ; tests/animation.js compare les champs par étape.
  const parDiff=Object.keys(EN).filter(k=>k!=='anim'&&k!=='anim.cat'&&params(FR[k])!==params(EN[k]));
  attendu(!parDiff.length,'Paramètres différents en anglais : '+parDiff.join(', '));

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
    repl:TB('attente.repliques').length+' / '+T('attente.guillemets',{t:'Ah !'}),or:AIDE_TXT.bandeau.or,
    anim:ANIM.prep[0].length,atype:ANIM_TYPE.photo[0].slice(0,10),pro:ANIM_SCRIPT_PRO[0],script:ANIM_SCRIPT.length,
    t:T('duel.ajouer',{nom:'Léa',niveau:3}),reste:T('duel.ajouer',{nom:'Léa'}),
    type:TYPES.trous.nom+' / '+TYPES.trous.consigne,ed:PACKS.pro
  }));
  attendu(v.repl==='8 / « Ah ! »','Répliques d’attente (story 15.1) : '+v.repl);
  attendu(v.or==='{n} peut utiliser sa case d’or : +5 s.','Bandeau : '+v.or);
  attendu(v.anim>0&&v.atype==='Une photo '&&v.pro==='13. Édition Pro'&&v.script>10,'Blocs de l’animation : '+JSON.stringify(v));
  attendu(v.t==='À Léa de jouer (niveau 3)'&&v.reste==='À Léa de jouer (niveau {niveau})','T() et ses paramètres : '+v.t+' / '+v.reste);
  attendu(v.type==='Mot à trous / Retrouvez le mot complet.'&&v.ed==='Pro','TYPES ou PACKS : '+v.type+' / '+v.ed);
  attendu((await jeu.evaluate(()=>document.documentElement.lang))==='fr','<html lang>');
  await jeu.close();await regie.close();

  // Partie en anglais : écran (?lang=en) et régie « comme l'écran ». Deux catégories anglaises de test en plus de
  // langues/en.js, pour une grille 2×2. À chaque étape : aucun texte français de TXT.fr visible.
  const restes=async(p,ou)=>{
    const r=await p.evaluate(()=>{
      // Répliques de l'animateur (story 13.8) comprises : encadré « To say » visible, blocs anim, anim.type et anim.script.
      const enTout=Object.values(TXT.en).map(v=>typeof v==='string'?v:JSON.stringify(v)).join('\n'),txt=document.body.innerText,out=[];
      const blocs=[TXT.fr.anim,TXT.fr['anim.type'],TXT.fr['anim.script']].flatMap(function plat(b){return typeof b==='string'?[b]:b?Object.values(b).flatMap(plat):[]});
      for(const [k,v] of Object.entries(TXT.fr).concat(blocs.map(b=>['anim…',b]))){
        if(typeof v!=='string'||/^anim\.(prenom|script\.pro)/.test(k))continue;
        for(const f of v.replace(/<[^>]+>/g,'').split(/\{\w+\}/)){const t=f.trim();if(t.length>=8&&/[a-zà-ÿ]{3}/i.test(t)&&!enTout.includes(t)&&txt.includes(t))out.push(k+' : '+t)}
      }
      return out;
    });
    attendu(!r.length,'Texte français affiché en anglais ('+ou+') : '+r.join(' | '));
  };
  const TEST=`addCats({en_t1:{label:'Test one',type:'assoc',consigne:'Give the answer',items:${JSON.stringify(Array.from({length:20},(_,i)=>['question '+(i+1),'answer '+(i+1),1+i%5]))}},
    en_t2:{label:'Test two',type:'trous',items:${JSON.stringify(['apple','banana','cherry','orange','lemon','mango','grape','peach'])}}},'famille','en');
    DOM_CAT_EN.en_t1='sport';DOM_CAT_EN.en_t2='cuisine';catsUI();`;
  const e2=await ouvrirEcranEtRegie(env,{params:'&lang=en'});
  const J=e2.jeu,Rg=e2.regie;
  await J.setViewportSize({width:1920,height:1080});await Rg.setViewportSize({width:390,height:844});
  await J.evaluate(TEST+'gsSend(true)');
  await Rg.waitForFunction(()=>LANGC==='en'&&LANG==='en');
  await Rg.evaluate(TEST+"const s=document.getElementById('gsize');s.value='2';s.dispatchEvent(new Event('change'));pdraw();pickRender()");
  etape('anglais : accueil, préparation, configuration');
  await J.waitForFunction(()=>!document.getElementById('hnprep').hidden&&/^“.+”$/.test(document.getElementById('hnqt').textContent));
  await restes(J,'préparation');await restes(Rg,'configuration');
  await Rg.click('#rmenu');await restes(Rg,'menu');await Rg.keyboard.press('Escape');
  etape('anglais : plateau');
  await Rg.click('#gosubmit');
  await J.waitForFunction(()=>!!G);
  await allumerEtTirer(J,Rg);
  for(let k=0;k<60&&await J.evaluate(()=>G.draw);k++){await J.clock.runFor(250);await pause(10)}
  await ouvrirDetails(J);await restes(J,'plateau');
  await Rg.waitForSelector('#rgrid [data-f^="sel"]');await restes(Rg,'choix de l’adversaire');
  await Rg.click('#rgrid [data-f^="sel"]');await Rg.waitForSelector('#rgrid [data-f="duel"]');
  await restes(Rg,'adversaire choisi');await restes(J,'adversaire choisi');
  etape('anglais : duel');
  await Rg.click('#rgrid [data-f="duel"]');
  await Rg.waitForSelector('#rgo:not([hidden])');await restes(Rg,'avant le duel');
  await Rg.click('#rgo');
  for(let k=0;k<30&&!(await J.evaluate(()=>S&&S.started));k++){await J.clock.runFor(500);await pause(10)}
  await Rg.waitForSelector('#bok:not([disabled])');
  await restes(J,'duel');await restes(Rg,'duel');
  await Rg.click('#bpass');await pause(200);await restes(J,'après Pass');
  for(let k=0;k<120&&!(await J.evaluate(()=>S.over));k++){await J.clock.runFor(1000);await pause(5)}
  await pause(300);await restes(J,'fin du duel');await restes(Rg,'fin du duel');
  attendu(await J.evaluate(()=>document.documentElement.lang)==='en','<html lang> en anglais');
});
