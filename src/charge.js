/* ================= 長押し溜め・持続ギガレーザー・2つ目の攻撃ボタン ================= */
/* 必殺と超必殺は押している間は溜め、離すと出る。溜めた分だけ威力・吹っ飛び・弾の大きさが上がる。
   倍率は「撃った本人の命中」にまとめて掛けるので、全キャラの技に同じように効く。 */
var CHG_FULL=1.2;
function chargeLevel(t){return clamp((t-0.22)/(CHG_FULL-0.22),0,1);}
function chargeSet(f,c,sec){f.chgC=c;f.chgT=c>0?sec:0;}
function chargeOn(f){return f&&f.chgT>0&&f.chgC>0?f.chgC:0;}

var chgApplyHit0=applyHit;
applyHit=function(att,def,dmg,kbBase,kbScale,angleUp,opts){
  var c=att!==def?chargeOn(att):0;
  if(c){dmg*=1+0.8*c;kbBase*=1+0.3*c;kbScale*=1+0.3*c;}
  return chgApplyHit0.call(this,att,def,dmg,kbBase,kbScale,angleUp,opts);
};
var chgSpawn0=spawnProjectile;
spawnProjectile=function(owner,opts){
  var c=chargeOn(owner);
  chgSpawn0.apply(this,arguments);
  if(!c)return;
  var p=projectiles[projectiles.length-1];
  p.radius*=1+0.5*c;p.mesh.scale.multiplyScalar(1+0.7*c);
};

/* --- 溜めの開始と解放 --- */
function chargeFree(f){
  return !f.dead&&f.hitstun<=0&&f.guardBroken<=0&&f.landLag<=0&&f.guardStun<=0&&f.counterT<=0&&f.rolling<=0;
}
/* 本体の必殺の出し分けと同じ判定。上昇技（復帰）と掴みは溜めない */
function chargeSpecialDir(f,inp,st){
  if(inp.spDir)return inp.spDir;
  var l=Math.hypot(inp.mx,inp.mz);
  if(f.grounded)return inp.guard?"g":(l>0.6?"s":"n");
  var over=groundHeightAt(st,f.pos.x,f.pos.z,f.pos.y+0.4).plat;
  return (over&&l>0.6&&!f.sideUsed&&f.jumpAge>0.12)?"s":"u";
}
function chargeAim(f,reach){
  if(f.isPlayer&&game.viewMode==="fps")return;
  var o=nearestOpponent(f);
  if(o&&Math.hypot(o.pos.x-f.pos.x,o.pos.z-f.pos.z)<reach&&
     Math.abs(angDiff(Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z),f.face))<1.3)aimFace(f,o);
}
function chargeSparks(f,c,col){
  if(Math.random()<0.25+c*0.6)burst(new THREE.Vector3(f.pos.x+Math.sin(f.face)*0.8+rand(-0.4,0.4),f.pos.y+1.3+rand(-0.4,0.5),f.pos.z+Math.cos(f.face)*0.8+rand(-0.4,0.4)),
    c>=1?0xffffff:col,1,0.8+c,0.25,0.22+c*0.2,0.4);
  if(c>=1&&!f.chgFull){f.chgFull=true;shockRing(f.pos.clone(),col,3);if(f.isPlayer)tone(700,1400,0.14,"triangle",0.08);}
}
function chargeStep(f,inp,dt,st){
  var q=f.spCharge||f.ultCharge,ult=q===f.ultCharge;
  q.t+=dt;
  /* 被弾・回避・ジャンプ・ガードで中断。超必殺のゲージは撃つまで減らない */
  if(!chargeFree(f)||f.attack||inp.jump||inp.guardPressed){f.spCharge=f.ultCharge=null;return;}
  inp.atkDown=false;inp.special=false;inp.ult=false;
  inp.mx*=0.3;inp.mz*=0.3;
  var c=chargeLevel(q.t);chargeSparks(f,c,f.ch.accent||0xffd34d);
  if(ult?inp.ultHeld&&q.t<6:inp.spHeld&&q.t<6)return;
  f.spCharge=f.ultCharge=null;
  chargeAim(f,ult?24:14);
  if(ult){chargeSet(f,c,6);doUltSpecial(f);}
  else{
    chargeSet(f,c,2.2);
    if(!castSpecial(f,q.dir,st))chargeSet(f,0,0);
  }
}
var chgUpdate0=updateFighter;
updateFighter=function(f,inp,dt,st){
  if(f.dead){f.spCharge=f.ultCharge=null;gigaStop(f);return chgUpdate0.apply(this,arguments);}
  if(f.chgT>0)f.chgT-=dt;
  if(f.giga)gigaStep(f,inp,dt);
  else if(f.spCharge||f.ultCharge)chargeStep(f,inp,dt,st);
  else if(f.isPlayer&&chargeFree(f)&&!f.attack&&f.chargeT<0){
    if(inp.ult&&inp.ultHeld&&f.ultGauge>=100&&!(f.ultLockT>0)){
      f.ultCharge={t:0};f.chgFull=false;btnState.ultBuf=0;inputBuf.ult=0;inp.ult=false;inp.special=false;
    }else if(inp.special&&inp.spHeld&&f.specialCd<=0&&!(f.spWindT>0)){
      var d=chargeSpecialDir(f,inp,st);
      if(d!=="g"&&d!=="u"){
        var l=Math.hypot(inp.mx,inp.mz);
        if(d==="s"&&l>0.3&&!(game.viewMode==="fps"))f.face=Math.atan2(inp.mx,inp.mz);
        f.spCharge={t:0,dir:d};f.chgFull=false;btnState.spBuf=0;inputBuf.sp=0;inp.special=false;
      }else chargeSet(f,0,0);
    }else if(inp.special||inp.atkDown)chargeSet(f,0,0);
  }
  var r=chgUpdate0.call(this,f,inp,dt,st);
  if(f.isPlayer){chargeHud(f);altCooldown();}
  return r;
};

