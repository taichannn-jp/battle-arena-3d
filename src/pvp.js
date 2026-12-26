/* ================= 合言葉PvP =================
   何人でも・途中参加可。部屋合わせ: 公開MQTTブローカー(WSS・鍵不要)。通信: WebRTC P2P、つながらなければ同じブローカーで中継。
   自分のキャラの位置・％・ストックは自分が決める。攻撃の命中は攻撃側、ガード・回避は受け側が決める。
   参加者一覧・開始・決着は部屋の最古参(部屋主)が毎秒配り、部屋主が抜けたら次の古参が引き継ぐ。
   相手の技は「出した技」を受け取って同じ関数で再生する。受信データは信用せず数値と文字を検査する。 */
/* broker.emqx.io は接続先の機械どうしで配信が届かないことがある(2026-12-25実測)。
   同じ宛先へ4本つないで、どれかが相手と同じ機械に当たるようにする。 */
var PVP_EMQX="wss://broker.emqx.io:8084/mqtt";
var PVP_BROKERS=window.__pvpBrokers||[PVP_EMQX,PVP_EMQX,PVP_EMQX,PVP_EMQX,"wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081/"];
var pvpDepth=0;

/* --- 最小の MQTT 3.1.1 (QoS0) --- */
function mqttOpen(url,topic,onMsg,onUp,onDown){
  var ws,buf=new Uint8Array(0),ping=null,wait=null,c={up:false,close:function(){onDown=null;clearInterval(ping);clearTimeout(wait);c.up=false;try{ws.close()}catch(e){}}};
  var enc=new TextEncoder(),dec=new TextDecoder();
  function str(s){var b=enc.encode(s);return [b.length>>8,b.length&255].concat(Array.from(b));}
  function packet(head,body){var n=body.length,h=[head];do{var d=n%128;n=Math.floor(n/128);h.push(n?d|128:d);}while(n);
    var out=new Uint8Array(h.length+body.length);out.set(h);out.set(body,h.length);return out;}
  c.publish=function(text){if(c.up&&ws.readyState===1&&ws.bufferedAmount<65536)ws.send(packet(0x30,str(topic).concat(Array.from(enc.encode(text)))));};
  try{ws=new WebSocket(url,"mqtt");}catch(e){return c;}
  ws.binaryType="arraybuffer";
  /* 固まった接続は打ち切ってつなぎ直す */
  wait=setTimeout(function(){if(!c.up)try{ws.close()}catch(e){}},20000);
  ws.onopen=function(){ws.send(packet(0x10,str("MQTT").concat([4,2,0,30],str("ba"+pvpId()))));};
  ws.onclose=function(){c.up=false;clearInterval(ping);clearTimeout(wait);if(onDown){var f=onDown;onDown=null;f();}};
  ws.onmessage=function(ev){
    var inc=new Uint8Array(ev.data),all=new Uint8Array(buf.length+inc.length);all.set(buf);all.set(inc,buf.length);buf=all;
    for(;;){
      if(buf.length<2)return;
      var i=1,mul=1,len=0,d;
      do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*mul;mul*=128;}while(d&128&&i<5);
      if(len>65536){try{ws.close()}catch(e){}return;}
      if(buf.length<i+len)return;
      var type=buf[0]>>4,body=buf.subarray(i,i+len);buf=buf.slice(i+len);
      if(type===2){ws.send(packet(0x82,[0,1].concat(str(topic),[0])));}
      else if(type===9){c.up=true;ping=setInterval(function(){if(ws.readyState===1)ws.send(new Uint8Array([0xc0,0]));},20000);onUp(c);}
      else if(type===3){var tl=body[0]*256+body[1];onMsg(dec.decode(body.subarray(2+tl)),c);}
    }
  };
  return c;
}
function pvpId(){return Math.random().toString(36).slice(2,10);}
function pvpTopic(word){
  var text="battle-arena-3d/pvp/v1/"+word;
  if(window.crypto&&crypto.subtle)return crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)).then(function(h){
    return "bapvp1/"+Array.from(new Uint8Array(h).slice(0,16)).map(function(b){return (b+256).toString(16).slice(1);}).join("");});
  var a=2166136261;for(var i=0;i<text.length;i++)a=Math.imul(a^text.charCodeAt(i),16777619);
  return Promise.resolve("bapvp1/x"+(a>>>0).toString(16));
}

