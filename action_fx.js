/* ================= アクション演出の追加 =================
   本体のコードは変えず、既存の関数を包んで見た目だけを足す。
   当たり判定・ダメージ・通信対戦の中身には触れない。 */
(function(){
"use strict";
var A=window.FX_ASSETS;
if(!A||!window.THREE)return;

var V=function(x,y,z){return new THREE.Vector3(x,y,z)};
var UP=V(0,1,0),FWD=V(0,0,1);
var GUNS={cannon:1,pistols:1,rifle:1,raygun:1,revolver:1,tube:1};
var STONE={sky:0x6f8a5c,castle:0x8b837c,volcano:0x5a453e,orbit:0x8d98ad,snow:0xa9bfd6,ship:0x96643a,ruins:0x8a7a5a,temple:0x8b7f72};

function safe(fn){
  try{fn()}catch(e){
    if(window.__arenaErrors&&window.__arenaErrors.length<20)window.__arenaErrors.push("fx: "+(e&&e.stack||e));
  }
}
function live(){return game&&game.stage}
function floorAt(x,y,z){return live()?groundHeightAt(game.stage,x,z,y).y:-Infinity}
function stoneColor(){return STONE[STAGES[game.selStage]&&STAGES[game.selStage].id]||0xb5ada5}

/* ---------- 破片（Blenderで作った6種類） ---------- */
var PER=40,shardMeshes=[],debris=[],dummy=new THREE.Object3D(),tint=new THREE.Color();
var zero=new THREE.Matrix4().makeScale(0,0,0);
A.shards.forEach(function(arr){
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(arr),3));
  geo.computeVertexNormals();
  var m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.92,metalness:0,flatShading:true}),PER);
  for(var i=0;i<PER;i++){m.setMatrixAt(i,zero);m.setColorAt(i,tint.set(0xffffff));}
  m.frustumCulled=false;scene.add(m);
  shardMeshes.push({mesh:m,next:0,used:[]});
});
function throwDebris(pos,n,power,size,color){
  for(var k=0;k<n;k++){
    var s=Math.floor(Math.random()*shardMeshes.length),sm=shardMeshes[s];
    var idx=sm.next;sm.next=(sm.next+1)%PER;
    if(sm.used[idx])debris.splice(debris.indexOf(sm.used[idx]),1);
    var a=rand(0,6.283),out=rand(.25,1)*power;
    var d={s:s,i:idx,t:0,life:rand(1.7,2.9),rest:false,size:size*rand(.55,1.45),
      p:V(pos.x+Math.cos(a)*.2,pos.y+rand(0,.3),pos.z+Math.sin(a)*.2),
      v:V(Math.cos(a)*out,rand(.6,1.25)*power,Math.sin(a)*out),
      r:new THREE.Euler(rand(0,6),rand(0,6),rand(0,6)),w:V(rand(-12,12),rand(-12,12),rand(-12,12))};
    sm.used[idx]=d;debris.push(d);
    tint.set(color);tint.offsetHSL(0,0,rand(-.16,.06));
    sm.mesh.setColorAt(idx,tint);sm.mesh.instanceColor.needsUpdate=true;
  }
}
function updateDebris(dt){
  for(var i=debris.length-1;i>=0;i--){
    var d=debris[i];d.t+=dt;
    if(!d.rest){
      var before=d.p.y;
      d.v.y-=22*dt;d.p.addScaledVector(d.v,dt);
      d.r.x+=d.w.x*dt;d.r.y+=d.w.y*dt;d.r.z+=d.w.z*dt;
      var half=d.size*.28,gy=floorAt(d.p.x,before,d.p.z);
      if(d.v.y<0&&d.p.y<gy+half){
        d.p.y=gy+half;d.v.y*=-.36;d.v.x*=.6;d.v.z*=.6;d.w.multiplyScalar(.55);
        if(d.v.y<1.3){d.rest=true;}
      }
    }
    var sm=shardMeshes[d.s],gone=d.t>=d.life||d.p.y<-20;
    if(gone){sm.mesh.setMatrixAt(d.i,zero);sm.used[d.i]=null;debris.splice(i,1);}
    else{
      dummy.position.copy(d.p);dummy.rotation.copy(d.r);
      dummy.scale.setScalar(d.size*Math.min(1,(d.life-d.t)/.45));
      dummy.updateMatrix();sm.mesh.setMatrixAt(d.i,dummy.matrix);
    }
    sm.mesh.instanceMatrix.needsUpdate=true;
  }
}

