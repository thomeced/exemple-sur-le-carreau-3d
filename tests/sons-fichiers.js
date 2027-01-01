/* Test des bruitages en fichiers (stories 6.2, 17.11 et 17.13).
   Lancer depuis la racine du dépôt :   node tests/sons-fichiers.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - les 30 fichiers de assets/sons/ sont téléchargés avec la version des fichiers (?v=) et décodés après un geste ;
   - compte à rebours (3, 2 et 1), départ, bonne réponse, fin du tirage, case d'or gagnée et utilisée, « Passé » et ses
     secondes, 5 dernières secondes, temps écoulé, allumage et tirage jouent un fichier, sans oscillateur, chacun le sien
     quand ils sont numérotés ; les autres sons (capture, adversaire choisi, battements de la finale…) restent synthétisés ;
   - la montée du tirage s'arrête avec lui ;
   - en jeu : « Passé » joue ses trois secondes, l'allumage un son par rang, le tirage ses battements et sa montée ;
   - le battement de cœur tombe avec le chiffre du chrono, une fois par seconde, y compris après une bonne réponse (chrono
     figé : pas de battement), et s'arrête avec le duel ;
   - la musique du duel (story 17.13) part avec le chrono, garde son temps fort sur chaque battement de cœur, même quand la main
     passe à un chrono décalé, baisse chronos figés et dans les 5 dernières secondes, se tait sons coupés et s'arrête avec le duel ;
   - fichiers illisibles (ou absents) : les sons synthétisés d'origine jouent à leur place, sans erreur ;
   - la régie (#arbitre) ne télécharge aucun son.
   On n'écoute rien : on observe les nœuds Web Audio démarrés. L'écoute se fait sur la TV (docs/test-reel.md, A1.10).
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {lancer,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

// Espion : buffers décodés, et nœuds démarrés (oscillateurs, sources de buffer décodé, boucles).
const espion=()=>{
  const dec=new WeakSet();window.__nd={osc:0,fic:0,boucle:0,stop:0};
  const D=BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData=function(...a){return D.apply(this,a).then(d=>{dec.add(d);return d})};
  const O=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.__nd.osc++;return O.apply(this,a)};
  const S=AudioBufferSourceNode.prototype.start,T=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...a){if(dec.has(this.buffer)){window.__nd.fic++;if(this.loop)window.__nd.boucle++}return S.apply(this,a)};
  AudioBufferSourceNode.prototype.stop=function(...a){if(dec.has(this.buffer))window.__nd.stop++;return T.apply(this,a)};
};
const zero=p=>p.evaluate(()=>{for(const k in window.__nd)window.__nd[k]=0});
const nd=p=>p.evaluate(()=>({...window.__nd}));

lancer('sons-fichiers',async env=>{
  etape('téléchargement et décodage');
  const jeu=await env.page('jeu');
  await jeu.addInitScript(espion);
  await jeu.addInitScript(()=>{try{localStorage.setItem('slc-sons','1')}catch(e){}});
  const demandes=[];jeu.on('request',r=>{if(r.url().includes('/assets/sons/'))demandes.push(r.url())});
  await jeu.goto(env.url+'index.html?mode=funky');
  await jeu.waitForSelector('#hncode:text-matches("^[A-Z0-9]{4}$")');
  const v=await jeu.getAttribute('meta[name="slc-version"]','content');
  attendu(demandes.length===30,'Fichiers son demandés : '+demandes.length+' au lieu de 30');
  attendu(demandes.every(u=>u.endsWith('?v='+v)),'Fichier son sans la version des fichiers : '+demandes.find(u=>!u.endsWith('?v='+v)));
  await jeu.mouse.click(5,5); // le geste qui débloque le son et lance le décodage
  await jeu.waitForFunction(()=>SLC_SND.prets().length===30,null,{timeout:10000})
    .catch(async()=>{throw new Error('Fichiers décodés : '+(await jeu.evaluate(()=>SLC_SND.prets().join(', '))))});
  await pause(600); // carillon du déblocage

  etape('sons en fichiers');
  for(const [nom,arg] of [['beep',3],['beep',2],['beep',1],['go'],['good'],['impact'],['gold'],['bonus'],['pass'],['end'],['trace'],['pulse'],
    ...[1,2,3].map(n=>['coup',n]),...[5,4,3,2,1].map(n=>['urgent',n]),...[1,2,3,4,5,6].map(n=>['rang',n]),...[0,1,2,3,4].map(n=>['tirage',n])]){
    await zero(jeu);
    await jeu.evaluate(([n,a])=>SLC_SND.play(n,a),[nom,arg]);
    const r=await nd(jeu);
    attendu(r.fic===1&&r.osc===0,`« ${nom}${arg?' '+arg:''} » : ${r.fic} fichier(s), ${r.osc} oscillateur(s) (attendu : 1 fichier, aucun oscillateur)`);
  }

  etape('sons restés synthétisés');
  for(const [nom,arg] of [['tick'],['tock'],['select'],['capture'],['win']]){
    await zero(jeu);
    await jeu.evaluate(([n,a])=>SLC_SND.play(n,a),[nom,arg]);
    const r=await nd(jeu);
    attendu(r.fic===0&&r.osc>0,`« ${nom} » : ${r.fic} fichier(s), ${r.osc} oscillateur(s) (attendu : synthétisé)`);
  }

  etape('montée du tirage');
  await jeu.evaluate(()=>{if(!SLC_SND.enabled())SLC_SND.toggle()});await pause(100);await zero(jeu);
  await jeu.evaluate(()=>{window.__tir=true;SLC_SND.montee(()=>window.__tir)});await pause(250);
  r=await nd(jeu);attendu(r.fic===1&&r.stop===0,'Montée du tirage : '+JSON.stringify(r));
  await jeu.evaluate(()=>{window.__tir=false});await pause(250);
  attendu((await nd(jeu)).stop===1,'La montée continue après le tirage');

  etape('en jeu : allumage, tirage, « Passé »');
  await jeu.evaluate(()=>{window.__s=[];const p=SLC_SND.play,m=SLC_SND.montee;
    SLC_SND.play=(n,a)=>{window.__s.push(n+(a==null?'':a));return p(n,a)};SLC_SND.montee=f=>{window.__s.push('montee');return m(f)}});
  const sons=()=>jeu.evaluate(()=>window.__s.splice(0).filter(x=>x!=='pulse')); // battements vérifiés plus bas
  await jeu.evaluate(()=>{window.SLC_INTRO_DONE=true}); // pas d'intro avant la partie
  attendu(!await jeu.evaluate(()=>applyCfg({mode:'grid',size:'3',names:[],keys:catalogue().slice(0,9),pack:PACK})),'Partie refusée');
  await jeu.waitForFunction(()=>G&&G.lit==='attente',null,{timeout:15000});
  let l=await sons();attendu(l.join()==='trace,rang1,rang2,rang3','Sons de l’allumage : '+l);
  await jeu.evaluate(()=>gdrawOpen());await jeu.waitForFunction(()=>window.__s.includes('impact'),null,{timeout:15000});
  l=await sons();attendu(l[0]==='montee'&&l[1]==='tirage0'&&l.filter(x=>x==='montee').length===1&&l.filter(x=>/^tirage/.test(x)).length>20&&l[l.length-1]==='impact','Sons du tirage : '+l);
  await jeu.waitForFunction(()=>!G.draw,null,{timeout:8000});
  await jeu.evaluate(()=>{const c=G.cells.findIndex(c=>c.owner!==G.ch);G.sel=G.cells[c].owner;startGridDuel();launch()});
  await jeu.waitForFunction(()=>S.started,null,{timeout:8000});await sons();
  await jeu.evaluate(()=>{S.t[S.turn]=20400;skip()});await jeu.waitForFunction(()=>!S.lock,null,{timeout:8000});
  l=await sons();attendu(l.join()==='pass,coup1,coup2,coup3','Sons du « Passé » : '+l);
  await jeu.evaluate(()=>{S.t[S.turn]=1300;skip()});await jeu.waitForFunction(()=>S.over,null,{timeout:8000});
  l=await sons();attendu(l.join()==='pass,urgent1,end','Sons d’un « Passé » qui fait perdre : '+l);

  etape('battement de cœur calé sur le chrono');
  await jeu.evaluate(()=>{clearTimeout(S.retourT);S.retourFait=true;clearInterval(S.h)});
  const m=await jeu.evaluate(async()=>{
    const B=[],p=SLC_SND.play,dort=t=>new Promise(r=>setTimeout(r,t));
    SLC_SND.play=(n,a)=>{if(n==='pulse')B.push(performance.now());return p(n,a)};
    S.over=false;S.t=[30000,30370];S.turn=0;S.lock=S.fige=false;S.verdict=null;render();
    let der=['30','31'];const lus=[];
    const R=render;render=()=>{R();const v=[0,1].map(i=>document.getElementById('tm'+i).textContent);if(v.join()!==der.join()){lus.push({t:performance.now(),s:[...S.t]});der=v}};
    S.last=performance.now();S.h=setInterval(tick,100);
    await dort(3450);const g0=performance.now();good();await dort(950);const g1=performance.now();await dort(3300);
    S.over=true;clearInterval(S.h);const n=B.length;await dort(1300);
    render=R;SLC_SND.play=p;
    return {B,lus,g0,g1,apres:B.length-n};
  });
  attendu(m.B.length>=6,'Battements : '+m.B.length);
  attendu(m.B.length===m.lus.length,`${m.B.length} battements pour ${m.lus.length} changements de chiffre`);
  m.B.forEach((b,i)=>attendu(Math.abs(m.lus[i].t-b)<40,`Battement ${i+1} décalé du chiffre de ${Math.round(m.lus[i].t-b)} ms`));
  // Le chiffre change pile à la seconde (à 40 ms près), pas au passage suivant de tick().
  m.lus.forEach((x,i)=>{const r=Math.min(...x.s.map(v=>(1000-v%1000)%1000));attendu(r<40,`Chiffre ${i+1} en retard de ${Math.round(r)} ms sur la seconde`)});
  attendu(!m.B.some(b=>b>m.g0&&b<m.g1),'Battement pendant que les chronos sont figés');
  attendu(m.apres===0,'Le battement continue après le duel');

  etape('musique du duel');
  const mu=await jeu.evaluate(async()=>{
    const B=[],V=[],p=SLC_SND.play,dort=t=>new Promise(r=>setTimeout(r,t)),pos=()=>SLC_SND.musique.pos();
    const A=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,...a){V.push(v);return A.call(this,v,...a)};
    SLC_SND.play=(n,a)=>{if(n==='pulse')B.push(pos());return p(n,a)};
    S.over=false;S.started=true;S.t=[30000,30370];S.turn=0;S.lock=S.fige=false;S.verdict=null;$('game').hidden=false;render();
    S.last=performance.now();S.h=setInterval(tick,100);musiqueDuel();const depart=pos();
    await dort(2450);const v0=V.splice(0);good();await dort(500);const figee=pos(),v1=V.splice(0);await dort(2800);const v2=V.splice(0);
    S.t[S.turn]=5600;await dort(900);const v3=V.splice(0);S.t[S.turn]=20000;await dort(100);
    SLC_SND.toggle();await dort(150);const muet=pos();SLC_SND.toggle();await dort(1300);const reprise=B[B.length-1];
    S.over=true;clearInterval(S.h);await dort(150);const apres=pos();
    AudioParam.prototype.setTargetAtTime=A;SLC_SND.play=p;return {B,depart,figee,v0,v1,v2,v3,muet,reprise,apres};
  });
  const ecart=x=>Math.abs(x-Math.round(x)),pres=(v,x)=>v.some(y=>Math.abs(y-x)<.001);
  attendu(mu.depart!=null&&mu.depart<.1,'La musique ne part pas avec le chrono : '+mu.depart);
  attendu(mu.B.length>=6&&mu.B.filter(x=>x!=null).length>=6,'Battements avec la musique : '+mu.B);
  mu.B.slice(0,4).concat(mu.reprise).forEach((x,i)=>attendu(ecart(x)<.06,`Battement ${i+1} décalé de la musique de ${Math.round(ecart(x)*1000)} ms (${mu.B})`));
  attendu(mu.figee!=null,'La musique s’arrête quand les chronos sont figés');
  attendu(pres(mu.v0,.21)&&pres(mu.v1,.21*.35)&&pres(mu.v2,.21)&&pres(mu.v3,.105),'Volumes de la musique : '+JSON.stringify([mu.v0,mu.v1,mu.v2,mu.v3]));
  attendu(mu.muet===null,'La musique continue sons coupés');
  attendu(mu.apres===null,'La musique continue après le duel');

  etape('fichiers illisibles : sons synthétisés');
  const j2=await env.page('jeu sans fichiers');
  await j2.addInitScript(espion);
  await j2.addInitScript(()=>{try{localStorage.setItem('slc-sons','1')}catch(e){}});
  await j2.route('**/assets/sons/**',x=>x.fulfill({status:200,contentType:'audio/mpeg',body:'pas un son'})); // un 404 serait compté comme erreur par le navigateur
  await j2.goto(env.url+'index.html?mode=funky');
  await j2.waitForSelector('#hncode:text-matches("^[A-Z0-9]{4}$")');
  await j2.mouse.click(5,5);await pause(800);
  attendu((await j2.evaluate(()=>SLC_SND.prets().length))===0,'Des fichiers illisibles sont annoncés prêts');
  for(const [nom,arg] of [['beep',1],['go'],['good'],['impact'],['gold'],['bonus'],['pass'],['coup',2],['urgent',3],['end'],['trace'],['pulse'],['rang',2],['tirage',1]]){
    await zero(j2);
    await j2.evaluate(([n,a])=>SLC_SND.play(n,a),[nom,arg]);
    const q=await nd(j2);
    attendu(q.fic===0&&q.osc>0,`Sans fichier, « ${nom} » ne joue pas le son synthétisé`);
  }

  etape('la régie ne télécharge pas les sons');
  const regie=await env.page('régie');
  const dr=[];regie.on('request',x=>{if(x.url().includes('/assets/sons/'))dr.push(x.url())});
  await regie.goto(env.url+'index.html#arbitre=ABCD');
  await pause(800);
  attendu(dr.length===0,'La régie a téléchargé '+dr.length+' son(s)');
},{largeur:1920,hauteur:1080});
