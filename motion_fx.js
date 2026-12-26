/* 攻撃の動き: motion_data.js の関節の向きを、キャラの肩・肘・股関節・膝・腰・胸・頭に当てる。
   見た目だけを変える。当たり判定、ダメージ、攻撃の時間は本体のまま。
   本体のあと、action_fx.js のあとに読み込む。 */
(function(){
"use strict";
var CLIPS=window.MOTION_CLIPS,FPS=window.MOTION_FPS;
if(!CLIPS||typeof window.updateTrail!=="function")return;

/* 本体の技の名前 → 使う動き。ここに無い技は本体の動きのまま */
var MAP={
  /* 剣 */
  hslash:"swordBig",cleave:"swordBig",hback:"slashB",iai:"slashB",kesa:"slashC",rise:"slashA",upswing2:"slashA",
  vslash:"chopDown",over2:"chopTwo",spinslash:"spin",backslash:"combo",lazyswing:{c:"wide",keep:1},flop:"woodchop",
  thrust:"dash",lance:"dash",lowsweep:"harvest",
  /* 素手 */
  jabL:"jab",cross:"cross",hook:"hook",uppercut:{c:"uppercut",legs:1},clawrake:"claw",crossclaw:"dual",
  tackle:{c:"shield",legs:1},
  /* 蹴り */
  frontkick:{c:"kickFront",legs:1},roundkick:{c:"kickRound",legs:1},flykick:{c:"kickSide",legs:1},backkick:{c:"kickBack",legs:1},
  axekick:{c:"axe",legs:1},stomp:{c:"knee",legs:1},sweepkick:{c:"sweep",legs:1},splitlow:{c:"handSpin",legs:1},
  flipkick:{c:"backflip",legs:1},pounce:{c:"dive",legs:1},bellyflop:{c:"dive",legs:1},
  /* 空中 */
  airup:{c:"slashA",legs:1},airdown:{c:"jumpChop",legs:1},airthrust:{c:"dash",legs:1},airspin:{c:"spin",keep:1},slam:{c:"jumpChop",legs:1},
  /* 投げ、魔法、飛び道具 */
  toss:"throw",grab:"push",throwf:"toss2",palm:"reach",raise:"summon",skyburst:"cheer",staffspin:"whirl",
  bowshot:"bow",recoil:"shootTwo",plant:"seed"
};

var api=window.__motion={enabled:true,map:MAP,preview:null,used:{}};
function V(x,y,z){return new THREE.Vector3(x,y,z);}
function Q(){return new THREE.Quaternion();}
var FWD=V(0,0,1);

/* 攻撃の経過時間から、使うコマを決める */
function frameAt(c,a){
  var d=a.data,cast=a.kind==="cast",st=cast?.06:Math.max(d.start,.01),ac=cast?.1:Math.max(d.active,.01),
      rc=Math.max(cast?d.start+d.active+d.rec-st-ac:d.rec,.05),t=a.t;
  var s=c.strike[0],e=Math.max(c.strike[1],s+1),from=Math.max(0,s-Math.round(FPS*.4)),to=Math.min(c.n-1,e+Math.round(FPS*.6));
  if(t<st){var k=t/st;return from+(s-from)*k*k*(3-2*k);}
  if(t<st+ac)return s+(e-s)*((t-st)/ac);
  return e+(to-e)*clamp((t-st-ac)/rc,0,1);
}
/* コマの間をなめらかにつないで取り出す */
function sample(c,f){
  var i=Math.floor(clamp(f,0,c.n-1)),j=Math.min(c.n-1,i+1),u=clamp(f,0,c.n-1)-i,o=sample.buf;
  for(var k=0;k<43;k++)o[k]=c.d[i*43+k]+(c.d[j*43+k]-c.d[i*43+k])*u;
  return o;
}
sample.buf=new Array(43);
function quat(o,i){return Q().set(o[i],o[i+1],o[i+2],o[i+3]).normalize();}
function dir(o,i){return V(o[i],o[i+1],o[i+2]).normalize();}

/* 2本の骨（肩と肘、股関節と膝）を、上の向き u と下の向き v に合わせる。hinge は曲がる向き */
function limb(a,b,end,u,v,hinge,rootQ,w){
  var pq=a.parent.getWorldQuaternion(Q()).invert(),toLocal=Q().multiplyQuaternions(pq,rootQ);
  var U=u.clone().applyQuaternion(toLocal).normalize();
  var bias=FWD.clone().multiplyScalar(hinge<0?.06:-.06);
  var Vv=v.clone().add(bias).applyQuaternion(toLocal).normalize();
  var bend=Math.min(2.6,Math.acos(clamp(U.dot(Vv),-1,1)));
  var lower=(end?end.position.clone():V(0,-1,0)).normalize().applyEuler(new THREE.Euler(hinge*bend,0,0));
  var q=Q().setFromUnitVectors(b.position.clone().normalize(),U);
  var x=lower.applyQuaternion(q),y=Vv.clone();
  x.addScaledVector(U,-x.dot(U));y.addScaledVector(U,-y.dot(U));
  if(x.lengthSq()>1e-6&&y.lengthSq()>1e-6)
    q.premultiply(Q().setFromAxisAngle(U,Math.atan2(U.dot(x.clone().cross(y)),x.dot(y))));
  a.quaternion.slerp(q,w);
  b.rotation.x+=(hinge*bend-b.rotation.x)*w;
}
function pointWeapon(wpn,tip,d,w){
  wpn.parent.updateWorldMatrix(true,false);
  var wq=wpn.getWorldQuaternion(Q()),cur=tip.clone().applyQuaternion(wq).normalize();
  var to=Q().setFromUnitVectors(cur,d).multiply(wq);
  wpn.quaternion.slerp(wpn.parent.getWorldQuaternion(Q()).invert().multiply(to),w);
}
/* keep のときは体の回転や宙返りを本体のままにして、手足だけを動きの腰から見た向きで当てる */
function apply(f,o,w,legs,keep){
  var m=f.model,hq=quat(o,0),cq=quat(o,4),eq=quat(o,8),back=keep?hq.clone().invert():null;
  if(!keep)m.hips.quaternion.slerp(hq,w);
  m.torsoG.quaternion.slerp(hq.clone().invert().multiply(cq),w);
  if(m.chestG)m.chestG.quaternion.slerp(Q(),w);
  if(m.headG)m.headG.quaternion.slerp(cq.clone().invert().multiply(eq),w);
  if(legs&&!keep&&f.grounded)m.hips.position.y+=(m.baseHipsY*o[12]-m.hips.position.y)*w;
  m.group.updateMatrixWorld(true);
  var root=keep?m.hips.getWorldQuaternion(Q()):m.group.getWorldQuaternion(Q());
  function d(i){var v=dir(o,i);return back?v.applyQuaternion(back):v;}
  limb(m.armL.sh,m.armL.el,m.armL.hd||m.armL.hand,d(13),d(16),-1,root,w);
  limb(m.armR.sh,m.armR.el,m.armR.hd||m.armR.hand,d(19),d(22),-1,root,w);
  if(legs){
    limb(m.legL.hip,m.legL.kn,m.legL.ft,d(25),d(28),1,root,w);
    limb(m.legR.hip,m.legR.kn,m.legR.ft,d(31),d(34),1,root,w);
  }
  if(m.wpnTurn&&m.wpnR&&m.wpnTip&&(o[40]||o[41]||o[42])){
    m.group.updateMatrixWorld(true);
    pointWeapon(m.wpnR,m.wpnTip,d(40).applyQuaternion(root),w);
    if(m.wpnL)pointWeapon(m.wpnL,m.wpnTip,d(37).applyQuaternion(root),w);
  }
}
/* いま使える動きと、その重み */
function pick(f,dt){
  var a=f.attack,s=f.mo||(f.mo={w:0,clip:null,frame:0,legs:false});
  var free=!f.dead&&!f.dragonForm&&!(f.hitstun>0)&&!(f.rolling>0)&&f.downT==null&&!f.guarding;
  var name=a&&a.kind!=="flurry"?a.move:null,e=name?MAP[name]:null;
  if(typeof e==="string")e={c:e};
  if(e&&a.kind==="spin"&&!e.keep)e=null;
  var c=e?CLIPS[e.c]:null;
  if(free&&c&&api.enabled){
    s.clip=c;s.keep=!!e.keep;s.frame=frameAt(c,a);api.used[name]=(api.used[name]||0)+1;
    /* 蹴りや宙返りのように脚が主役の技は、空中や移動中でも脚まで当てる */
    s.legs=!!e.legs||f.grounded&&Math.hypot(f.vel.x,f.vel.z)<2.5;
    s.w=Math.min(1,s.w+dt*16);
  }else s.w=Math.max(0,s.w-dt*(free?9:40));
  return s;
}
var last=performance.now();
var orig=window.updateTrail;
window.updateTrail=function(f,mv,dt){
  try{
    var p=api.preview;
    if(p&&f===game.player&&CLIPS[p.clip])apply(f,sample(CLIPS[p.clip],p.frame),1,true);
    else{var s=pick(f,dt||.016);if(s.w>.01&&s.clip)apply(f,sample(s.clip,s.frame),s.w,s.legs,s.keep);}
  }catch(e){if(window.__arenaErrors&&window.__arenaErrors.length<20)window.__arenaErrors.push("motion: "+(e&&e.stack||e));}
  return orig.apply(this,arguments);
};
})();