/* ---------- 煙・ひび・火花・銃口の光 ---------- */
var loader=new THREE.TextureLoader();
var smokeTex=loader.load(A.smoke),crackTex=loader.load(A.crack);
var puffs=[],cracks=[],sparks=[],flashes=[];

function smoke(pos,n,size,color,rise){
  for(var i=0;i<n;i++){
    if(puffs.length>=48)removePuff(0);
    var m=new THREE.SpriteMaterial({map:smokeTex,color:color,transparent:true,depthWrite:false,opacity:0,rotation:rand(0,6.28)});
    var s=new THREE.Sprite(m),a=rand(0,6.28),sp=rand(.4,2.4)*size;
    s.position.set(pos.x+Math.cos(a)*.3*size,pos.y+rand(.05,.5)*size,pos.z+Math.sin(a)*.3*size);
    scene.add(s);
    puffs.push({s:s,t:0,life:rand(.7,1.35),s0:size*rand(.5,.9),s1:size*rand(2,3.1),peak:rand(.45,.75),
      v:V(Math.cos(a)*sp,rand(.3,1.3)*rise,Math.sin(a)*sp),spin:rand(-.8,.8)});
  }
}
function removePuff(i){var p=puffs[i];scene.remove(p.s);p.s.material.dispose();puffs.splice(i,1);}

function crack(pos,radius){
  var gy=floorAt(pos.x,pos.y+.5,pos.z);
  if(!(pos.y-gy<2.2))return;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(radius*2,radius*2),
    new THREE.MeshBasicMaterial({map:crackTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  m.rotation.x=-Math.PI/2;m.rotation.z=rand(0,6.28);m.position.set(pos.x,gy+.02,pos.z);
  scene.add(m);cracks.push({m:m,t:0});
  if(cracks.length>10)removeCrack(0);
}
function removeCrack(i){var c=cracks[i];scene.remove(c.m);c.m.geometry.dispose();c.m.material.dispose();cracks.splice(i,1);}

function spark(pos,color,n,speed){
  var arr=new Float32Array(n*6),vel=[];
  for(var i=0;i<n;i++){
    var v=V(rand(-1,1),rand(-.3,1),rand(-1,1)).normalize().multiplyScalar(rand(.4,1)*speed);
    vel.push(v);
  }
  var geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(arr,3));
  var line=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  line.position.copy(pos);line.frustumCulled=false;scene.add(line);
  sparks.push({line:line,vel:vel,t:0,life:.28,pos:vel.map(function(){return V(0,0,0)})});
}
function removeSpark(i){var s=sparks[i];scene.remove(s.line);s.line.geometry.dispose();s.line.material.dispose();sparks.splice(i,1);}

var muzzleGeo=new THREE.BufferGeometry();
muzzleGeo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(A.muzzle),3));
/* 光源は増減させると描画の作り直しが起きるので、1個を使い回す */
var flashLight=new THREE.PointLight(0xffc36a,0,9,1.6);scene.add(flashLight);
var flashLightT=0;
function muzzle(parent,pos,dir,color,size,onTop){
  var m=new THREE.Mesh(muzzleGeo,new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.95,
    blending:THREE.AdditiveBlending,depthWrite:false,depthTest:!onTop,side:THREE.DoubleSide}));
  m.position.copy(pos);m.quaternion.setFromUnitVectors(FWD,dir);m.rotateZ(rand(0,6.28));
  m.scale.setScalar(size*rand(.85,1.2));m.renderOrder=onTop?999:0;
  parent.add(m);flashes.push({m:m,t:0,life:.075});
}
function removeFlash(i){var f=flashes[i];if(f.m.parent)f.m.parent.remove(f.m);f.m.material.dispose();flashes.splice(i,1);}