/* --- 部屋: 人数の上限なし --- */
function pvpJoin(word,cb){
  var n={id:pvpId(),rank:null,epoch:null,peers:{},conns:[],closed:false,seq:0,timer:null};
  var forceRelay=/[?&]relay=1/.test(location.search);
  var assigned={},hellos={},upAt=0,up0At=0,ownerAt=-1e9,started=performance.now();
  var now=function(){return performance.now();};
  n.list=function(){return Object.keys(n.peers).map(function(k){return n.peers[k];});};
  n.isHost=function(){return n.rank!==null&&n.list().every(function(p){return p.rank>n.rank;});};
  n.host=function(){var h=null;n.list().forEach(function(p){if(!h||p.rank<h.rank)h=p;});return h&&h.rank<n.rank?h:null;};
  /* 開いたままでも届かなくなることがあるので、相手が「届いていない」と知らせてきた間は中継を使う */
  var direct=function(p){return p.dc&&p.dc.readyState==="open"&&!(performance.now()<p.relayUntil);};
  n.route=function(){var l=n.list();return l.length&&l.every(direct)?"p2p":"relay";};
  function publishAll(o){o.f=n.id;var s=JSON.stringify(o);n.conns.forEach(function(c){c.publish(s);});}
  /* P2P がある相手には直接、残りは中継へ1回だけ（相手がつながっているブローカーを選ぶ） */
  n.send=function(o,only){
    if(n.closed)return;
    var list=only?[only]:n.list();if(!list.length)return;
    o.f=n.id;o.q=++n.seq;var s=JSON.stringify(o),rest=[];
    list.forEach(function(p){if(direct(p)){try{p.dc.send(s);return;}catch(e){}}rest.push(p);});
    if(!rest.length)return;
    o.to=rest.map(function(p){return p.id;});s=JSON.stringify(o);
    n.conns.forEach(function(c,i){
      if(!c.up||!rest.length)return;
      var left=rest.filter(function(p){return !(now()-p.via[i]<3000);});
      if(left.length<rest.length){c.publish(s);rest=left;}
    });
    if(rest.length)n.conns.forEach(function(c){c.publish(s);});
  };
  /* 在室の知らせ。全ブローカーへ出し、部屋主はここに試合の状態を載せる */
  n.beacon=function(){
    if(n.closed||n.rank===null)return;
    var o=cb.info();o.t="b";o.r=n.rank;o.e=n.epoch;o.k=Object.keys(n.peers);o.q=++n.seq;
    publishAll(o);
  };
  function hello(){publishAll({t:"hello",ag:upAt?Math.round(now()-upAt):0});}
  function closePeer(p){if(p.pc)try{p.pc.close()}catch(e){}}
  function drop(id,why){var p=n.peers[id];if(!p)return;delete n.peers[id];closePeer(p);cb.left(p,why);}
  function wireDc(p,dc){p.dc=dc;dc.onmessage=function(e){receive(String(e.data),-1);};}
  function startRtc(p,offer){
    if(forceRelay||!window.RTCPeerConnection||p.pc)return;
    try{
      var pc=p.pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun.cloudflare.com:3478"}]});
      pc.onicecandidate=function(e){if(e.candidate)n.send({t:"ice",c:e.candidate.toJSON()},p);};
      pc.ondatachannel=function(e){wireDc(p,e.channel);};
      if(offer){wireDc(p,pc.createDataChannel("g"));
        pc.createOffer().then(function(o){return pc.setLocalDescription(o);}).then(function(){n.send({t:"sdp",d:pc.localDescription.toJSON()},p);}).catch(function(){});}
    }catch(e){p.pc=null;}
  }
  function rtcSignal(p,m){
    if(!p.pc)startRtc(p,false);
    var pc=p.pc;if(!pc)return;
    if(m.t==="ice"){if(pc.remoteDescription)pc.addIceCandidate(m.c).catch(function(){});else p.iceWait.push(m.c);return;}
    pc.setRemoteDescription(m.d).then(function(){
      p.iceWait.splice(0).forEach(function(c){pc.addIceCandidate(c).catch(function(){});});
      if(m.d.type==="offer")return pc.createAnswer().then(function(a){return pc.setLocalDescription(a);}).then(function(){n.send({t:"sdp",d:pc.localDescription.toJSON()},p);});
    }).catch(function(){});
  }
  function nextRank(){
    var r=n.rank;n.list().forEach(function(p){r=Math.max(r,p.rank);});
    Object.keys(assigned).forEach(function(k){r=Math.max(r,assigned[k]);});return r+1;
  }
  function onBeacon(m,via){
    if(typeof m.r!=="number"||typeof m.e!=="string")return;
    ownerAt=now();
    if(n.rank===null)return;
    if(m.e!==n.epoch){
      /* 部屋が2つできた時は人数の多い方へまとまる（進行中の試合を後から来た1人が壊さない）。同数なら ID の小さい方 */
      var mine=n.list().length+1,theirs=Array.isArray(m.k)?m.k.length+1:1;
      if(theirs>mine||(theirs===mine&&m.e<n.epoch)){n.list().forEach(closePeer);n.peers={};assigned={};n.rank=null;n.epoch=null;upAt=now();cb.reset();}
      return;
    }
    var p=n.peers[m.f],fresh=!p;
    if(fresh)p=n.peers[m.f]={id:m.f,pc:null,dc:null,iceWait:[],seen:new Set(),via:{},lastState:0};
    p.rank=m.r;p.last=now();if(via>=0)p.via[via]=now();
    if(Array.isArray(m.h)&&m.h.indexOf(n.id)>=0)p.relayUntil=now()+15000;
    if(n.rank<p.rank&&Array.isArray(m.k)&&m.k.indexOf(n.id)>=0)startRtc(p,true);
    cb.beacon(p,m,fresh);
    if(fresh)n.beacon();
  }
  function receive(text,via){
    if(n.closed||text.length>40000)return;
    var m;try{m=JSON.parse(text);}catch(e){return;}
    if(!m||typeof m.f!=="string"||!/^[a-z0-9]{1,12}$/.test(m.f)||m.f===n.id||(m.to&&!(Array.isArray(m.to)&&m.to.indexOf(n.id)>=0)))return;
    var p=n.peers[m.f];
    if(m.t==="hello"){
      hellos[m.f]={t:now(),ag:+m.ag||0};
      if(n.isHost()){if(!(m.f in assigned))assigned[m.f]=nextRank();publishAll({t:"welcome",w:m.f,r:assigned[m.f],e:n.epoch});}
      return;
    }
    if(m.t==="welcome"){
      if(n.rank===null&&m.w===n.id&&typeof m.r==="number"&&typeof m.e==="string"){n.rank=m.r;n.epoch=m.e;n.beacon();}
      return;
    }
    if(m.t==="bye"){delete hellos[m.f];if(p)drop(m.f,"bye");return;}
    /* 中継は複数の接続から同じ物が届きうる */
    if(p&&via>=0)p.via[via]=now();
    if(p){if(p.seen.has(m.q))return;p.seen.add(m.q);if(p.seen.size>600)p.seen.delete(p.seen.values().next().value);}
    if(m.t==="b"){onBeacon(m,via);return;}
    if(!p)return;
    p.last=now();
    /* 経路が切り替わった直後に、古い位置が後から届いたら捨てる */
    if(m.t==="s"){if(m.q<p.lastState)return;p.lastState=m.q;}
    if(m.t==="sdp"||m.t==="ice")rtcSignal(p,m);
    else cb.message(p,m);
  }
  pvpTopic(word).then(function(topic){
    if(n.closed)return;
    function open(i){
      n.conns[i]=mqttOpen(PVP_BROKERS[i],topic,function(text){receive(text,i);},function(){if(!upAt){upAt=now();cb.ready();}if(n.rank===null)hello();else n.beacon();},
        function(){setTimeout(function(){if(!n.closed)open(i);},3000);});
    }
    PVP_BROKERS.forEach(function(u,i){open(i);});
    n.timer=setInterval(function(){
      var t=now();
      if(!upAt){if(t-started>12000){n.close();cb.fail();}return;}
      if(n.rank===null){
        hello();
        /* 誰もいなければ、待っている中で一番先に入った者が部屋を作る（ほぼ同時なら ID 順） */
        var first=Object.keys(hellos).every(function(k){var h=hellos[k],d=h.ag+(t-h.t)-(t-upAt);return t-h.t>3000||d<-300||(d<=300&&n.id<k);});
        /* 端末ごとにつながる先がずれて部屋が割れないよう、残りのブローカーも少し待つ */
        if(!up0At&&n.conns[0]&&n.conns[0].up)up0At=t;
        var settled=n.conns.every(function(c){return c.up;})||(up0At?t-started>8000&&t-up0At>2500:t-started>16000);
        if(settled&&t-upAt>2500&&t-ownerAt>5000&&first){n.rank=0;n.epoch=n.id;assigned={};n.beacon();}
        return;
      }
      n.list().forEach(function(p){if(t-p.last>12000)drop(p.id,"lost");});
      n.beacon();cb.tick();
    },1000);
  });
  n.close=function(){
    if(n.closed)return;publishAll({t:"bye"});n.send({t:"bye"});n.closed=true;clearInterval(n.timer);
    var conns=n.conns,peers=n.list();setTimeout(function(){conns.forEach(function(c){c.close();});peers.forEach(closePeer);},200);
  };
  return n;
}

