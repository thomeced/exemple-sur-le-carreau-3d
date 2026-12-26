// Sur le carreau : liaison entre l'écran du jeu et la régie (claude.ai room, PeerJS, BroadcastChannel), link() et LTOPICS.
let peerLib;
function loadPeer(){
  if(window.Peer)return Promise.resolve();
  return peerLib||(peerLib=new Promise((ok,ko)=>{const el=document.createElement('script');el.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';el.onload=()=>window.Peer?ok():ko(new Error('peerjs'));el.onerror=()=>ko(new Error('peerjs'));document.head.appendChild(el)}));
}
const rnd=()=>Math.random().toString(36).slice(2);
/* Liaison jeu <-> arbitre. Trois chemins, essayés dans l'ordre :
   1. claude.ai : capacité "room" (aucun service externe) ;
   2. ailleurs (GitHub Pages…) : PeerJS, connexion directe entre appareils ;
   3. à défaut : BroadcastChannel (onglets du même navigateur seulement).
   Relais de secours (story 2.12, js/relais.js) : l'écran l'écoute toujours ; la régie l'ouvre si l'écran reste muet
   RELAIS_MS par les autres chemins, et s'en passe dès que l'un d'eux répond de nouveau.
   onstat(mode,état) sert à afficher l'état de la liaison. */
/* Serveurs STUN/TURN : le TURN relaie la connexion quand deux appareils sont sur des réseaux
   différents (wifi + 4G/5G). Services publics gratuits, sans garantie : à remplacer par un TURN à soi si besoin. */
const ICE=[
  {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:global.stun.twilio.com:3478']},
  {urls:'turn:eu-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'},
  {urls:'turn:us-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'},
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}
];
/* Messages : st (état du duel, écran → régie), act (verdict, régie → écran), hi (présence de la régie),
   gs (état de l'écran : étape, catégories perso…, écran → régie), cfg (configuration, régie → écran),
   cfgr (réponse à cfg, écran → régie), cmd (commande : go, new, quit, prep ; régie → écran). */
const RELAIS_MS=5000;
const LTOPICS=['st','act','hi','gs','cfg','cfgr','cmd'];
async function link(code,role,onmsg,onstat){
  let bc=null;try{if(typeof BroadcastChannel==='function')bc=new BroadcastChannel('slc-'+code)}catch(e){bc=null}
  const seen=new Set();
  // st et gs décrivent un état entier : un message plus ancien, arrivé en retard par un autre chemin, est ignoré (d.sn, d.n).
  const rang={};
  const hear=(topic,d,voie)=>{
    if(!d||d.role===role)return;
    if(voie==='relais')vuR=Date.now();else{vuD=Date.now();if(viaR){viaR=false;stat(dernier)}}
    if(seen.has(d.id))return;seen.add(d.id);
    if(d.n&&(topic==='st'||topic==='gs')){const r=rang[topic];if(r&&r.sn===d.sn&&d.n<r.n)return;rang[topic]={sn:d.sn,n:d.n}}
    if(voie==='relais'&&relaisUtile()&&!viaR){viaR=true;try{if(onstat)onstat('relais','ok')}catch(e){}}
    onmsg(topic,d)};
  if(bc)bc.onmessage=e=>hear(e.data.topic,e.data.d);
  const sn=rnd();let num=0,vuD=0,vuR=0,viaR=false,dernier='',relais=null,relaisT=null; // vuD, vuR : dernier message par la voie directe, par le relais
  const relaisUtile=()=>Date.now()-vuD>RELAIS_MS; // la voie directe se tait
  let room=null,peer=null,conns=[],mode='local',missing=false,closed=false,timer=null,arreter=()=>{};
  const stat=st=>{dernier=st;if(viaR)return;try{if(onstat)onstat(mode,st)}catch(e){}}; // relié par le relais : l'état de la voie directe n'est pas affiché
  try{const r=window.claude&&await claude.use('room');if(r){room=await r.join('slc-'+code.toLowerCase());LTOPICS.forEach(t=>room.on(t,m=>hear(t,m.data),()=>{}));mode='claude'}}catch(e){room=null}
  if(room)stat('ok');
  else{
    let lib=true;try{await loadPeer()}catch(e){lib=false}
    if(!lib){mode='local';stat('local')}
    else{
      mode='peer';
      const id='slc-'+code.toLowerCase();
      /* Serveur PeerJS lent ou injoignable (story 2.11) : on ne bascule plus en « local » pour de bon, on réessaie
         seul (2, 4, 8 puis 10 s) jusqu'à ce qu'il réponde. Seul un code déjà pris au premier essai est rendu à l'écran. */
      let essais=0,relance=null;
      const ouvrir=()=>new Promise((ok,ko)=>{
        const p=new Peer(role==='game'?id:undefined,window.SLC_PEER_OPTS||{debug:0,config:{iceServers:ICE,iceCandidatePoolSize:4}});
        const to=setTimeout(()=>{try{p.destroy()}catch(e){}ko({type:'timeout'})},10000);
        p.on('open',()=>{clearTimeout(to);ok(p)});
        p.on('error',e=>{clearTimeout(to);try{p.destroy()}catch(_){}ko(e)});
      });
      const plusTard=()=>{if(closed)return;stat('down');clearTimeout(relance);relance=setTimeout(demarrer,Math.min(2000*2**essais++,10000))};
      const brancher=p=>{
        peer=p;essais=0;
        p.on('disconnected',()=>{setTimeout(()=>{if(!closed&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},1500)});
        p.on('close',()=>{if(peer===p){peer=null;conns=[];plusTard()}}); // pair détruit (erreur grave) : on repart de zéro
        p.on('error',e=>{if(e&&e.type==='peer-unavailable'){missing=true;stat('search')}else stat('down')});
        if(role==='game'){
          stat('wait');
          p.on('connection',c=>{
            wire(c);
            c.on('open',()=>{conns.push(c);stat('ok')});
            c.on('close',()=>{conns=conns.filter(x=>x!==c);stat(conns.length?'ok':'wait')});
          });
        }else stat('search');
      };
      const demarrer=async premier=>{
        if(closed)return;
        try{const p=await ouvrir();if(closed){p.destroy();return}brancher(p)}
        catch(e){
          if(premier&&role==='game'&&e&&e.type==='unavailable-id')return'taken';
          plusTard();
        }
      };
      const wire=c=>{
        c.on('data',m=>{if(m)hear(m.topic,m.d)});
        c.on('error',()=>{});
      };
      if(await demarrer(true)==='taken'){if(bc)bc.close();return{taken:true,send(){}}}
      if(role!=='game'){
        let conn=null,t0=0,tries=0;
        const attempt=()=>{
          if(conn&&conn.open)return;
          if(!peer||peer.destroyed||peer.disconnected)return; // serveur pas encore joint : on attend
          if(conn&&Date.now()-t0<8000)return;
          if(conn){try{conn.close()}catch(e){}}
          const c=conn=peer.connect(id,{reliable:true,serialization:'json'});t0=Date.now();missing=false;if(++tries>=4&&!missing)setTimeout(()=>{if(!missing&&!(conn&&conn.open))stat('blocked')},4000);
          wire(c);
          c.on('open',()=>{conns=[c];tries=0;stat('ok');c.send({topic:'hi',d:{role,id:rnd()}})});
          c.on('close',()=>{if(conn===c){conns=[];stat('search')}});
        };
        attempt();timer=setInterval(attempt,2000);
      }
      arreter=()=>clearTimeout(relance);
    }
  }
  /* Relais : ouvert tout de suite par l'écran, seulement si besoin par la régie. Jamais sur claude.ai (room). */
  if(!room&&typeof relaisOuvrir==='function'){
    let ouvre=false;const t0=Date.now();
    const veille=()=>{
      if(closed)return;
      if(viaR&&Date.now()-vuR>10000){viaR=false;stat(dernier)}
      if(!ouvre&&(role==='game'||(Date.now()-t0>=RELAIS_MS&&relaisUtile()))){ouvre=true;
        relaisOuvrir(code,role,(topic,m)=>{if(!closed)hear(topic,m,'relais')}).then(r=>{if(closed){if(r)r.fermer();return}relais=r}).catch(()=>{})}
      if(relais)relais.tic();
    };
    veille();relaisT=setInterval(veille,1000);
  }
  return{send(topic,d){
    d={...d,role,id:rnd(),sn,n:++num};
    if(bc)bc.postMessage({topic,d});
    if(room)room.emit(topic,d).catch(()=>{});
    for(const c of conns)if(c.open)try{c.send({topic,d})}catch(e){}
    // Régie : dès que la voie directe se tait. Écran : tant qu'une régie parle par le relais.
    if(relais&&(role==='game'?Date.now()-vuR<10000:relaisUtile()))relais.envoyer(topic,d);
  },close(){closed=true;clearInterval(relaisT);if(relais)relais.fermer();clearInterval(timer);arreter();try{if(bc)bc.close()}catch(e){}try{if(room)room.leave()}catch(e){}try{if(peer)peer.destroy()}catch(e){}conns=[]}}
}
const linkMsg=(mode,st)=>{
  if(mode==='claude')return T('liaison.ok');
  if(mode==='relais')return T('liaison.relais');
  if(mode==='peer')return{ok:T('liaison.ok'),wait:T('liaison.wait'),search:T('liaison.search'),down:T('liaison.down'),blocked:T('liaison.blocked')}[st]||T('liaison.connexion');
  return T('liaison.locale');
};