function updateOthers(dt){
  var i;
  for(i=puffs.length-1;i>=0;i--){
    var p=puffs[i];p.t+=dt;var u=p.t/p.life;
    if(u>=1){removePuff(i);continue;}
    p.v.multiplyScalar(Math.max(0,1-3.2*dt));p.s.position.addScaledVector(p.v,dt);
    p.s.material.rotation+=p.spin*dt;
    p.s.scale.setScalar(p.s0+(p.s1-p.s0)*(1-Math.pow(1-u,2.4)));
    p.s.material.opacity=p.peak*Math.min(1,u*9)*(1-u);
  }
  for(i=cracks.length-1;i>=0;i--){
    var c=cracks[i];c.t+=dt;
    if(c.t>7){removeCrack(i);continue;}
    c.m.material.opacity=.85*Math.min(1,(7-c.t)/1.6);
  }
  for(i=sparks.length-1;i>=0;i--){
    var s=sparks[i];s.t+=dt;
    if(s.t>=s.life){removeSpark(i);continue;}
    var a=s.line.geometry.attributes.position.array;
    for(var j=0;j<s.vel.length;j++){
      var v=s.vel[j],q=s.pos[j];v.y-=18*dt;q.addScaledVector(v,dt);
      a[j*6]=q.x;a[j*6+1]=q.y;a[j*6+2]=q.z;
      a[j*6+3]=q.x-v.x*.035;a[j*6+4]=q.y-v.y*.035;a[j*6+5]=q.z-v.z*.035;
    }
    s.line.geometry.attributes.position.needsUpdate=true;
    s.line.material.opacity=1-s.t/s.life;
  }
  for(i=flashes.length-1;i>=0;i--){flashes[i].t+=dt;if(flashes[i].t>=flashes[i].life)removeFlash(i);}
  flashLightT=Math.max(0,flashLightT-dt);flashLight.intensity=flashLightT*34;
}

/* ---------- 撃った手応え ---------- */
/* 反動は銃、胸、頭、カメラを別々のばねにして、順に遅らせて伝える。
   ばねの速さを足し込むので、連射すると揺れが重なる（参考: @minstin.jp の銃撃アクション） */
var RECOIL={gun:{w:34,z:.42,wait:0},chest:{w:16,z:.5,wait:.045},head:{w:12,z:.55,wait:.09},camera:{w:20,z:.45,wait:.165}};
var PARTS=Object.keys(RECOIL);
function recoilOf(f){
  return f.rec||(f.rec={q:[],gun:{x:0,v:0},chest:{x:0,v:0},head:{x:0,v:0},camera:{x:0,v:0},aimT:0,aim:0,roll:1,gap:null});
}
function kick(f,power){
  var r=recoilOf(f);r.roll=-r.roll;
  PARTS.forEach(function(k){r.q.push({k:k,left:RECOIL[k].wait,power:power})});
}
function canAim(f){
  return !f.dead&&!f.dragonForm&&!(f.hitstun>0)&&!(f.rolling>0)&&f.downT==null&&!f.guarding&&(!f.attack||f.attack.kind==="cast");
}
function stepRecoil(f,dt){
  var r=recoilOf(f),n=Math.max(1,Math.ceil(Math.min(dt,.05)*240)),h=Math.min(dt,.05)/n;
  for(var s=0;s<n;s++){
    for(var i=r.q.length-1;i>=0;i--){
      var e=r.q[i];e.left-=h;
      if(e.left>0)continue;
      var c=RECOIL[e.k];
      r[e.k].v+=e.power*c.w/Math.exp(-c.z*Math.acos(c.z)/Math.sqrt(1-c.z*c.z));  /* 1発の最大の振れ幅が power になる */
      r.q.splice(i,1);
    }
    for(var j=0;j<PARTS.length;j++){
      var p=RECOIL[PARTS[j]],o=r[PARTS[j]];
      o.v+=(-p.w*p.w*o.x-2*p.z*p.w*o.v)*h;o.x=Math.max(-1.6,Math.min(1.6,o.x+o.v*h));
    }
  }
  if(GUNS[vmWeaponKind(f.ch)]&&(f.chargeT>=0||f.attack&&f.attack.kind==="cast"))r.aimT=Math.max(r.aimT,.2);
  r.aimT=Math.max(0,r.aimT-dt);
  var want=r.aimT>0&&canAim(f)?1:0;
  r.aim+=(want-r.aim)*(1-Math.exp(-(want?22:8)*dt));
}