/* --- 対戦の同期 --- */
function num(v,a,b){v=+v;return clamp(v===v?v:a,a,b);}
function vec(a,lim){return Array.isArray(a)?[num(a[0],-lim,lim),num(a[1],-lim,lim),num(a[2],-lim,lim)]:[0,0,0];}
function rd(v){return Math.round(v*1000)/1000;}
function arr(v){return [rd(v.x),rd(v.y),rd(v.z)];}
function pvpActive(){return !!(game.pvp&&game.pvp.live&&game.fighters.length&&game.stage);}
function pvpFighter(id){for(var i=0;i<game.fighters.length;i++)if(game.fighters[i].pid===id)return game.fighters[i];return null;}
function pvpSend(o,only){var P=game.pvp;o.rn=P.round;P.net.send(o,only);}
function pvpState(f){
  var P=game.pvp;
  return {p:arr(f.pos),v:arr(f.vel),a:rd(f.face),ap:rd(f.aimPitch||0),pc:rd(f.percent),st:f.stocks,hs:rd(f.hitstun),g:f.grounded?1:0,
    j:f.jumps,ug:rd(f.ultGauge),gm:rd(f.guardMeter),gb:rd(f.guardBroken),gd:f.guarding?1:0,ch:rd(f.chargeT),rl:rd(f.rolling),
    iv:rd(Math.max(0,f.invuln)),vm:game.viewMode==="fps"?1:0,ak:P.got,tm:rd(game.time),el:rd(game.elapsed)};
}
/* 相手の状態を反映。自分の攻撃がまだ相手に届いていない間は、相手側の古い値で打ち消さない */
function pvpApplyState(f,s,force){
  var P=game.pvp;if(!s||!f||f.dead)return;
  f.rview=s.vm?"fps":"tps";f.face=num(s.a,-20,20);f.aimPitch=num(s.ap,-2,2);
  if(!force&&((s.ak&&s.ak[P.net.id])|0)<f.sentHit&&performance.now()-f.sentAt<1200)return;
  var p=vec(s.p,400),v=vec(s.v,80),j=s.j|0,vy=v[1];
  if(j<f.jumps&&vy>4){f.squashT=-0.2;f.wingFlapT=0.32;SFX.jump();}
  if(num(s.rl,0,1)>0&&f.rolling<=0)SFX.dodge();
  var dx=p[0]-f.pos.x,dy=p[1]-f.pos.y,dz=p[2]-f.pos.z,k=force||Math.hypot(dx,dy,dz)>3?1:0.4;
  f.pos.x+=dx*k;f.pos.y+=dy*k;f.pos.z+=dz*k;f.vel.set(v[0],v[1],v[2]);
  var pc=num(s.pc,0,999),st=clamp(s.st|0,0,9);if(pc!==f.percent||st!==f.stocks){f.percent=pc;f.stocks=st;updatePlates();}
  f.hitstun=num(s.hs,0,3);f.grounded=!!s.g;if(!s.g)f.groundPlat=null;f.jumps=clamp(j,0,9);f.ultGauge=num(s.ug,0,100);
  f.guardMeter=num(s.gm,0,1);f.guardBroken=num(s.gb,0,3);f.rguard=!!s.gd;f.chargeT=num(s.ch,-1,2);f.rolling=num(s.rl,0,1);f.invuln=num(s.iv,0,4);
  /* 脱落済み（途中参加で後から知った場合も含む） */
  if(st<=0){f.dead=true;f.model.group.visible=false;updatePlates();pvpCheckLast();}
}
/* 残り1人になったら部屋主が決着を付ける */
function pvpCheckLast(){
  var P=game.pvp;if(!pvpActive()||!P.net.isHost()||game.over||game.fighters.length<2)return;
  var alive=game.fighters.filter(function(x){return !x.dead;});
  if(alive.length<=1)endBattle(alive[0]||game.player,"");
}
function pvpRemoteInput(f){
  var v=Math.hypot(f.vel.x,f.vel.z),on=f.grounded&&v>0.6&&f.hitstun<=0&&!f.attack&&f.rolling<=0,s=Math.min(1,v/Math.max(f.ch.speed,1));
  return {mx:on?f.vel.x/v*s:0,mz:on?f.vel.z/v*s:0,guard:!!f.rguard,guardPressed:false,jump:false,atkDown:false,atkUp:false,special:false,ult:false};
}
/* frame() から毎コマ呼ぶ。技や命中の直後は即送る。人数が多いほど間隔を広げる */
function pvpSync(){
  var P=game.pvp;if(!pvpActive())return;
  var now=performance.now(),f=game.player,key=[f.grounded,f.jumps,f.guarding,f.rolling>0,f.chargeT>=0,f.hitstun>0,f.stocks].join(),m=game.fighters.length-1;
  if(key===P.key&&now-P.sentState<(P.net.route()==="p2p"?Math.max(33,12*m):Math.max(50,20*m)))return;
  P.key=key;P.sentState=now;pvpSend({t:"s",s:pvpState(f)});
}
function pvpMine(f){return pvpActive()&&f===game.player&&pvpDepth===0;}