/* --- 画面の溜め表示（照準の下の細い帯と、押しているボタンの輪） --- */
var chgBar=null,chgShown="";
function chargeHud(f){
  if(!chgBar){chgBar=document.createElement("div");chgBar.id="chgBar";chgBar.innerHTML="<i></i>";($("hud")||document.body).appendChild(chgBar);}
  var c=-1,btn="";
  if(f.ultCharge){c=chargeLevel(f.ultCharge.t);btn="btnUlt";}
  else if(f.spCharge){c=chargeLevel(f.spCharge.t);btn=altSpHeld()?"btnAtkL":"btnSp";}
  else if(f.chargeT>0.3){c=clamp((f.chargeT-0.3)/0.6,0,1);btn=btnState.alt?"btnAtkL":"btnAtk";}
  var key=c<0?"":btn+Math.round(c*40);
  if(key===chgShown)return;
  chgShown=key;
  chgBar.classList.toggle("on",c>=0);chgBar.classList.toggle("full",c>=1);
  if(c>=0)chgBar.firstChild.style.width=Math.round(c*100)+"%";
  ["btnUlt","btnSp","btnAtk","btnAtkL"].forEach(function(id){
    var el=$(id);if(!el)return;
    el.classList.toggle("charging",c>=0&&id===btn);
    if(c>=0&&id===btn)el.style.setProperty("--chg",c.toFixed(3));
  });
}