/* ---------- 構え: 手を銃の位置に合わせる ---------- */
var TWO_HAND={cannon:1,rifle:1,tube:1};
/* 肩と肘の2本の骨で、手を target（ワールド座標）へ運ぶ。pole は肘を向ける先 */
function solveArm(arm,target,pole,w){
  var sh=arm.sh,el=arm.el,hd=arm.hd||arm.hand;
  var a=el.position.length(),b=hd.position.length();
  var T=sh.parent.worldToLocal(target.clone()).sub(sh.position);
  var d=clamp(T.length(),Math.abs(a-b)+.02,(a+b)*.999);
  var bend=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  var h=hd.position.clone().applyEuler(new THREE.Euler(-bend,0,0)).add(el.position);
  var dir=T.normalize(),q=new THREE.Quaternion().setFromUnitVectors(h.normalize(),dir);
  var e=el.position.clone().applyQuaternion(q),P=sh.parent.worldToLocal(pole.clone()).sub(sh.position);
  e.addScaledVector(dir,-e.dot(dir));P.addScaledVector(dir,-P.dot(dir));
  if(e.lengthSq()>1e-6&&P.lengthSq()>1e-6)
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir,Math.atan2(dir.dot(e.clone().cross(P)),e.dot(P))));
  sh.quaternion.slerp(q,w);
  el.rotation.x+=(-bend-el.rotation.x)*w;
}
/* 武器の先を dir へ向ける */
function pointWeapon(wpn,tip,dir,w){
  wpn.parent.updateWorldMatrix(true,true);
  var wq=wpn.getWorldQuaternion(new THREE.Quaternion()),cur=tip.clone().applyQuaternion(wq).normalize();
  var to=new THREE.Quaternion().setFromUnitVectors(cur,dir).multiply(wq);
  var local=wpn.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(to);
  wpn.quaternion.slerp(local,w);
}
function aimPose(f,r){
  var m=f.model,w=r.aim,g=r.gun.x,kind=vmWeaponKind(f.ch);
  if(w<.02||!GUNS[kind]||!m.wpnR||!m.wpnTip||!(m.armR.hd||m.armR.hand))return;
  m.group.updateMatrixWorld(true);
  var rs=m.armR.sh.getWorldPosition(V(0,0,0)),ls=m.armL.sh.getWorldPosition(V(0,0,0));
  var sc=m.armR.sh.getWorldScale(V(0,0,0)).y,side=rs.clone().sub(ls).normalize(),up=V(0,1,0);
  var F=V(Math.sin(f.visFace),0,Math.cos(f.visFace));
  var grip=rs.clone().add(ls).multiplyScalar(.5)
    .addScaledVector(side,(kind==="pistols"?.2:.06)*sc).addScaledVector(F,(.26-.12*g)*sc).addScaledVector(up,(-.16+.06*g)*sc);
  var dir=F.clone().multiplyScalar(Math.cos(.35*g)).addScaledVector(up,Math.sin(.35*g)).normalize();
  solveArm(m.armR,grip,rs.clone().addScaledVector(side,.5).addScaledVector(up,-.8),w);
  pointWeapon(m.wpnR,m.wpnTip,dir,w);
  m.group.updateMatrixWorld(true);
  var hd=m.armL.hd||m.armL.hand,leftPole=ls.clone().addScaledVector(side,-.5).addScaledVector(up,-.8);
  if(TWO_HAND[kind]){
    var gp=m.wpnR.getWorldPosition(V(0,0,0)),muz=m.wpnR.localToWorld(m.wpnTip.clone()),fore=V(0,0,0);
    var arm=m.armL,reach=(arm.el.position.length()+(arm.hd||arm.hand).position.length())*sc*.985;
    /* 前を持つ位置は、腕が届く所まで手元へ寄せる */
    for(var t=.45;t>=0;t-=.05){fore.copy(gp).lerp(muz,t);fore.y-=.03*sc;if(fore.distanceTo(ls)<=reach)break;}
    solveArm(m.armL,fore,leftPole,w);
    m.group.updateMatrixWorld(true);
    r.gap=hd.getWorldPosition(V(0,0,0)).distanceTo(fore);
  }else if(kind==="pistols"&&m.wpnL){
    solveArm(m.armL,grip.clone().addScaledVector(side,-.4*sc),leftPole,w);
    pointWeapon(m.wpnL,m.wpnTip,dir,w);
  }
}