/* 本体の関数を包む */
var pvpApplyHit0=applyHit;
applyHit=function(att,def,dmg,kbBase,kbScale,angleUp,opts){
  if(!pvpActive())return pvpApplyHit0.apply(this,arguments);
  var me=game.player,o=opts||{};
  if(def&&def.remote){
    if(att!==me)return !!att&&!def.dead&&def.rolling<=0&&def.invuln<=0;
    var dir=o.dir||new THREE.Vector3(Math.sin(att.face),0,Math.cos(att.face));
    if(!def.dead&&def.invuln<=0){
      def.sentHit++;def.sentAt=performance.now();
      pvpSend({t:"hit",v:def.pid,n:def.sentHit,s:pvpState(me),h:[rd(dmg),rd(kbBase),rd(kbScale),angleUp==null?null:rd(angleUp),arr(dir)],
        o:{hz:o.hz,sp:o.spike?1:0,un:o.unblockable?1:0,nc:o.noCounter?1:0,pr:o.proj?1:0,bg:o.big?1:0,
           c:typeof o.color==="number"?o.color:null,k:String(o.moveKey||(att.attack?att.attack.kind:(o.proj?"proj":"hit"))).slice(0,40)}});
    }
    return pvpApplyHit0.apply(this,arguments);
  }
  /* 相手の技が自分に当たったように見えても、判定は相手からの通知を待つ */
  if(att&&att.remote)return !def.dead&&def.rolling<=0&&def.invuln<=0;
  return pvpApplyHit0.apply(this,arguments);
};
var pvpTryGrab0=tryGrab;
tryGrab=function(att,def,a){
  if(pvpActive()){
    if(att.remote)return;
    if(att===game.player&&def.remote&&!a.held){
      var held=pvpTryGrab0(att,def,a);
      if(a.held)pvpSend({t:"grab",v:def.pid,s:pvpState(att)});
      return held;
    }
  }
  return pvpTryGrab0(att,def,a);
};
var pvpStartAttack0=startAttack;
startAttack=function(f,kind,charge,dir){
  if(pvpMine(f))pvpSend({t:"atk",s:pvpState(f),k:kind,c:rd(charge||0),d:dir||null});
  pvpDepth++;try{return pvpStartAttack0.apply(this,arguments);}finally{pvpDepth--;}
};
var pvpCast0=castSpecial;
castSpecial=function(f,dir,st){
  var s=pvpMine(f)?pvpState(f):null,ok;
  pvpDepth++;try{ok=pvpCast0.apply(this,arguments);}finally{pvpDepth--;}
  if(s&&ok!==false)pvpSend({t:"sp",s:s,d:dir||null,c:rd(chargeOn(f))});
  return ok;
};
var pvpFireUlt0=fireUlt;
fireUlt=function(f){
  if(pvpMine(f))pvpSend({t:"ult",s:pvpState(f),c:rd(chargeOn(f))});
  pvpDepth++;try{return pvpFireUlt0.apply(this,arguments);}finally{pvpDepth--;}
};
var pvpCheckKO0=checkKO;
checkKO=function(f){
  if(!pvpActive())return pvpCheckKO0(f);
  if(f.remote)return;
  if(!f.dead&&!game.over&&(f.pos.y<-11||Math.hypot(f.pos.x,f.pos.z)>game.stage.killR||f.pos.y>44))
    pvpSend({t:"ko",st:f.stocks,p:arr(f.pos),by:f.lastAttacker&&f.lastAttacker.pid});
  return pvpCheckKO0(f);
};
/* 決着は部屋主だけが決める（同時に落ちても結果が割れない） */
var pvpEnd0=endBattle;
endBattle=function(winner,reason){
  var P=game.pvp;
  if(P&&P.live){
    if(!P.net.isHost()||game.over||!winner)return;
    var tu=game.timeLimit>0&&game.time<=0;
    P.over=[winner.pid,tu?1:0];pvpFinish(winner,tu);P.net.beacon();return;
  }
  return pvpEnd0(winner,reason);
};
function pvpName(f){return "P"+(f.pnum+1)+" "+f.ch.name;}
function pvpFinish(winner,timeUp){
  var mine=winner===game.player;
  pvpEnd0(winner,(timeUp?"タイムアップ判定。":"")+(mine?"あなたの勝ち。":pvpName(winner)+"の勝ち。"));
  $("winnerName").textContent=pvpName(winner)+(mine?"（あなた）":"");
}