/* --- ギガレーザー: 出し続ける光線。細かく何度も当たり、最後に吹き飛ばす --- */
var gigaList=[];
function gigaStop(f){
  var g=f.giga;if(!g)return;
  f.giga=null;scene.remove(g.mesh);
  g.mesh.children.forEach(function(m){m.geometry.dispose();m.material.dispose();});
  var i=gigaList.indexOf(f);if(i>=0)gigaList.splice(i,1);
}
function gigaClear(){gigaList.slice().forEach(gigaStop);}
function gigaStart(f){
  gigaStop(f);
  var c=chargeOn(f),dur=1.5+1.1*c,mesh=new THREE.Group();
  [[0.62,0xff9a1f,0.45],[0.38,0xffd34d,0.8],[0.17,0xffffff,1]].forEach(function(q){
    var m=new THREE.Mesh(new THREE.CylinderGeometry(q[0],q[0],1,14,1,true),
      new THREE.MeshBasicMaterial({color:q[1],transparent:true,opacity:q[2],blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    mesh.add(m);
  });
  mesh.visible=false;scene.add(mesh);
  f.giga={t:0,dur:dur,c:c,tick:0,n:0,mesh:mesh};gigaList.push(f);
  f.chgT=Math.max(f.chgT||0,c>0?dur+1:0);
  f.gaugeLowT=Math.max(f.gaugeLowT||0,dur+1);f.ultLockT=Math.max(f.ultLockT||0,dur+0.3);
  f.attack={kind:"beam",t:0,move:"recoil",hitTimes:{},data:{start:0.12,active:dur,rec:0.3,range:0,arc:0}};
}
function gigaEnd(f,from,dir){
  var len=1.4;
  for(;len<28;len+=0.5){
    var px=from.x+dir.x*len,py=from.y+dir.y*len,pz=from.z+dir.z*len,hit=false;
    for(var i=0;i<game.stage.walls.length;i++){var w=game.stage.walls[i];
      if(Math.abs(px-w.x)<w.w/2&&Math.abs(pz-w.z)<w.d/2&&py<w.baseY+w.h&&py>w.baseY-0.5){hit=true;break;}}
    if(hit||strikeBlock(from.x,from.y,from.z,px,py,pz,true))break;
  }
  return len;
}
function gigaStep(f,inp,dt){
  var g=f.giga;
  if(f.hitstun>0||f.guardBroken>0||!f.attack||f.attack.kind!=="beam"){gigaStop(f);if(f.attack&&f.attack.kind==="beam")f.attack=null;return;}
  g.t+=dt;
  /* 撃ちながら向きをゆっくり変えられる。一人称は視点がそのまま向き */
  if(!(f.isPlayer&&game.viewMode==="fps")&&!f.remote){
    var want=null;
    if(f.isPlayer){if(Math.hypot(inp.mx,inp.mz)>0.3)want=Math.atan2(inp.mx,inp.mz);}
    else{var o=nearestOpponent(f);if(o)want=Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z);}
    if(want!=null){var d=angDiff(want,f.face),m=(f.isPlayer?1.9:0.9)*dt;f.face+=clamp(d,-m,m);}
  }
  inp.mx=0;inp.mz=0;inp.jump=false;inp.atkDown=false;inp.atkUp=false;inp.special=false;inp.ult=false;inp.guard=false;inp.guardPressed=false;inp.dir=null;
  f.vel.x*=0.8;f.vel.z*=0.8;if(!f.grounded)f.vel.y=Math.max(f.vel.y,0.3);
  if(g.t<0.12)return;
  var ap=f.aimPitch||0,dir=new THREE.Vector3(Math.sin(f.face)*Math.cos(ap),Math.sin(ap),Math.cos(f.face)*Math.cos(ap));
  var from=new THREE.Vector3(f.pos.x+dir.x*1.0,f.pos.y+1.4*f.ch.scale,f.pos.z+dir.z*1.0),len=gigaEnd(f,from,dir);
  var mesh=g.mesh;mesh.visible=true;
  mesh.position.copy(from).addScaledVector(dir,len/2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
  var wide=(1+0.7*g.c)*(0.9+0.14*Math.sin(g.t*55));
  mesh.scale.set(wide,len,wide);
  var last=g.t>=g.dur;
  g.tick-=dt;
  if(g.tick<=0||last){
    g.tick=0.1;g.n++;
    var tip=from.clone().addScaledVector(dir,len);
    burst(tip,0xffd34d,6,5,0.25,0.3,0);burst(from,0xffffff,2,2,0.18,0.25,0);
    shake=Math.max(shake,last?0.6:0.12);
    if(g.n%2)SFX.laser();
    var p=effPower(f),R=0.75*(1+0.7*g.c);
    game.fighters.forEach(function(o){
      if(o===f||o.dead)return;
      var rel=new THREE.Vector3(o.pos.x,o.pos.y+1.05*o.ch.scale,o.pos.z).sub(from),s=rel.dot(dir);
      if(s<-0.3||s>len+0.5||rel.addScaledVector(dir,-s).length()>R+0.55*o.ch.scale)return;
      var stop=hitstop,hd=new THREE.Vector3(dir.x,0,dir.z).normalize();
      if(applyHit(f,o,(last?7:1.05)*p,last?10.5:0.7,last?0.14:0,last?0.55:0.05,
          {dir:hd,color:0xffcf3f,unblockable:true,noCounter:true,reach:true,big:last,moveKey:f.ch.id+":giga"+g.n}) && !last){
        hitstop=Math.max(stop,0.012); /* 連続ヒットは止めを短くして、流れ続けて見せる */
        o.hitstun=Math.max(o.hitstun,0.17);o.vel.multiplyScalar(0.25);
      }
    });
  }
  if(last){gigaStop(f);if(f.attack)f.attack.t=f.attack.data.start+f.attack.data.active;}
}
var chgToMenu0=toMenu;
toMenu=function(){gigaClear();return chgToMenu0.apply(this,arguments);};
var chgStart0=startBattle;
startBattle=function(){gigaClear();return chgStart0.apply(this,arguments);};
var chgReset0=resetFighter;
resetFighter=function(f){gigaStop(f);f.spCharge=f.ultCharge=null;f.chgT=0;f.chgC=0;f.chargeStyle=null;return chgReset0.apply(this,arguments);};
var chgResetInput0=resetTouchInput;
resetTouchInput=function(){ /* 一時停止などで指が離れた扱いになっても、溜め技は暴発させない */
  var f=game.player;if(f){f.spCharge=f.ultCharge=null;if(f.chargeT>=0)f.chargeT=-1;}
  return chgResetInput0.apply(this,arguments);
};

/* --- 2つ目の攻撃ボタン: 通常 / 刺突 / 打撃 --- */
var ALT_STYLES={normal:"通常",thrust:"刺突",blunt:"打撃",special:"必殺"};
var ALT_ICONS={
  special:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>',
  normal:'<svg viewBox="0 0 24 24"><path d="M5 19L15.5 8.5M14 4l6 6-3.2 1.2L12.8 7.2 14 4zM4 16l4 4M3 21l2.5-2.5"/></svg>',
  thrust:'<svg viewBox="0 0 24 24"><path d="M3 21L17 7M13 4.5L21 3l-1.5 8L13 4.5zM3 13l4-4M11 21l4-4"/></svg>',
  blunt:'<svg viewBox="0 0 24 24"><path d="M7 11V7.5a1.7 1.7 0 013.4 0V11m0-4.3a1.7 1.7 0 013.4 0V11m0-3.8a1.7 1.7 0 013.4 0V14c0 3.6-2.4 6-5.600 6H11c-2 0-3.3-.8-4.400-2.500L4.800 14.6c-.7-1.200.9-2.500 2-1.400L8.500 15M2.500 6l2 1.500M5 2.500L6 5"/></svg>'
};
var altStyle="thrust";
try{var altSaved=localStorage.getItem("arena.alt");if(ALT_STYLES[altSaved])altStyle=altSaved;}catch(e){}
function altSet(v){
  if(!ALT_STYLES[v])return;
  altStyle=v;try{localStorage.setItem("arena.alt",v);}catch(e){}
  var b=$("btnAtkL");b.innerHTML=ALT_ICONS[v];
  b.setAttribute("aria-label",v==="special"?"2つ目のボタン（必殺技、長押しで溜め）":"2つ目の攻撃（"+ALT_STYLES[v]+"、長押しで溜め、上下にはじくと上下の技）");
  document.querySelectorAll(".altSeg button").forEach(function(x){x.classList.toggle("sel",x.getAttribute("data-v")===v);});
}
(function(){
  function seg(){
    var d=document.createElement("div");d.className="seg altSeg";
    Object.keys(ALT_STYLES).forEach(function(k){
      var b=document.createElement("button");b.type="button";b.setAttribute("data-v",k);b.textContent=ALT_STYLES[k];
      b.addEventListener("click",function(e){e.stopPropagation();altSet(k);});d.appendChild(b);
    });
    return d;
  }
  function row(){var r=document.createElement("div");r.className="optRow altRow";var l=document.createElement("span");l.className="lab";l.textContent="2つ目のボタン";r.appendChild(l);r.appendChild(seg());return r;}
  var foe=$("foeSeg");if(foe)foe.closest(".optRow").insertAdjacentElement("afterend",row());
  var au=$("pauseAudio");if(au)au.insertAdjacentElement("afterend",row());
  var css=document.createElement("style");
  css.textContent="#pauseSheet .altRow{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 12px}"+
    "#chgBar{position:absolute;left:50%;top:calc(50% + 30px);width:120px;height:4px;margin-left:-60px;background:rgba(0,0,0,.45);border-radius:2px;overflow:hidden;opacity:0;pointer-events:none}"+
    "#chgBar.on{opacity:1}#chgBar i{display:block;height:100%;width:0;background:#ffd34d}#chgBar.full i{background:#fff}"+
    ".abtn.charging::after{content:'';position:absolute;inset:-6px;border-radius:50%;pointer-events:none;background:conic-gradient(#ffd34d calc(var(--chg,0)*360deg),rgba(255,255,255,.14) 0);"+
    "-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px))}";
  document.head.appendChild(css);
  altSet(altStyle);
})();
var chgAttackData0=attackData;
attackData=function(f,kind,charge){
  if(kind!=="thrust"&&kind!=="blunt")return chgAttackData0.apply(this,arguments);
  var p=effPower(f),sword=f.swordT>0,dm=sword?1.55:1,c=clamp(charge||0,0,1);
  var range=f.ch.range+(sword?0.95:0)+(f.giantT>0?0.5:0)+(f.beastForm?0.45:0)+(f.dragonForm?0.7:0);
  if(kind==="thrust"){
    /* 刺突: 細く長い。踏み込んで突く。溜めるほど深く踏み込む */
    var fx=Math.sin(f.face),fz=Math.cos(f.face);
    if(f.grounded&&floorToward(f,fx,fz,1.5,1.5+c*3)){f.dashT=0.09+c*0.11;f.dashX=fx*(8+c*9);f.dashZ=fz*(8+c*9);}
    return {dmg:(6.6+c*10)*p*dm,kb:4.4+c*5.4,kbs:0.08+c*0.06,up:0.3,start:0.11,active:0.14,rec:0.22+c*0.14,range:range+1.0+c*0.7,arc:0.5,big:c>0.6,c:c};
  }
  /* 打撃: 短く広い。重くて、ガードを削り、よく飛ばす */
  return {dmg:(8.6+c*11)*p*dm,kb:6.2+c*6.2,kbs:0.1+c*0.07,up:0.55,start:0.17,active:0.16,rec:0.32+c*0.1,range:Math.max(1.6,range-0.1),arc:1.9,big:c>0.4,c:c};
};

/* --- 2つ目のボタンを「必殺」にした時は、右の必殺ボタンと同じ働き(長押しで溜め) --- */
function altSpHeld(){for(var id in activePointers)if(activePointers[id].alt2)return true;return false;}
var altCdShown="";
function altCooldown(){
  var v=altStyle==="special"?$("btnSp").style.getPropertyValue("--cd"):"";
  if(v!==altCdShown){altCdShown=v;$("btnAtkL").style.setProperty("--cd",v||"0");}
}
var altSync0=syncBtnVisuals;
syncBtnVisuals=function(){
  altSync0.apply(this,arguments);
  if(altStyle!=="special")return;
  var left=false,right=false;
  for(var id in activePointers){var q=activePointers[id];if(q.role==="sp"){if(q.alt2)left=true;else right=true;}}
  $("btnAtkL").classList.toggle("on",left);$("btnSp").classList.toggle("on",right);
};
/* 本体の割り当て(攻撃)より先に受けて、必殺として扱う */
$("btnAtkL").addEventListener("pointerdown",function(e){
  if(altStyle!=="special")return;
  e.preventDefault();e.stopImmediatePropagation();audio();
  claimPointer(e,"sp",this);activePointers[e.pointerId].alt2=true;
  btnState.spBuf=16;inputBuf.sp=0.22;syncBtnVisuals();
},true);
/* キーボードの2つ目の攻撃(I)は、必殺を選んでいる間は通常の攻撃（必殺はKキー） */
var altInput0=playerInput;
playerInput=function(){var inp=altInput0.apply(this,arguments);if(inp.alt==="special")inp.alt=null;return inp;};