var tracerGeo=new THREE.CylinderGeometry(.035,0,1.4,6,1,true);tracerGeo.rotateX(Math.PI/2);tracerGeo.translate(0,0,-.75);
var tracerMats={},tracers=[],eye=V(0,0,0);
/* 目の前では軌跡が大きく見えすぎるので、離れるにつれて伸ばす */
function updateTracers(){
  camera.getWorldPosition(eye);
  for(var i=tracers.length-1;i>=0;i--){
    var t=tracers[i];
    if(!t.parent||!t.parent.parent){tracers.splice(i,1);continue;}
    var k=Math.min(1,Math.max(0,(t.parent.position.distanceTo(eye)-2.5)/4));
    t.visible=k>.02;t.scale.z=Math.max(k,.02);
  }
}
/* 一人称の武器で、いちばん前に出ている点（銃口）をカメラ基準で返す */
var box=new THREE.Box3(),corner=V(0,0,0);
/* 一人称の武器。キャラ付きの腕は1つの入れ物に腕と武器が入り、それ以外は腕と武器が並ぶ */
function vmWeapon(right){
  if(!right||!right.children.length)return null;
  return right.children.length===1?right.children[0].children[1]||null:right.children[1];
}
var box=new THREE.Box3(),corner=V(0,0,0);
/* 武器の中で、握りからいちばん遠い点（武器の入れ物から見た位置） */
function weaponEnd(right){
  var w=vmWeapon(right);if(!w)return null;
  if(w.userData.end)return w.userData.end;
  right.updateWorldMatrix(true,true);
  var best=null,far=-1;
  w.traverse(function(m){
    if(!m.isMesh)return;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
    box.copy(m.geometry.boundingBox);
    for(var i=0;i<8;i++){
      corner.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z);
      right.worldToLocal(m.localToWorld(corner));
      if(corner.length()>far){far=corner.length();best=corner.clone();}
    }
  });
  return w.userData.end=best;
}