/* 他の参加者の技と命中 */
function pvpEvent(from,m){
  var P=game.pvp;if(!pvpActive()||m.rn!==P.round)return;
  var f=pvpFighter(from.id),me=game.player,word=function(v){return typeof v==="string"&&/^[a-z]{1,8}$/.test(v)?v:null;};
  if(!f||f===me)return;
  if(m.t==="s"){
    from.heard=performance.now();
    pvpApplyState(f,m.s,false);
    if(m.s&&P.net.host()===from){game.time=num(m.s.tm,0,3600);game.elapsed=num(m.s.el,0,36000);}
    return;
  }
  if(game.over)return;
  if(m.t==="ko"){
    if(f.dead)return;
    var p=vec(m.p,400);f.pos.set(p[0],p[1],p[2]);f.stocks=clamp(m.st|0,1,9);f.lastAttacker=pvpFighter(m.by);
    if(!(f.pos.y<-11||Math.hypot(f.pos.x,f.pos.z)>game.stage.killR||f.pos.y>44))f.pos.y=-12;
    pvpCheckKO0(f);return;
  }
  if(f.dead)return;
  var v=m.v===undefined?null:pvpFighter(m.v);
  if(m.t==="hit"&&Array.isArray(m.h)){
    if(!v||v.dead)return;
    pvpApplyState(f,m.s,true);
    var h=m.h,o=m.o||{},d=vec(h[4],50);
    if(v!==me){ /* 他人同士の命中は火花と音だけ。％は本人の状態で届く */
      burst(new THREE.Vector3(v.pos.x,v.pos.y+1.3*v.ch.scale,v.pos.z),0xffe9a8,10,4,0.3,0.28);SFX.hit(0.3,0,1);return;
    }
    P.got[from.id]=Math.max(P.got[from.id]|0,m.n|0);
    pvpApplyHit0(f,me,num(h[0],0,80),num(h[1],0,40),num(h[2],0,2),h[3]==null?null:num(h[3],-3,3),
      {dir:new THREE.Vector3(d[0],d[1],d[2]),hz:o.hz==null?1:num(o.hz,0,3),spike:!!o.sp,unblockable:!!o.un,noCounter:!!o.nc,proj:!!o.pr,big:!!o.bg,
       color:o.c==null?undefined:o.c>>>0,moveKey:String(o.k||"hit").slice(0,40),reach:true});
    P.sentState=0;pvpSync();return;
  }
  pvpApplyState(f,m.s,true);
  pvpDepth++;
  try{
    if(m.t==="grab"){if(v&&!v.dead)pvpTryGrab0(f,v,{kind:"grab",t:0});}
    else if(m.t==="atk"&&word(m.k)){f.hitstun=0;f.rolling=0;f.chargeT=-1;pvpStartAttack0(f,m.k,num(m.c,0,1),word(m.d));}
    else if(m.t==="sp"){f.hitstun=0;f.rolling=0;f.chargeT=-1;f.specialCd=0;f.attack=null;chargeSet(f,num(m.c,0,1),2.2);pvpCast0(f,word(m.d)||"n",game.stage);}
    else if(m.t==="ult"){f.hitstun=0;f.ultGauge=100;chargeSet(f,num(m.c,0,1),6);pvpFireUlt0(f);}
  }finally{pvpDepth--;}
}

