/* ================= V6 new fighters (10) ================= */
(function(){
  function C(o){o.glb="pack";o.glbH=1.8;o.v6=1;CHARS.push(o);return o;}
  C({id:"tetsu",name:"テツ",role:"土俵育ちの力士。重く頑丈で、張り手と四股の衝撃で押し切る。",color:0x2b2f5c,accent:0xf1e4c4,skin:0xe2a880,hair:0x17120f,weapon:"fists",build:"bulky",
    speed:5.4,weight:1.75,power:1.36,jump:10.0,recovery:0.88,scale:1.2,range:2.3,stats:{速さ:1,重さ:5,攻撃力:5,復帰力:2},specialDesc:"必殺：四股踏み（周囲を打ち上げる）／空中：大跳躍プレス"});
  C({id:"fubuki",name:"フブキ",role:"氷の薙刀使い。長い間合いと、相手を凍らせる氷柱で戦場を分断する。",color:0xdbe9f8,accent:0x7fb8e8,skin:0xf9e2d4,hair:0xdcecff,weapon:"naginata",build:"slim",
    speed:7.4,weight:0.9,power:1.06,jump:11.6,recovery:1.12,scale:0.98,range:2.7,stats:{速さ:3,重さ:2,攻撃力:3,復帰力:4},specialDesc:"必殺：氷柱走り（前へ氷柱が連なる・凍結）／空中：昇り氷刃"});
  C({id:"jin",name:"ジン",role:"二丁拳銃の流れ者。離れた距離から撃ち、近づかれたら滑り込んで逃げる。",color:0x5a3a26,accent:0xa83228,skin:0xd29a70,hair:0x3a2a1c,weapon:"pistols",
    speed:7.9,weight:0.96,power:1.0,jump:11.5,recovery:1.05,scale:1.02,range:2.0,stats:{速さ:4,重さ:3,攻撃力:3,復帰力:3},specialDesc:"必殺：早撃ち三連／空中：反動跳び"});
  C({id:"momo",name:"モモ",role:"フライパンの料理人。飛び道具を打ち返し、料理で自分を回復する。",color:0xf2789a,accent:0xfff3e0,skin:0xfbd3b4,hair:0x8a4a2c,weapon:"pan",build:"slim",
    speed:7.6,weight:0.9,power:1.08,jump:11.7,recovery:1.14,scale:0.93,range:2.25,stats:{速さ:4,重さ:2,攻撃力:3,復帰力:4},specialDesc:"必殺：フライパン返し（飛び道具を打ち返す）／空中：湯気ジャンプ"});
  C({id:"bran",name:"ブラン",role:"大盾の騎士。守りが堅く、構えで受けて重い一撃を返す。",color:0x1f4f9a,accent:0xe0b23c,skin:0xf0c49e,hair:0xc9a254,weapon:"mace",build:"bulky",
    speed:6.0,weight:1.5,power:1.22,jump:10.4,recovery:0.92,scale:1.12,range:2.35,stats:{速さ:2,重さ:5,攻撃力:4,復帰力:2},specialDesc:"必殺：大盾の構え（受けると倍返し）／空中：盾突き上げ"});
  C({id:"suzu",name:"スズ",role:"二つの輪を操る踊り子。戻ってくる輪で挟み撃ちにする。",color:0x17a08c,accent:0xf2c14a,skin:0xc98c66,hair:0x241018,weapon:"chakram",build:"slim",
    speed:8.8,weight:0.82,power:0.96,jump:12.4,recovery:1.2,scale:0.96,range:2.1,maxJumps:3,stats:{速さ:5,重さ:1,攻撃力:3,復帰力:5},specialDesc:"必殺：戻り輪（往復して当たる）／空中：旋舞上昇"});
  C({id:"kuro",name:"クロウ",role:"大鎌の番人。離れた相手を引き寄せて刈り取る。",color:0x2a1a3e,accent:0xb04cff,skin:0xd6c6c4,hair:0xd8d4e4,weapon:"scythe",
    speed:7.6,weight:1.05,power:1.2,jump:11.4,recovery:1.18,scale:1.06,range:2.85,stats:{速さ:3,重さ:3,攻撃力:5,復帰力:4},specialDesc:"必殺：魂寄せ（前の相手を引き寄せる）／空中：鎌掛け跳び"});
  C({id:"dori",name:"ドリ",role:"ドリル腕の元気な工兵。回転突撃で何度も削る。",color:0xf28c28,accent:0xffd23f,skin:0xf2be96,hair:0xd8582a,weapon:"drill",build:"slim",
    speed:8.2,weight:0.88,power:1.04,jump:11.8,recovery:1.15,scale:0.9,range:2.0,stats:{速さ:4,重さ:2,攻撃力:3,復帰力:4},specialDesc:"必殺：ドリル突撃（多段ヒット）／空中：昇りドリル"});
  C({id:"bao",name:"バオ",role:"熊猫の拳法家。丸くて重いのに身軽。気の弾と転がりで攻める。",color:0x2f8a55,accent:0xe8b93c,skin:0xf4f1ea,hair:0x1c1a1e,weapon:"fists",build:"bulky",
    speed:7.0,weight:1.32,power:1.18,jump:11.0,recovery:1.0,scale:1.08,range:2.15,stats:{速さ:3,重さ:4,攻撃力:4,復帰力:3},specialDesc:"必殺：気功弾（大きくゆっくり進む）／空中：竹跳び"});
  C({id:"homura",name:"ホムラ",role:"花火筒を担ぐ職人。時間差で弾ける花火で空間を支配する。",color:0x23305c,accent:0xd8412f,skin:0xd89a6e,hair:0x9a2a1c,weapon:"tube",
    speed:6.8,weight:1.08,power:1.14,jump:11.0,recovery:1.05,scale:1.04,range:2.3,stats:{速さ:2,重さ:3,攻撃力:4,復帰力:3},specialDesc:"必殺：打ち上げ花火（少し遅れて爆発）／空中：噴射上昇"});

  Object.assign(ULT_NAMES,{tetsu:"横綱大土俵",fubuki:"絶対零度・銀世界",jin:"決闘の十二連",momo:"満腹フルコース",bran:"聖城の行進",
    suzu:"百花輪舞",kuro:"黄泉の大鎌",dori:"地核貫通ドリル",bao:"熊猫百裂掌",homura:"大輪乱れ打ち"});
  Object.assign(CHAR_TAG,{tetsu:"力士",fubuki:"氷薙刀",jin:"ガンマン",momo:"料理人",bran:"盾騎士",suzu:"踊り子",kuro:"大鎌",dori:"ドリル",bao:"熊猫拳",homura:"花火師"});
  Object.assign(RANGED,{jin:1,homura:1,fubuki:1,bao:1});

  /* own stance, breathing, run and move set */
  function copy(id,b,o){var src=PROFILE[id],p={};for(var k in src)p[k]=src[k];
    if(b){p.base={};POSE_KEYS.forEach(function(q){p.base[q]=(b[q]||src.base[q]).slice();});}
    for(var j in o)p[j]=o[j];return p;}
  Object.assign(PROFILE,{
    tetsu:copy("gou",{hr:[0.1,0,0],t:[0.3,0,0],h:[-0.3,0],R:[-0.9,0,-0.55,-1.2,0],L:[-0.9,0,0.55,-1.2,0],r:[-0.35,0.8,-0.42],l:[-0.35,0.8,0.42]},
      {br:[1.4,0.035],run:{lean:0.35,arm:0.55,elbow:-1.2,knee:0.75,bob:0.1,roll:0.16},weak:["jabL","cross","hook"],tilt:["stomp","tackle"],smash:["over2","slam"],air:["bellyflop","airup","airdown"],dash:"tackle",cast:"palm"}),
    fubuki:copy("raiga",{hr:[0.02,-0.55,0],t:[0.04,0.1,0],h:[0.02,0.42],R:[-0.3,0,-0.45,-1.0,0.5],L:[-1.15,0,-0.3,-0.9,0]},
      {br:[1.5,0.015],run:{lean:0.3,arm:0.3,elbow:-1.1,knee:0.9,bob:0.04},weak:["lance","hslash","rise"],tilt:["spinslash","thrust"],smash:["vslash","lance"],air:["airspin","airthrust","airdown"],dash:"lance",cast:"raise"}),
    jin:copy("kai",{hr:[0,0.25,0],t:[0,-0.1,0],h:[0.05,-0.1],R:[-0.25,0,-0.45,-0.9,0.1],L:[-0.25,0,0.45,-0.9,0.1],r:[0.12,0.15,-0.14],l:[-0.18,0.25,0.14]},
      {br:[2.0,0.02],run:{lean:0.22,arm:0.7,elbow:-1.1,knee:1.05,bob:0.06},weak:["jabL","cross","frontkick"],tilt:["roundkick","sweepkick"],smash:["recoil","axekick"],air:["flykick","airup","airdown"],dash:"flykick",cast:"bowshot"}),
    momo:copy("leo",{R:[-0.9,0,-0.3,-1.2,0.2],L:[-0.5,0,0.5,-1.4,0]},
      {br:[4.2,0.04],run:{lean:0.2,arm:0.8,elbow:-1.2,knee:1.25,bob:0.11},weak:["hslash","hback","rise"],tilt:["cleave","hslash"],smash:["vslash","spinslash"],air:["airspin","airup","airdown"],dash:"hslash",cast:"toss"}),
    bran:copy("gou",{hr:[0.03,0.3,0],t:[0.08,-0.15,0],h:[0,-0.1],R:[-0.35,0,-0.4,-1.1,0.2],L:[-1.0,0,0.15,-1.4,0]},
      {br:[1.5,0.02],run:{lean:0.25,arm:0.4,elbow:-1.0,knee:0.75,bob:0.08,roll:0.07},weak:["cleave","hback","upswing2"],tilt:["tackle","cleave"],smash:["over2","cleave"],air:["airdown","airup","bellyflop"],dash:"tackle",cast:"raise"}),
    suzu:copy("sora",{hr:[0,-0.5,0.08],t:[-0.05,0.2,-0.1],h:[0,0.3],R:[-1.5,0,-0.9,-0.5,0],L:[-0.3,0,0.85,-0.7,0],r:[0.15,0.2,-0.04],l:[-0.5,0.9,0.06]},
      {br:[3.0,0.05],run:{lean:0.4,arm:0.3,elbow:-0.4,knee:1.3,bob:0.09,R:[0.9,0,-0.9,-0.2,0],L:[0.9,0,0.9,-0.2,0]},dodge:"cart",weak:["spinslash","hback","roundkick"],tilt:["airspin","sweepkick"],smash:["spinslash","flipkick"],air:["airspin","flipkick","airdown"],dash:"flykick",cast:"toss"}),
    kuro:copy("nox",{hr:[0.08,-0.4,0],t:[0.18,0.1,0],h:[-0.05,0.3],R:[-0.55,0,-0.5,-0.9,0.3],L:[-0.9,0,0.05,-1.0,0],r:[0.3,0.3,-0.12],l:[-0.35,0.45,0.1]},
      {br:[1.1,0.025],run:{lean:0.6,knee:0.6,stride:0.8,bob:0.02,R:[0.6,0,-0.7,-0.5,0.8],L:[0.3,0,0.5,-0.6,0]},dodge:"float",weak:["hslash","kesa","rise"],tilt:["spinslash","cleave"],smash:["cleave","over2"],air:["airspin","airup","airdown"],dash:"iai",cast:"raise"}),
    dori:copy("rin",{R:[-0.7,0,-0.35,-1.3,0],L:[-1.0,0,0.35,-1.5,0]},
      {br:[4.6,0.045],run:{lean:0.35,arm:0.9,elbow:-1.5,knee:1.3,bob:0.1},weak:["jabL","cross","thrust"],tilt:["thrust","uppercut"],smash:["thrust","uppercut"],air:["airthrust","airup","airdown"],dash:"thrust",cast:"palm"}),
    bao:copy("rin",{hr:[0,0.5,0],t:[0.12,-0.2,0],h:[0,-0.25],R:[-1.4,0,-0.2,-0.9,0],L:[-0.6,0,0.6,-1.6,0],r:[0.5,0.75,-0.22],l:[-0.5,0.7,0.2]},
      {br:[2.2,0.05],run:{lean:0.3,arm:0.8,elbow:-1.3,knee:1.0,bob:0.12,roll:0.14},dodge:"roll",weak:["jabL","cross","hook"],tilt:["roundkick","uppercut"],smash:["cross","axekick"],air:["flykick","flipkick","bellyflop"],dash:"tackle",cast:"palm"}),
    homura:copy("kai",{R:[-1.0,0,-0.3,-1.3,0.6],L:[-0.3,0,0.55,-0.9,0]},
      {br:[2.4,0.03],run:{lean:0.2,arm:0.7,elbow:-1.0,knee:0.95,bob:0.09,roll:0.1},weak:["hslash","cross","rise"],tilt:["cleave","thrust"],smash:["over2","recoil"],air:["airspin","airup","airdown"],dash:"thrust",cast:"recoil"})
  });
  Object.assign(DIR_MOVES,{tetsu:DIR_MOVES.gou,fubuki:DIR_MOVES.raiga,jin:DIR_MOVES.rin,momo:DIR_MOVES.kai,bran:DIR_MOVES.gou,
    suzu:DIR_MOVES.leo,kuro:DIR_MOVES.nox,dori:DIR_MOVES.rin,bao:DIR_MOVES.alma,homura:DIR_MOVES.kai});

  Object.assign(SIDE,{
    tetsu:{t:"d",n:"ぶちかまし",m:"tackle",v:14,k:.4,dmg:11.8,kb:7.8,cd:1.5,rg:2.4},
    fubuki:{t:"s",n:"氷片扇",m:"hslash",o:"ice",c:3,sp:.2,v:21,dmg:3.8,kb:3.6,life:.8},
    jin:{t:"d",n:"滑り込み",m:"sweepkick",v:18,k:.32,dmg:8,kb:5.6},
    momo:{t:"s",n:"目玉焼き投げ",m:"toss",o:"egg",v:16,dmg:7.4,kb:5.4,life:1.3,g:10,vy:3},
    bran:{t:"d",n:"盾突撃",m:"tackle",v:15,k:.36,dmg:10.4,kb:7.4,cd:1.4,rg:2.4},
    suzu:{t:"d",n:"舞い蹴り",m:"flykick",v:18,k:.3,up:3.2,dmg:8.2,kb:6},
    kuro:{t:"d",n:"刈り抜け",m:"backslash",v:20,k:.24,dmg:9.8,kb:6.8,rg:2.9},
    dori:{t:"s",n:"ロケットドリル",m:"recoil",o:"bolt",v:24,dmg:8.2,kb:6.4,life:.9,cd:1.2},
    bao:{t:"d",n:"熊猫転がり",m:"bellyflop",v:14,k:.46,dmg:10.2,kb:7,cd:1.45},
    homura:{t:"s",n:"ねずみ花火",m:"toss",o:"fire",v:13,dmg:8.8,kb:6,life:1.6,g:16,vy:2,x:2.4,cd:1.4}
  });

  /* back, streak, backdrop, prop, motion, prop colour, count, move, camera, line */
  Object.assign(CINE,{
    tetsu:[0x3a1c10,0xf1e4c4,4,"rock","rise",0x8a6a48,14,"stomp",1,"どすこい！　土俵はここだ！"],
    fubuki:[0x10325c,0xd8f2ff,2,"shard","fall",0xbfe6ff,24,"raise",3,"音もなく、凍りなさい。"],
    jin:[0x3a1a10,0xffc46b,1,"spark","stream",0xffd27a,18,"bowshot",0,"十二発。数えなくていい。"],
    momo:[0x8c2a4a,0xfff1c4,0,"orb","orbit",0xffd27a,14,"toss",4,"おかわりは、あるからね！"],
    bran:[0x14305e,0xffe08a,3,"card","rise",0xcfe0ff,14,"raise",2,"この盾の後ろには、誰も通さん。"],
    suzu:[0x0c4a44,0xffd36a,0,"petal","orbit",0xff8ac0,24,"airspin",4,"最後まで、見惚れていて。"],
    kuro:[0x120820,0xc875ff,5,"spark","rise",0x8a4cff,20,"cleave",1,"……刈り取る。"],
    dori:[0x5c2a08,0xffd23f,0,"gear","converge",0xd8b05a,16,"thrust",5,"掘って掘って、ぶち抜くよ！"],
    bao:[0x103a20,0xf4f1ea,1,"leaf","stream",0x8fd06a,22,"cross",4,"お腹が減る前に、終わらせる。"],
    homura:[0x0a1030,0xff8a3a,3,"spark","burst",0xffd34d,30,"recoil",0,"たーまやーー！"]
  });

  var timers=[];
  function later(f,sec,fn){timers.push({f:f,t:sec,fn:fn,st:game.stage});}
  window.v6Tick=function(dt){
    for(var i=timers.length-1;i>=0;i--){var q=timers[i];
      if(q.st!==game.stage||q.f.dead||game.over){timers.splice(i,1);continue;}
      q.t-=dt;if(q.t<=0){timers.splice(i,1);q.fn();}}
  };
  function v3(x,y,z){return new THREE.Vector3(x,y,z);}
  function cast(f,rec,move){f.attack={kind:"cast",t:0,move:move,data:{start:0,active:0.01,rec:rec,range:0,arc:0},hitTimes:{}};}
  /* everyone but f within a circle */
  function around(f,x,y,z,r,h,dmg,kb,up,o){
    o=o||{};var n=0;
    game.fighters.forEach(function(e){
      if(e===f||e.dead)return;
      if(Math.hypot(e.pos.x-x,e.pos.z-z)>r||Math.abs(e.pos.y-y)>h)return;
      var d=v3(e.pos.x-x,0,e.pos.z-z);if(d.lengthSq()<0.01)d.set(Math.sin(f.face),0,Math.cos(f.face));d.normalize();
      if(o.pull)d.multiplyScalar(-1);
      if(applyHit(f,e,dmg,kb,o.kbs==null?0.09:o.kbs,up,{dir:d,color:o.color,big:o.big,unblockable:o.unblockable,reach:true,moveKey:f.ch.id+":"+(o.key||"sp")})){
        n++;if(o.freeze&&!e.dead){e.hitstun=Math.max(e.hitstun,o.freeze);e.vel.multiplyScalar(0.25);burst(e.pos.clone().add(v3(0,1,0)),0xbfe6ff,18,2,0.8,0.4,0);}
      }
    });
    return n;
  }
  function shot(f,o){
    var fx=Math.sin(o.a),fz=Math.cos(o.a),ap=o.pitch||0,c=Math.cos(ap);
    spawnProjectile(f,{mesh:o.mesh,homing:o.homing,pos:v3(f.pos.x+fx*1.1,f.pos.y+(o.y||1.35),f.pos.z+fz*1.1),
      vel:v3(fx*c*o.v,Math.sin(ap)*o.v+(o.vy||0),fz*c*o.v),grav:o.grav||0,life:o.life||1.4,dmg:o.dmg,kb:o.kb,kbs:o.kbs||0.08,
      color:o.color,radius:o.r||0.95,explodeR:o.x||0,spin:o.spin||0,moveKey:f.ch.id+":"+(o.key||"sp")});
    return projectiles[projectiles.length-1];
  }
  function chakramMesh(col){var g=new THREE.Group(),m=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.06,6,22),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.8,metalness:0.6,roughness:0.3}));
    m.rotation.x=Math.PI/2;g.add(m);return g;}
  function boomerang(f,a,v,dmg,kb){ /* flies out, stops and comes home, can hit on both legs */
    var p=shot(f,{a:a,v:v,mesh:chakramMesh(0xf2c14a),color:0xffd36a,life:1.25,dmg:dmg,kb:kb,r:1.05,spin:0});
    p.ax=-Math.sin(a)*v*1.9;p.az=-Math.cos(a)*v*1.9;
  }
  function pillar(f,x,y,z,col,dmg,freeze){
    var g=groundHeightAt(game.stage,x,z,y+1.5);if(!g.plat)return;
    var m=cone(0.55,2.1,col,7,"ice");m.position.set(x,g.y+1.0,z);m.material.emissive=new THREE.Color(col);m.material.emissiveIntensity=0.35;scene.add(m);
    burst(v3(x,g.y+0.3,z),col,14,4,0.45,0.34,3);
    around(f,x,g.y,z,1.5,2.4,dmg,4.2,1.1,{color:col,freeze:freeze});
    setTimeout(function(){scene.remove(m);m.geometry.dispose();},520);
  }
  function firework(f,x,y,z,r,dmg,kb){
    var cols=[0xff5a3d,0xffd34d,0x6ad0ff,0xff7ad0,0x8aff8a],p=v3(x,y,z);
    for(var i=0;i<3;i++)burst(p,cols[Math.floor(Math.random()*cols.length)],16,7+i*2,0.7,0.42,0);
    shockRing(p.clone(),cols[Math.floor(Math.random()*cols.length)],r+1);
    around(f,x,y-1,z,r,3.2,dmg,kb,0.7,{color:0xffa03d,key:"fw"});
    noiseHit(0.18,0.18,900);
  }
  /* special button: ground = own technique, air = own way back up */
  window.v6Special=function(f,opp,p){
    var id=f.ch.id,fx=Math.sin(f.face),fz=Math.cos(f.face),ap=f.aimPitch||0;
    if(!f.grounded){
      if(f.recoveryUsed)return;
      f.recoveryUsed=true;f.specialCd=0.35;if(f.isPlayer)btnState.spBuf=0;
      var up=12.5*f.ch.recovery,side=3.6,kind="air",col=f.ch.accent;
      if(id==="tetsu"){up*=1.08;side=4.5;f.diveSlam=false;}
      else if(id==="jin"){side=-6;for(var i=0;i<3;i++)shot(f,{a:f.face+(i-1)*0.25,v:24,pitch:-0.7,mesh:orbMesh(0.14,0xffd27a,0xff8a3a),color:0xffc46b,life:0.6,dmg:3*p,kb:3});SFX.shoot();}
      else if(id==="dori"){up*=1.14;side=2;kind="spin";}
      else if(id==="suzu"){kind="spin";}
      else if(id==="homura"){up*=1.1;firework(f,f.pos.x,f.pos.y-0.2,f.pos.z,2.6,6*p,5);}
      else if(id==="kuro"){side=7;}
      else if(id==="bao"){up*=1.05;side=4;}
      else if(id==="momo"){up*=1.02;f.hoverT=0.5;}
      f.vel.y=up;f.vel.x=fx*side;f.vel.z=fz*side;f.wingFlapT=0.35;
      startAttack(f,kind);if(f.attack){f.attack.data.dmg=(kind==="spin"?3.6:8)*p;}
      shockRing(f.pos.clone(),col,2.6);burst(f.pos.clone().add(v3(0,0.5,0)),col,16,4,0.4,0.34,2);
      return;
    }
    if(id==="tetsu"){f.specialCd=1.3;f.attack={kind:"slam",t:0,move:"stomp",data:{start:0.01,active:0.1,rec:0.5,range:0,arc:0},hitTimes:{slam:1}};
      later(f,0.24,function(){shockRing(f.pos.clone(),0xf1e4c4,5);burst(f.pos.clone(),0xd8c8a8,30,6,0.5,0.4,3);around(f,f.pos.x,f.pos.y,f.pos.z,4.4,1.6,11*p,6.6,1.25,{big:true,color:0xf1e4c4});shake=Math.max(shake,0.45);SFX.laser();});}
    else if(id==="fubuki"){f.specialCd=1.35;cast(f,0.45,"raise");var y=f.pos.y,x0=f.pos.x,z0=f.pos.z;
      [1.8,3.4,5.0,6.6].forEach(function(d,k){later(f,0.08+k*0.09,function(){pillar(f,x0+fx*d,y,z0+fz*d,0xbfe6ff,6.4*p,0.55);});});}
    else if(id==="jin"){f.specialCd=1.1;cast(f,0.42,"bowshot");
      [0,0.09,0.18].forEach(function(d){later(f,d,function(){shot(f,{a:f.face,v:34,pitch:f.aimPitch||0,mesh:orbMesh(0.13,0xffe27a,0xff8a3a),color:0xffc46b,life:0.75,dmg:3.7*p,kb:2.8,r:0.85});SFX.shoot();});});}
    else if(id==="momo"){f.specialCd=0.95;f.reflectT=0.55;startAttack(f,"tilt");if(f.attack){f.attack.move="hslash";f.attack.data.dmg=9*p;}SFX.guard(0);}
    else if(id==="bran"){f.specialCd=1.5;f.counterT=0.8;burst(f.pos.clone().add(v3(0,1.2,0)),0x6ab0ff,14,3,0.4,0.34);SFX.guard(0);}
    else if(id==="suzu"){f.specialCd=1.15;cast(f,0.34,"toss");boomerang(f,f.face,17,6.2*p,4.6);SFX.swing();}
    else if(id==="kuro"){f.specialCd=1.45;cast(f,0.5,"hslash");shockRing(f.pos.clone(),0xb04cff,6);
      game.fighters.forEach(function(e){
        if(e===f||e.dead||e.rolling>0||e.invuln>0)return;
        var dx=e.pos.x-f.pos.x,dz=e.pos.z-f.pos.z,d=Math.hypot(dx,dz);
        if(d>9||d<0.5||Math.abs(e.pos.y-f.pos.y)>3||Math.abs(angDiff(Math.atan2(dx,dz),f.face))>0.75)return;
        applyHit(f,e,6.5*p,Math.min(11,d*1.7),0,0.35,{dir:v3(-dx/d,0,-dz/d),color:0xb04cff,reach:true,moveKey:"kuro:sp"});
      });}
    else if(id==="dori"){f.specialCd=1.2;f.dashT=0.46;f.dashX=fx*14;f.dashZ=fz*14;
      f.attack={kind:"rush",t:0,move:"thrust",hitTimes:{},data:{dmg:3.4*p,kb:3.4,kbs:0.05,up:0.3,start:0.04,active:0.46,rec:0.28,range:2.0,arc:1.4,multi:0.12}};SFX.swing();}
    else if(id==="bao"){f.specialCd=1.35;cast(f,0.45,"palm");shot(f,{a:f.face,v:9,pitch:ap,mesh:orbMesh(0.66,0x8fffc0,0x2f8a55),color:0x8fffc0,life:1.6,dmg:11*p,kb:6.8,r:1.5});SFX.shoot();}
    else if(id==="homura"){f.specialCd=1.45;cast(f,0.45,"recoil");
      var px=f.pos.x,pz=f.pos.z,py=f.pos.y,reach=opp?clamp(Math.hypot(opp.pos.x-px,opp.pos.z-pz),3,11):7,ty=opp?clamp(opp.pos.y-py,0,6)+1.2:2.4;
      var rocket=shot(f,{a:f.face,v:reach/0.6,vy:(ty-1.35)/0.6,mesh:orbMesh(0.24,0xffd34d,0xff5a3d),color:0xffa03d,life:0.62,dmg:4*p,kb:3});
      later(f,0.6,function(){firework(f,px+fx*reach,py+ty,pz+fz*reach,3.2,11.5*p,7);});SFX.shoot();}
  };
  window.v6Ult=function(f,opp,p){
    var id=f.ch.id,fx=Math.sin(f.face),fz=Math.cos(f.face),col=f.ch.accent;
    var tx=opp?opp.pos.x:f.pos.x+fx*6,ty=opp?opp.pos.y:f.pos.y,tz=opp?opp.pos.z:f.pos.z+fz*6;
    cast(f,0.6,"raise");
    function hit(r,dmg,kb,o){o=o||{};o.big=true;o.unblockable=true;o.color=o.color||col;o.key=o.key||"ult";return around(f,f.pos.x,f.pos.y,f.pos.z,r,4.2,dmg*p,kb,o.up||0.62,o);}
    if(id==="tetsu"){[0,0.28,0.56].forEach(function(d,k){later(f,d,function(){var R=4.5+k*2.4;shockRing(f.pos.clone(),0xf1e4c4,R+0.5);burst(f.pos.clone(),0xd8c8a8,40,9,0.6,0.5,4);
        hit(R,k===2?14:5,k===2?11:2.5,{key:"ult"+k,up:k===2?0.7:0.9});shake=Math.max(shake,0.55);});});}
    else if(id==="fubuki"){shockRing(f.pos.clone(),0xbfe6ff,10);hit(9,9,0.6,{freeze:1.15,kbs:0,key:"ultA"});
      for(var i=0;i<10;i++){var a=i/10*Math.PI*2;pillar(f,f.pos.x+Math.cos(a)*4.5,f.pos.y,f.pos.z+Math.sin(a)*4.5,0xbfe6ff,0,0);}
      later(f,0.85,function(){shockRing(f.pos.clone(),0xffffff,10);hit(9.5,14,11,{key:"ultB"});});}
    else if(id==="jin"){for(var k=0;k<12;k++)(function(k){later(f,k*0.07,function(){var e=nearestOpponent(f),a=e?Math.atan2(e.pos.x-f.pos.x,e.pos.z-f.pos.z):f.face;f.face=a;
        var pt=e?Math.atan2(e.pos.y-f.pos.y-0.1,Math.max(1,Math.hypot(e.pos.x-f.pos.x,e.pos.z-f.pos.z))):0;
        shot(f,{a:a+(k%3-1)*0.06,v:36,pitch:pt,mesh:orbMesh(0.17,0xffe27a,0xff5a1a),color:0xffc46b,life:0.9,dmg:(k===11?9:2.6)*p,kb:k===11?9:1.6,r:1.0,key:"u"+k});SFX.shoot();});})(k);}
    else if(id==="momo"){for(var m=0;m<9;m++)(function(m){later(f,m*0.09,function(){var x=tx+(m?Math.cos(m*2.4)*3.2:0),z=tz+(m?Math.sin(m*2.4)*3.2:0);
        spawnProjectile(f,{mesh:sideMesh("egg",0xffd36a,f.ch),pos:v3(x,ty+11,z),vel:v3(0,-13,0),grav:16,life:2.2,dmg:9*p,kb:7,kbs:0.1,color:0xffd36a,explodeR:3.2,radius:0.9,spin:5,moveKey:"momo:u"+m});});})(m);
      if(f.percent>0){f.percent=Math.max(0,f.percent-20);SFX.heal();}}
    else if(id==="bran"){f.invuln=Math.max(f.invuln,1.2);[0,0.26,0.52].forEach(function(d,k){later(f,d,function(){
        var w=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(5.2,2.8,0.3),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0.55,depthWrite:false}));w.add(b);
        shot(f,{a:f.face,v:17,y:1.4,mesh:w,color:0xffe08a,life:0.9,dmg:(k===2?15:7)*p,kb:k===2?11:4,r:2.9,key:"u"+k});hit(3.6,5,5,{key:"uc"+k});});});}
    else if(id==="suzu"){for(var n=0;n<8;n++)boomerang(f,f.face+n/8*Math.PI*2,15,6*p,6);
      later(f,0.3,function(){shockRing(f.pos.clone(),0xff8ac0,7);hit(5.5,13,9.5,{key:"uc"});});SFX.swing();}
    else if(id==="kuro"){shockRing(f.pos.clone(),0xb04cff,11);f.attack={kind:"spin",t:0,move:"airspin",data:{start:0.02,active:0.5,rec:0.3,range:0,arc:0},hitTimes:{}};
      hit(10,7,7,{pull:true,kbs:0,up:0.3,key:"uA"});
      later(f,0.42,function(){burst(f.pos.clone().add(v3(0,1,0)),0x8a4cff,50,12,0.7,0.55,3);shockRing(f.pos.clone(),0xff3060,8);var n=hit(6.8,18,11.5,{key:"uB"});if(n&&f.percent>0){f.percent=Math.max(0,f.percent-12*n);SFX.heal();}});}
    else if(id==="dori"){f.invuln=Math.max(f.invuln,1.1);f.vel.y=9;f.grounded=false;
      later(f,0.5,function(){f.vel.y=-22;});
      later(f,0.72,function(){shockRing(f.pos.clone(),0xffd23f,9);shake=Math.max(shake,0.7);hit(5,14,10,{key:"uA"});
        for(var i=0;i<8;i++)(function(i){later(f,i*0.04,function(){var a=i/8*Math.PI*2;pillar(f,f.pos.x+Math.cos(a)*5.5,f.pos.y,f.pos.z+Math.sin(a)*5.5,0xc98a3a,10*p,0);});})(i);});}
    else if(id==="bao"){for(var h=0;h<9;h++)(function(h){later(f,h*0.08,function(){var e=nearestOpponent(f);if(e)f.face=Math.atan2(e.pos.x-f.pos.x,e.pos.z-f.pos.z);
        var cx=f.pos.x+Math.sin(f.face)*2.2,cz=f.pos.z+Math.cos(f.face)*2.2;burst(v3(cx,f.pos.y+1.3,cz),h%2?0x8fffc0:0xf4f1ea,12,6,0.35,0.34,0);
        around(f,cx,f.pos.y,cz,3.4,3,(h===8?11:2.4)*p,h===8?11.5:1.2,h===8?0.75:0.25,{key:"u"+h,big:h===8,unblockable:true,kbs:h===8?0.13:0.01,color:0x8fffc0});});})(h);
      f.attack={kind:"flurry",t:0,data:{dmg:0,kb:0,kbs:0,up:0,start:0.05,active:0.7,rec:0.3,range:0,arc:0},hitTimes:{}};}
    else if(id==="homura"){for(var q=0;q<10;q++)(function(q){later(f,0.05+q*0.11,function(){var x=tx+(q?Math.cos(q*2.4)*(1.5+q*0.35):0),z=tz+(q?Math.sin(q*2.4)*(1.5+q*0.35):0);
        firework(f,x,ty+1.4+(q%3)*0.6,z,3.3,(q===9?13:7)*p,q===9?10:5);});})(q);}
  };
  window.V6={around:around,shot:shot,pillar:pillar,firework:firework,later:later,cast:cast,boomerang:boomerang,v3:v3};
})();
