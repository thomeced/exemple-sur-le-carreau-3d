/* Test du relais de secours (story 2.12) : connexion directe impossible entre l'écran et la régie.
   Lancer depuis la racine du dépôt :   node tests/relais.js

   Un faux PeerJS trouve l'écran mais n'ouvre jamais la connexion (wifi qui isole les appareils), BroadcastChannel est
   retiré, et un petit serveur MQTT est simulé (routeWebSocket de Playwright). SLC_RELAIS_REEL=ws://… teste un vrai serveur.
   Vérifie : la régie se relie par le relais, configure et lance une partie, « Bonne réponse » et « Passé » comptent une
   seule fois malgré deux relais ; rien de lisible ne circule ; un relais coupé se rouvre et la partie continue ; un seul
   relais sur deux suffit ; quand la voie directe répond, la régie n'utilise plus le relais. */
const {lancer,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const REEL=process.env.SLC_RELAIS_REEL,URLS=REEL?REEL.split(','):['wss://relais-a.test/mqtt','wss://relais-b.test/mqtt','wss://relais-mort.test/mqtt'];

const preparer=()=>{
  delete window.BroadcastChannel;try{localStorage.setItem('slc-guide-vu','1')}catch(e){}
  window.Peer=class{constructor(){this.h={};window.__PEER=this;setTimeout(()=>this.emit('open'),20)}
    on(e,f){(this.h[e]=this.h[e]||[]).push(f)}emit(e,a){(this.h[e]||[]).slice().forEach(f=>f(a))}
    destroy(){this.destroyed=true}reconnect(){}connect(){const h={};return window.__CONN={open:false,h,on(e,f){h[e]=f},close(){},send(){}}}};
};
// Serveur MQTT réduit : un par adresse ; vus : tout ce qui y passe.
const serveurs={},vus=[];
function brancher(ws){
  const nom=ws.url(),S=serveurs[nom]=serveurs[nom]||{clients:new Set()};
  if(/mort/.test(nom)){ws.close();return}
  const c={ws,abo:null};S.clients.add(c);ws.onClose(()=>S.clients.delete(c));
  ws.onMessage(m=>{
    const b=Buffer.from(m);let n=0,k=1,i=1,x;do{x=b[i++];n+=(x&127)*k;k*=128}while(x&128);const p=b.subarray(i,i+n),t=b[0]>>4;
    if(t===1)ws.send(Buffer.from([0x20,2,0,0]));
    else if(t===8){const l=p.readUInt16BE(2);c.abo=p.toString('utf8',4,4+l);ws.send(Buffer.from([0x90,3,p[0],p[1],0]))}
    else if(t===12)ws.send(Buffer.from([0xD0,0]));
    else if(t===3){if(S.muet)return;const s=p.toString('utf8',2,2+p.readUInt16BE(0));vus.push(b.toString('latin1'));
      for(const q of S.clients)if(q.abo===s){ // coupé en deux trames : le client doit recoller
        q.ws.send(b.subarray(0,5));q.ws.send(b.subarray(5))}}
  });
}

lancer('relais',async env=>{
  if(!REEL)await env.contexte.routeWebSocket(/relais-.*\.test/,brancher);
  await env.contexte.addInitScript(preparer);
  const jeu=await env.page('jeu');await jeu.goto(env.url+'index.html?mode=serieux');
  await jeu.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  const code=await jeu.textContent('#hcode');
  etape('la régie se relie par le relais');
  const regie=await env.page('régie');await regie.setViewportSize({width:390,height:844});
  const t0=Date.now();await regie.goto(env.url+'index.html#arbitre='+code);
  await regie.waitForSelector('#arb #setup:not([hidden])',{timeout:20000});
  const ms=Date.now()-t0;
  attendu(/relais de secours/.test(await regie.textContent('#alk')),'État affiché : '+await regie.textContent('#alk'));
  attendu(await regie.isHidden('#rwifi'),'Encadré d’aide affiché');

  etape('duel joué par le relais');
  await regie.selectOption('#gmode',await regie.evaluate(()=>[...document.querySelectorAll('#gmode option')].map(o=>o.value).find(v=>v!=='grid')));
  await regie.click('#gosubmit');await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
  await jeu.waitForFunction(()=>S&&S.started,null,{timeout:15000});
  const verdict=async(b,cond)=>{await regie.waitForSelector(b+':not([disabled])');const t=Date.now();await regie.click(b);await jeu.waitForFunction(cond,null,{timeout:5000,polling:20});return Date.now()-t};
  const v=await verdict('#bok',()=>S.sc[0]+S.sc[1]===1);await pause(900);
  attendu(await jeu.evaluate(()=>S.sc[0]+S.sc[1])===1,'« Bonne réponse » comptée deux fois');
  await verdict('#bpass',()=>S.lock);await jeu.waitForFunction(()=>!S.lock);

  if(!REEL){
    etape('contenu illisible sur le relais');
    attendu(vus.length>5&&!vus.some(x=>/Joueur|"topic"|names/.test(x)||x.includes(code)),'Texte lisible sur le relais');
    etape('relais coupés : réouverture');
    for(const s of Object.values(serveurs))for(const c of [...s.clients]){s.clients.delete(c);await c.ws.close()}
    await pause(6500);await verdict('#bok',()=>S.sc[0]+S.sc[1]===2);
    etape('un seul relais reste');
    serveurs['wss://relais-a.test/mqtt'].muet=true;
    await verdict('#bok',()=>S.sc[0]+S.sc[1]===3);
    etape('voie directe de retour');
    await regie.evaluate(()=>{const f=window.__CONN.h.data;window.__dir=setInterval(()=>f({topic:'gs',d:{...GS,role:'game',id:rnd()}}),1000)});
    await regie.waitForFunction(()=>!/relais/.test(document.getElementById('alk').textContent));await pause(1500);
    const n=vus.length;await regie.evaluate(()=>{L.send('hi',{})});await pause(500);
    const arb=vus.slice(n).filter(x=>/\/arb/.test(x)).length;attendu(!arb,'La régie parle encore par le relais : '+arb);
  }
  console.log('Relais : régie reliée en '+(ms/1000).toFixed(1)+' s, verdict pris en compte en '+v+' ms');
},{largeur:1440,hauteur:900,relais:URLS});