/* --- 参加者の出入り。roster の要素は [ID, キャラ番号, 参加順] --- */
function pvpOrder(){ /* 自分を先頭にした参加者一覧（startBattle 用） */
  var P=game.pvp,mine=P.roster.filter(function(e){return e[0]===P.net.id;});
  return mine.concat(P.roster.filter(function(e){return e[0]!==P.net.id;}));
}
function pvpSpawn(e){
  var P=game.pvp,k=Math.max(0,P.roster.map(function(r){return r[0];}).indexOf(e[0])),sp=game.stage.spawns,len=sp.length,base=sp[k%len],ring=Math.floor(k/len);
  return ring?[base[0]*Math.max(0.25,1-ring*0.25)+(ring%2?1.2:-1.2),base[1]+ring*1.5,base[2]*Math.max(0.25,1-ring*0.25)]:base;
}
function pvpTag(f,e){f.pid=e[0];f.pnum=e[2];f.sentHit=0;f.sentAt=0;if(f.pid!==game.pvp.net.id){f.remote=true;f.rview="fps";}}
/* startBattle() の中で呼ぶ: 相手を人にし、乱数で起きるステージの仕掛けは止める */
function pvpSetup(){
  pvpOrder().forEach(function(e,i){pvpTag(game.fighters[i],e);});
  var st=game.stage;st.erupt=null;st.wind=null;st.wave=null;
  applyVariants();buildPlates();
}
function pvpSyncRoster(){
  var P=game.pvp,changed=false;
  for(var i=game.fighters.length-1;i>0;i--){
    var f=game.fighters[i];
    if(P.roster.some(function(e){return e[0]===f.pid;}))continue;
    showToast(pvpName(f)+" が退出しました",2000);
    f.dead=true;scene.remove(f.model.group);dropTrail(f);game.fighters.splice(i,1);changed=true;
  }
  P.roster.forEach(function(e){
    if(pvpFighter(e[0]))return;
    finishModels([e[1]]);
    var f=makeFighter(CHARS[e[1]],false,game.fighters.length);
    resetFighter(f,pvpSpawn(e),0,game.stocks);pvpTag(f,e);f.invuln=2.2;
    game.fighters.push(f);changed=true;
    showToast(pvpName(f)+" が参加しました",2000);
  });
  if(changed){applyVariants();buildPlates();pvpCheckLast();}
}
function pvpRoster(a){
  var seen={};
  return (Array.isArray(a)?a:[]).filter(function(e){
    return Array.isArray(e)&&typeof e[0]==="string"&&/^[a-z0-9]{1,12}$/.test(e[0])&&!seen[e[0]]&&(seen[e[0]]=1);
  }).map(function(e){return [e[0],clamp(e[1]|0,0,CHARS.length-1),clamp(e[2]|0,0,998)];});
}
/* 部屋主の知らせに自分を合わせる（取りこぼしても次の知らせで追いつく） */
function pvpFollow(g){
  var P=game.pvp;if(!g||typeof g!=="object")return;
  var rn=g.rn|0,ro=pvpRoster(g.ro),inIt=ro.some(function(e){return e[0]===P.net.id;});
  if(inIt&&(rn>P.round||(rn===P.round&&!P.live))){
    if(g.ov){pvpStatus("次の試合を待っています");return;}
    P.round=rn;P.roster=ro;P.over=null;
    pvpBegin(clamp(g.st|0,0,STAGES.length-1),clamp(g.sk|0,1,5),num(g.tl,0,600),!!g.late&&g.late.indexOf(P.net.id)>=0);
    if(game.timeLimit>0){game.time=num(g.tm,0,3600);}game.elapsed=num(g.el,0,36000);
    return;
  }
  if(rn!==P.round||!P.live){if(!P.live&&!inIt)pvpStatus("次の試合を待っています");return;}
  if(!inIt)return;
  P.roster=ro;pvpSyncRoster();
  if(Array.isArray(g.ov)){P.over=[String(g.ov[0]),g.ov[1]?1:0];if(!game.over){var w=pvpFighter(P.over[0])||game.player;pvpFinish(w,!!P.over[1]);}}
}
function pvpInfo(){
  var P=game.pvp,o={c:P.myChar,rd:P.readyFor};
  if(P.net&&P.net.isHost()&&P.round)o.g={rn:P.round,st:P.stage,sk:P.stocks,tl:P.limit,ro:P.roster,ov:P.over,late:P.late,tm:rd(game.time),el:rd(game.elapsed)};
  /* 保険: 自分の％・ストックと、位置が届いていない相手の一覧も毎秒の知らせに載せる */
  if(P.live&&pvpActive()){
    var f=game.player,t=performance.now();
    o.s={rn:P.round,pc:rd(f.percent),st:f.stocks,ak:P.got};
    o.h=P.net.list().filter(function(p){return pvpFighter(p.id)&&t-Math.max(p.heard||0,P.began)>4000;}).map(function(p){return p.id;});
  }
  return o;
}
/* 位置の知らせより新しい在室の知らせなら、％とストックを合わせる */
function pvpBackup(p,m){
  var P=game.pvp,s=m.s;if(!s||!pvpActive()||s.rn!==P.round||m.q<p.lastState)return;
  var f=pvpFighter(p.id);if(!f||f===game.player||f.dead)return;
  if(((s.ak&&s.ak[P.net.id])|0)<f.sentHit&&performance.now()-f.sentAt<1200)return;
  var pc=num(s.pc,0,999),st=clamp(s.st|0,0,9);if(pc===f.percent&&st===f.stocks)return;
  f.percent=pc;f.stocks=st;if(st<=0){f.dead=true;f.model.group.visible=false;}
  updatePlates();if(st<=0)pvpCheckLast();
}
/* 部屋主の仕事: 開始・途中参加・退出・再戦 */
function pvpHostStep(){
  var P=game.pvp;if(!P||!P.net.isHost())return;
  var peers=P.net.list(),now=performance.now();
  if(!peers.length)return;
  if(!P.live){if(now-P.joinedAt>2500)pvpNewRound();return;}
  var ro=P.roster.filter(function(e){return e[0]===P.net.id||peers.some(function(p){return p.id===e[0];});}),changed=ro.length!==P.roster.length;
  if(!game.over){
    peers.forEach(function(p){
      if(ro.some(function(e){return e[0]===p.id;}))return;
      ro.push([p.id,p.c,p.rank]);P.late.push(p.id);changed=true;
    });
  }
  if(changed){P.roster=ro;pvpSyncRoster();P.net.beacon();}
  if(game.over){
    var inRound=function(p){return P.roster.some(function(e){return e[0]===p.id;});};
    var ready=peers.filter(function(p){return p.rd===P.round||!inRound(p);}).length+(P.readyFor===P.round?1:0);
    if(ready<2){P.readyAt=0;return;}
    P.readyAt=P.readyAt||now;
    if(ready===peers.length+1||now-P.readyAt>10000)pvpNewRound();
  }
}
function pvpNewRound(){
  var P=game.pvp;
  var st=P.round?P.stage:P.keep.selStage,sk=P.keep.stocks,tl=P.keep.timeLimit;
  P.roster=[[P.net.id,P.myChar,P.net.rank]].concat(P.net.list().sort(function(a,b){return a.rank-b.rank;}).map(function(p){return [p.id,p.c,p.rank];}));
  P.round++;P.over=null;
  pvpBegin(st,sk,tl,false);
  P.net.beacon();
}
function pvpBegin(stage,stocks,limit,late){
  var P=game.pvp;
  P.live=true;P.stage=stage;P.stocks=stocks;P.limit=limit;P.late=[];P.readyFor=0;P.readyAt=0;P.got={};P.sentState=0;P.key="";P.began=performance.now();
  game.selStage=stage;game.selChar=P.myChar;game.stocks=stocks;game.timeLimit=limit;game.matchMode="brawl";game.itemsOn=false;
  $("pvpBox").classList.remove("open");$("howBox").classList.remove("open");
  startBattle();
  if(late){ /* 途中参加は上から降ってくる */
    game.countT=0.3;var f=game.player;f.pos.y+=6;f.invuln=2.5;
  }
}
function pvpRematch(){
  var P=game.pvp;if(P.readyFor===P.round||!game.over)return;
  P.readyFor=P.round;pvpStatusToast("他の参加者を待っています");
  P.net.beacon();pvpHostStep();
}