/* ---------- 一人称の構え: 銃を照準へ向け、左手を添える ---------- */
var AIM_DIR=V(-.27,.14,-1).normalize();
function aimGrip(){var p=window.innerWidth<window.innerHeight;return V(p?.16:.22,-.27,-.7);}
/* 腕を、肘が画面の下のすみから来る向きにする。elbow は手首から見た肘の方向、base は組み立てた時の向き */
function reachFrom(holder,side,elbow,w){
  var arm=holder&&holder.children[0];
  if(!arm||arm.isMesh||!arm.children.length)return;
  if(!arm.userData.base)arm.userData.base=arm.quaternion.clone();
  var to=new THREE.Quaternion().setFromUnitVectors(V(-side*.34,.5,-.8).normalize(),elbow.clone().negate()).multiply(arm.userData.base);
  arm.quaternion.copy(arm.userData.base).slerp(to,w);
}
function supportHand(ch){
  var g=vmGroup.userData.support;
  if(g!==undefined)return g;
  g=new THREE.Group();g.add(vmFromModel(ch,-1,"rifle")||buildVmArm(ch,-1));
  g.traverse(function(o){o.renderOrder=999;if(o.isMesh){o.castShadow=o.receiveShadow=false;vmFront(o);o.frustumCulled=false;}});
  vmGroup.add(g);
  return vmGroup.userData.support=g;
}
function aimView(right,r){
  var pl=game.player,kind=vmWeaponKind(pl.ch),end=weaponEnd(right),w=r.aim;
  var sculpted=right.children.length===1,own=sculpted?right.children[0]:null;
  if(!end||!GUNS[kind])return;
  var two=TWO_HAND[kind],hand=two?supportHand(pl.ch):vmGroup.userData.support;
  if(w<.02){
    if(own&&own.children[0]&&own.children[0].userData.base)own.children[0].quaternion.copy(own.children[0].userData.base);
    if(hand)hand.visible=false;
    return;
  }
  var grip=aimGrip(),to=new THREE.Quaternion().setFromUnitVectors(end.clone().normalize(),AIM_DIR);
  right.position.lerp(grip,w);right.quaternion.slerp(to,w);
  if(own)reachFrom(own,1,V(.45,-.6,.65).normalize().applyQuaternion(right.quaternion.clone().invert()),w);
  if(!two||!hand)return;
  var fore=grip.clone().addScaledVector(AIM_DIR,end.length()*right.scale.x*.42);
  fore.y-=.03;
  hand.visible=true;hand.scale.setScalar(right.scale.x);
  hand.position.copy(fore).add(V(-.2,-.4,.2).multiplyScalar(1-w));
  reachFrom(hand.children[0].isMesh?null:hand.children[0],-1,V(-.6,-.55,.6).normalize(),1);
}
function tracerMat(color){
  return tracerMats[color]||(tracerMats[color]=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.45,
    blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
}
function scoped(){return !!(window.scope&&window.scope.on);}
function fired(owner,pos,dir,color){
  var kind=vmWeaponKind(owner.ch),gun=!!GUNS[kind],mine=owner===game.player;
  var light=gun?0xffd27a:color;
  kick(owner,gun?1:.55);
  if(gun){var rec=recoilOf(owner);rec.aimT=.7;rec.aim=Math.max(rec.aim,.75);}
  if(mine&&gun){shake=Math.max(shake,.1);if(fovPunch>-1)fovPunch=2.4;}
  if(kind==="bow")return;
  if(mine&&scoped()){/* スコープの中には銃口の光を出さない */}
  else if(mine&&game.viewMode==="fps"){
    var portrait=window.innerWidth<window.innerHeight;
    var end=weaponEnd(vmGroup&&vmGroup.getObjectByName("vmRight"));
    /* 銃は撃つ瞬間に構えの位置へ移るので、光もその銃口に出す */
    var tip=gun&&end?aimGrip().addScaledVector(AIM_DIR,end.length()*.6):V(portrait?.2:.55,-.22,-1.2);
    muzzle(camera,tip,V(-.1,.08,-1).normalize(),light,gun?.3:.2,true);
  }else muzzle(scene,pos,dir,light,gun?.95:.6,false);
  flashLight.color.set(light);flashLight.position.copy(pos);flashLightT=.09;
  /* 自分の一人称では、目の前の煙と火花が視界をふさぐので出さない */
  if(gun&&!(mine&&game.viewMode==="fps")){spark(pos,0xffd27a,7,7);smoke(pos,1,.28,0xbbbbbb,1.4);}
}

/* ---------- 着弾と爆発 ---------- */
function impact(pos,color){
  spark(pos,color,14,9);throwDebris(pos,5,4.2,.14,stoneColor());smoke(pos,2,.35,0xc9c2ba,.8);
}
var inBlast=false;
function blast(pos,radius){
  var power=Math.max(1,radius/3);
  throwDebris(pos,34,8.5*Math.sqrt(power),.34,stoneColor());
  throwDebris(pos,12,11,.16,0x3a302a);
  smoke(pos,6,1.25*Math.sqrt(power),0x5b514a,1.5);
  smoke(pos,4,.9,0xd9a066,2.2);
  spark(pos,0xffb04a,30,15);
  crack(pos,radius*.95);
}
function heavyHit(def,dealt,wasGrounded){
  var at=V(def.pos.x,def.pos.y+1.1,def.pos.z),foot=V(def.pos.x,def.pos.y+.15,def.pos.z);
  spark(at,0xfff0b0,dealt>=18?22:12,dealt>=18?13:9);
  if(!wasGrounded)return;
  throwDebris(foot,dealt>=18?16:7,dealt>=18?6.5:4.5,.2,stoneColor());
  smoke(foot,dealt>=18?5:2,.6,0xc9c2ba,.6);
  if(dealt>=18)crack(foot,2);
}

/* ---------- 既存の関数を包む ---------- */
function wrap(name,make){
  var orig=window[name];
  if(typeof orig==="function")window[name]=make(orig);
}
wrap("spawnProjectile",function(orig){return function(owner,opts){
  orig(owner,opts);
  safe(function(){
    if(!owner||!opts||!opts.vel||!owner.pos)return;
    var p=opts.pos,near=Math.hypot(p.x-owner.pos.x,p.z-owner.pos.z)<2.6&&Math.abs(p.y-owner.pos.y-1.3)<1.8;
    if(!near||opts.explodeR||opts.spin||opts.vel.length()<12)return;
    var t=new THREE.Mesh(tracerGeo,tracerMat(opts.color||0xffffff));
    t.visible=false;opts.mesh.add(t);tracers.push(t);
    fired(owner,p.clone(),opts.vel.clone().normalize(),opts.color||0xffffff);
  });
}});
wrap("fireLaser",function(orig){return function(f,fx,fz,p){
  orig(f,fx,fz,p);
  safe(function(){fired(f,V(f.pos.x+fx,f.pos.y+1.4,f.pos.z+fz),V(fx,0,fz).normalize(),0x8fe9ff)});
}});
wrap("updateProjectiles",function(orig){return function(dt,st){
  var before=projectiles.slice();
  orig(dt,st);
  safe(function(){
    before.forEach(function(q){
      if(projectiles.indexOf(q)<0&&!q.explodeR&&q.t<=q.life&&q.mesh.position.y>-6)impact(q.mesh.position.clone(),q.color);
    });
  });
}});
wrap("explode",function(orig){return function(pos,owner,radius,dmg,kb){
  safe(function(){blast(pos,radius)});
  inBlast=true;
  try{orig(pos,owner,radius,dmg,kb)}finally{inBlast=false}
}});
wrap("applyHit",function(orig){return function(att,def){
  var before=def?def.percent:0,wasGrounded=!!(def&&def.grounded);
  var out=orig.apply(this,arguments);
  safe(function(){
    if(!inBlast&&def&&def.pos&&def.percent-before>=12)heavyHit(def,def.percent-before,wasGrounded);
  });
  return out;
}});
wrap("updateEffects",function(orig){return function(dt){
  orig(dt);safe(function(){
    updateDebris(dt);updateOthers(dt);updateTracers();
    game.fighters.forEach(function(f){if(f.rec||GUNS[vmWeaponKind(f.ch)])stepRecoil(f,dt)});
  });
}});
wrap("animateFighter",function(orig){return function(f,dt){
  var m=f.model;
  /* 構えで回した武器の向きは、毎回もとに戻してから本体の動きを計算する */
  [["wpnR","restR"],["wpnL","restL"]].forEach(function(k){
    var w=m[k[0]];if(!w)return;
    if(!m[k[1]]||m[k[1]].of!==w)m[k[1]]={of:w,y:w.rotation.y,z:w.rotation.z};
    w.rotation.set(w.rotation.x,m[k[1]].y,m[k[1]].z);
  });
  orig(f,dt);
  safe(function(){
    var r=f.rec;if(!r)return;
    aimPose(f,r);
    m.torsoG.rotation.x-=r.chest.x*.2;
    if(m.headG)m.headG.rotation.x-=r.head.x*.16;
  });
}});
wrap("updateViewmodel",function(orig){return function(dt){
  orig(dt);
  safe(function(){
    var r=game.player&&game.player.rec;
    if(!r||!vmGroup||!vmGroup.visible)return;
    var w=vmGroup.getObjectByName("vmRight"),g=r.gun.x,c=r.chest.x;
    if(w)aimView(w,r);
    if(w){w.position.z+=g*.16+c*.05;w.position.y+=g*.03-c*.03;w.rotation.x+=g*.3;}
    if(vmLeft){vmLeft.position.z+=c*.05;vmLeft.position.y-=c*.03;}
  });
}});
wrap("updateCamera",function(orig){return function(dt){
  orig(dt);
  /* 見た目だけ揺らす。狙いの向きは変えない */
  safe(function(){
    var r=game.player&&game.player.rec;if(!r)return;
    var z=scoped()?.34:1;   /* 望遠中は揺れが大きく見えるので抑える */
    camera.rotation.x+=(r.head.x*.012+r.camera.x*.022)*z;
    camera.rotation.z+=r.camera.x*.008*r.roll*z;
  });
}});
wrap("clearBattle",function(orig){return function(){
  orig();
  safe(function(){
    debris.forEach(function(d){shardMeshes[d.s].mesh.setMatrixAt(d.i,zero);shardMeshes[d.s].mesh.instanceMatrix.needsUpdate=true;shardMeshes[d.s].used[d.i]=null;});
    debris.length=0;
    while(puffs.length)removePuff(0);
    while(cracks.length)removeCrack(0);
    while(sparks.length)removeSpark(0);
    while(flashes.length)removeFlash(0);
    tracers.length=0;
    flashLightT=0;flashLight.intensity=0;
  });
}});

window.__fx={kick:kick,count:function(){return{debris:debris.length,smoke:puffs.length,cracks:cracks.length,sparks:sparks.length,flashes:flashes.length}}};
})();
