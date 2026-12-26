// Sur le carreau : relais de secours entre l'écran et la régie (story 2.12), quand la connexion directe n'aboutit pas.
/* Certains wifi empêchent les appareils de se parler (bornes qui les isolent, wifi + 4G). Les messages passent alors par
   des relais MQTT publics et gratuits, en WebSocket chiffré (wss). Les trois sont utilisés en même temps : il suffit
   qu'un seul réponde ; les doublons sont écartés par link() (identifiant de message).
   Contenu chiffré (AES-GCM) et sujet illisible, tous deux tirés du code de l'écran (PBKDF2). Le code n'a que
   4 caractères : cela protège des curieux, pas d'un attaquant décidé. Aucune donnée sensible ne doit y passer.
   Client MQTT 3.1.1 réduit au nécessaire : connexion, abonnement, envoi sans accusé (QoS 0), ping. */
const RELAIS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const RELAIS_PING=10000,RELAIS_PONG=5000,RELAIS_OUVRE=10000;
/* Une connexion à un relais : recharge seule après une coupure (2, 4, 8 puis 15 s). */
function mqttLien(url,abo,onmsg){
  const U=new TextEncoder(),D=new TextDecoder();
  const str=s=>{const b=U.encode(s);return[b.length>>8,b.length&255,...b]};
  const paquet=(type,corps)=>{let n=corps.length;const t=[type];do{let x=n%128;n=Math.floor(n/128);if(n)x|=128;t.push(x)}while(n);
    const o=new Uint8Array(t.length+corps.length);o.set(t);o.set(corps,t.length);return o};
  let ws=null,pret=false,tampon=new Uint8Array(0),essais=0,fini=false,relance=null,vu=0,ping=0,debut=0;
  const ouvrir=()=>{
    if(fini)return;
    let w;try{w=new WebSocket(url,'mqtt')}catch(e){return plusTard()}
    ws=w;pret=false;tampon=new Uint8Array(0);w.binaryType='arraybuffer';debut=Date.now();ping=0;
    w.onopen=()=>{const id='slc'+Math.random().toString(36).slice(2,14);w.send(paquet(0x10,[...str('MQTT'),4,2,0,60,...str(id)]))}; // session neuve, 60 s de silence au plus
    w.onmessage=e=>{if(ws!==w||!(e.data instanceof ArrayBuffer))return;vu=Date.now();ping=0;
      const a=new Uint8Array(e.data),b=new Uint8Array(tampon.length+a.length);b.set(tampon);b.set(a,tampon.length);tampon=b;lire()};
    w.onclose=()=>{if(ws===w)perdu()};w.onerror=()=>{};
  };
  const perdu=()=>{const w=ws;ws=null;pret=false;if(w)try{w.close()}catch(e){}plusTard()};
  const plusTard=()=>{if(fini)return;clearTimeout(relance);relance=setTimeout(ouvrir,Math.min(2000*2**essais++,15000))};
  // Découpe les paquets reçus (un paquet peut arriver en plusieurs trames, ou plusieurs dans la même).
  const lire=()=>{
    for(;;){
      let n=0,m=1,i=1,x;
      do{if(i>=tampon.length)return;if(i>4){perdu();return}x=tampon[i++];n+=(x&127)*m;m*=128}while(x&128);
      if(tampon.length<i+n)return;
      const type=tampon[0],c=tampon.slice(i,i+n);tampon=tampon.slice(i+n);
      if(type>>4===2){if(c[1]!==0){perdu();return}ws.send(paquet(0x82,[0,1,...str(abo),0]))}
      else if(type>>4===9){if(c[2]===128){perdu();return}pret=true;essais=0}
      else if(type>>4===3){let d=2+(c[0]<<8|c[1]);if(type&6)d+=2;onmsg(c.slice(d))}
    }
  };
  // Appelée régulièrement : ping toutes les 10 s, liaison muette (téléphone sorti de veille, wifi perdu) refermée et rouverte.
  const tic=()=>{const t=Date.now();if(!ws)return;
    if(!pret){if(t-debut>RELAIS_OUVRE)perdu();return}
    if(ping){if(t-ping>RELAIS_PONG)perdu()}
    else if(t-vu>RELAIS_PING){ping=t;try{ws.send(paquet(0xC0,[]))}catch(e){perdu()}}};
  ouvrir();
  return{tic,pret:()=>pret,envoyer(sujet,octets){if(!pret||!ws||ws.readyState!==1)return;
      const s=str(sujet),c=new Uint8Array(s.length+octets.length);c.set(s);c.set(octets,s.length);try{ws.send(paquet(0x30,c))}catch(e){}},
    fermer(){fini=true;clearTimeout(relance);const w=ws;ws=null;if(w)try{w.close()}catch(e){}}};
}
/* Relais pour un code. role : 'game' (écran) ou 'arb' (régie) ; chacun publie sur son sujet et écoute celui de l'autre.
   onmsg(topic, d) pour chaque message reçu et déchiffré. Rend null si le navigateur ne sait pas chiffrer. */
async function relaisOuvrir(code,role,onmsg){
  const urls=window.SLC_RELAIS||RELAIS,C=window.crypto&&crypto.subtle;
  if(!urls.length||!C||typeof WebSocket!=='function')return null;
  const U=new TextEncoder(),base=await C.importKey('raw',U.encode(code.toUpperCase()),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:U.encode('sur-le-carreau/relais/1'),iterations:150000},base,384));
  const cle=await C.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);
  const sujet='slc/'+[...bits.slice(32)].map(b=>b.toString(16).padStart(2,'0')).join('')+'/',moi=sujet+role,autre=sujet+(role==='game'?'arb':'game');
  let entree=Promise.resolve(),sortie=Promise.resolve(); // chiffrement asynchrone : files pour garder l'ordre
  const recu=o=>{entree=entree.then(async()=>{
    try{const m=JSON.parse(new TextDecoder().decode(await C.decrypt({name:'AES-GCM',iv:o.slice(0,12)},cle,o.slice(12))));if(m&&m.d)onmsg(m.topic,m.d)}catch(e){}})}; // message étranger ou abîmé : ignoré
  const liens=urls.map(u=>mqttLien(u,autre,recu));
  return{pret:()=>liens.some(l=>l.pret()),tic(){liens.forEach(l=>l.tic())},fermer(){liens.forEach(l=>l.fermer())},
    envoyer(topic,d){sortie=sortie.then(async()=>{try{
      const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await C.encrypt({name:'AES-GCM',iv},cle,U.encode(JSON.stringify({topic,d})))),o=new Uint8Array(12+x.length);
      o.set(iv);o.set(x,12);liens.forEach(l=>l.envoyer(moi,o))}catch(e){}})}};
}