/* --- 合言葉の画面と開始の段取り --- */
var PVP_ICON={vs:'<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 11a3 3 0 1 0 0-6M17 14c2.6.3 4.5 2.2 4.5 5"/>',
  go:'<path d="M5 12h14M13 6l6 6-6 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function pvpSvg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+PVP_ICON[k]+'</svg>';}
(function(){
  var css=document.createElement("style");
  css.textContent=[
    "#pvpBtn,.pvpRnd{flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,255,255,.55);background:rgba(16,19,26,.55);color:#fff;padding:0;cursor:pointer;pointer-events:auto}",
    "#pvpBtn{width:40px;height:40px;margin-left:auto;margin-right:8px}#pvpBtn+#howBtn{margin-left:0}",
    /* 縦画面: 見出しのボタンを1列に収める */
    "@media (orientation:portrait){#menuHead{gap:5px}#menuHead h1{font-size:15px}#menuHead #storyBtn{padding:0 8px;font-size:11px}#menuHead #pvBtn{width:32px}#menuHead #pvpBtn{width:34px;height:34px;margin-right:0}#menuHead #howBtn{width:28px}}",
    "@media (orientation:portrait) and (max-width:340px){#menuHead{gap:3px}#menuHead h1{font-size:13px}}",
    "#pvpBtn svg,.pvpRnd svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
    ".pvpRnd{width:46px;height:46px}",
    "#pvpBox{position:fixed;inset:0;z-index:45;display:none;align-items:flex-start;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 18vh) 14px 14px;background:rgba(5,8,20,.6)}",
    "#pvpBox.open{display:flex}",
    "#pvpBox .box{width:100%;max-width:360px;background:rgba(16,19,26,.96);border-top:4px solid #ffd34d;padding:14px}",
    "#pvpBox .row{display:flex;gap:8px;align-items:center}",
    "#pvpWord{flex:1;min-width:0;height:46px;font-size:18px;font-weight:700;padding:0 12px;border:1px solid rgba(255,255,255,.3);background:#070a12;color:#fff;border-radius:0;-webkit-user-select:text;user-select:text;touch-action:manipulation}",
    "#pvpStatus{min-height:1.4em;margin-top:10px;font-size:13px;color:#c5cde0;text-align:center}",
    "@media (max-height:520px){#pvpBox{padding-top:12px}}",
    "#plates.pvpMany .plate.opp{height:20px;padding:0 6px;gap:4px;width:104px;box-sizing:border-box;justify-content:space-between}",
    "#plates.pvpMany .plate.opp .pct{font-size:12px}#plates.pvpMany .plate.opp .pct small{font-size:8px}",
    "#plates.pvpMany .plate.opp .who{font-size:9px}#plates.pvpMany .plate.opp .stocks{font-size:6px;letter-spacing:0}",
    "#plates.pvpMany .plate.opp .held{display:none}"].join("");
  document.head.appendChild(css);
  var btn=document.createElement("button");btn.id="pvpBtn";btn.type="button";btn.setAttribute("aria-label","合言葉で対戦");btn.title="合言葉で対戦";btn.innerHTML=pvpSvg("vs");
  $("menuHead").insertBefore(btn,$("howBtn"));
  var box=document.createElement("div");box.id="pvpBox";
  box.innerHTML='<div class="box"><form class="row" id="pvpForm" autocomplete="off"><button type="button" class="pvpRnd" id="pvpClose" aria-label="閉じる">'+pvpSvg("x")+
    '</button><input id="pvpWord" maxlength="24" placeholder="合言葉" aria-label="合言葉" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">'+
    '<button type="submit" class="pvpRnd" id="pvpGo" aria-label="この合言葉で参加">'+pvpSvg("go")+'</button></form><div id="pvpStatus" role="status"></div></div>';
  document.body.appendChild(box);
  ["keydown","keyup"].forEach(function(t){box.addEventListener(t,function(e){e.stopPropagation();if(t==="keydown"&&e.key==="Escape")pvpLeave();});});
  btn.addEventListener("click",function(){audio();SFX.select();pvpStatus("同じ合言葉の全員で対戦・途中参加OK");box.classList.add("open");});
  $("pvpClose").addEventListener("click",function(){pvpLeave();});
  $("pvpForm").addEventListener("submit",function(e){
    e.preventDefault();audio();
    var word=$("pvpWord").value.normalize("NFKC").trim().toLowerCase();
    if(!word){pvpStatus("合言葉を入れてください");return;}
    $("pvpWord").blur();pvpStart(word);
  });
})();
function pvpStatus(t){$("pvpStatus").textContent=t;}
function pvpStatusToast(t){$("resultText").textContent=t;showToast(t,2000);}
/* 名札に参加順の番号を付ける。人数が多い時は小さくして列を増やす */
var pvpBuildPlates0=buildPlates;
buildPlates=function(){
  pvpBuildPlates0();
  var wrap=$("plates"),P=game.pvp,many=!!(P&&P.live&&game.fighters.length>4);
  wrap.classList.toggle("pvpMany",many);
  if(!P||!P.live)return;
  var rows=Math.max(3,Math.floor((window.innerHeight*0.42-52)/23)),i=0;
  game.fighters.forEach(function(f){
    if(!f.plateEl||f.pnum===undefined)return;
    var tag=f.plateEl.querySelector(".who span:last-child");
    tag.textContent=many&&!f.isPlayer?"P"+(f.pnum+1):pvpName(f);
    if(f.isPlayer||!many)return;
    f.plateEl.style.top="calc(env(safe-area-inset-top,0px) + "+(52+(i%rows)*23)+"px)";
    f.plateEl.style.right="calc(env(safe-area-inset-right,0px) + "+(8+Math.floor(i/rows)*108)+"px)";
    i++;
  });
};
function pvpStart(word){
  pvpDrop();
  var P=game.pvp={live:false,myChar:game.selChar,round:0,roster:[],over:null,late:[],got:{},readyFor:0,readyAt:0,joinedAt:0,
    keep:{selStage:game.selStage,selChar:game.selChar,stocks:game.stocks,timeLimit:game.timeLimit,matchMode:game.matchMode,itemsOn:game.itemsOn}};
  var cur=function(){return game.pvp===P;};
  var lobby=function(){if(!P.live)pvpStatus(P.net.list().length?(P.net.list().length+1)+"人が参加中":"ほかの参加者を待っています…");};
  pvpStatus("接続中…");
  P.net=pvpJoin(word,{
    info:pvpInfo,
    ready:function(){if(cur())pvpStatus("ほかの参加者を待っています…");},
    beacon:function(p,m,fresh){
      if(!cur())return;
      p.c=clamp(m.c|0,0,CHARS.length-1);p.rd=m.rd|0;
      if(fresh){P.joinedAt=performance.now();lobby();}
      if(P.net.host()===p)pvpFollow(m.g);
      pvpBackup(p,m);
      pvpHostStep();
    },
    left:function(p,why){
      if(!cur())return;
      if(!P.net.list().length){if(P.live)pvpAlone(why==="bye"?"ほかの参加者が退出しました":"接続が切れました");else lobby();return;}
      lobby();pvpHostStep();
    },
    message:function(p,m){if(cur())pvpEvent(p,m);},
    tick:function(){if(cur())pvpHostStep();},
    reset:function(){if(!cur())return;if(P.live)pvpAlone("部屋をまとめ直しています…");P.round=0;},
    fail:function(){if(!cur())return;pvpDrop();pvpStatus("接続できません。通信を確認してください");}
  });
}
/* 部屋に1人だけになったら、部屋に残ったままメニューで次の人を待つ */
function pvpAlone(msg){
  var P=game.pvp;P.live=false;
  for(var k in P.keep)game[k]=P.keep[k];
  game.pvp=null;toMenu();game.pvp=P;
  $("pvpBox").classList.add("open");pvpStatus(msg+"。この部屋で待っています");
}
function pvpDrop(){
  var P=game.pvp;if(!P)return;
  game.pvp=null;if(P.net)P.net.close();
  for(var k in P.keep)game[k]=P.keep[k];
}
function pvpLeave(){pvpDrop();$("pvpBox").classList.remove("open");}
addEventListener("pagehide",function(){if(game.pvp&&game.pvp.net)game.pvp.net.close();});
