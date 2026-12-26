/* ================= アイのスコープ ================= */
/* スコープボタン(PCはZ)で覗く/戻る。覗いている間は一人称の望遠になり、
   攻撃・必殺のどのボタンでも狙撃(必殺「狙撃」と同じ威力・飛び・間隔)を照準の中心へ撃つ。
   三人称で遊んでいた場合は、覗くのをやめると三人称に戻る。 */
var SCOPE_CD=1.7,scope={on:false,back:null};
function scopeCan(){var f=game.player;return !!f&&f.ch.id==="aiko"&&!f.dead&&(game.mode==="battle"||game.mode==="count");}
function scopeOn(){
  if(scope.on||!scopeCan()||game.cine)return;
  var f=game.player;
  scope.on=true;scope.back=game.viewMode;
  if(game.viewMode!=="fps"){
    var yaw=game.camYaw+Math.PI,o=nearestOpponent(f);
    /* 画面の正面近くに相手がいれば、そちらを向いて覗き始める */
    if(o){var to=Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z);if(Math.abs(angDiff(to,yaw))<0.6)yaw=to;}
    game.viewMode="fps";game.lookYaw=yaw;game.lookPitch=0;f.face=yaw;
  }
  f.chargeT=-1;f.spCharge=f.ultCharge=null;
  scopeSync();
}
function scopeOff(){
  if(!scope.on)return;
  scope.on=false;
  if(scope.back&&scope.back!=="fps"){
    game.viewMode=scope.back;game.camYaw=game.lookYaw+Math.PI;game.camPitch=0.36;
    var f=game.player;if(f)camPos.set(f.pos.x+Math.sin(game.camYaw)*10,f.pos.y+4.5,f.pos.z+Math.cos(game.camYaw)*10);
  }
  scope.back=null;
  scopeSync();
}
function scopeToggle(){if(scope.on)scopeOff();else scopeOn();}
/* 目の高さから、照準の向きへまっすぐ撃つ(対戦相手の画面でも同じ呼び出しで弾が出る) */
function scopeShot(f){
  var p=effPower(f),ap=f.aimPitch||0,c=Math.cos(ap);
  var dir=new THREE.Vector3(Math.sin(f.face)*c,Math.sin(ap),Math.cos(f.face)*c);
  var pos=new THREE.Vector3(f.pos.x,f.pos.y+1.62*f.ch.scale,f.pos.z).addScaledVector(dir,0.9);
  spawnProjectile(f,{mesh:orbMesh(0.12,0x80e0ff,0x80e0ff),pos:pos,vel:dir.clone().multiplyScalar(70),life:0.75,
    dmg:14*p,kb:8.6,kbs:0.11,color:0x80e0ff,radius:0.85,moveKey:f.ch.id+":sp"});
  window.V6.cast(f,0.3,"bowshot");
  f.specialCd=SCOPE_CD;
  burst(pos,0x80e0ff,8,3,0.2,0.2,0);
  if(f.isPlayer){game.lookPitch=clamp(game.lookPitch+0.02,-1.15,1.15);shake=Math.max(shake,0.12);}
  SFX.shoot();
  return true;
}
/* 対戦の送受信(pvp.js)の内側に入れる: 撃つと castSpecial(f,"aim") として相手にも伝わる */
var scopeCast0=pvpCast0;
pvpCast0=function(f,dir,st){
  if(dir==="aim")return f.ch.id==="aiko"?scopeShot(f):false;
  return scopeCast0.apply(this,arguments);
};
var scopeUpdate0=updateFighter;
updateFighter=function(f,inp,dt,st){
  if(scope.on&&f===game.player){
    var fire=inp.atkDown||inp.special;
    inp.atkDown=false;inp.atkUp=false;inp.atkHeld=false;inp.special=false;inp.spHeld=false;inp.dir=null;
    f.chargeT=-1;
    inp.mx*=0.45;inp.mz*=0.45;
    if(fire){
      btnState.atkBuf=0;btnState.atkUpBuf=0;btnState.spBuf=0;inputBuf.atk=0;inputBuf.atkUp=0;inputBuf.sp=0;
      if(game.mode==="battle"&&f.specialCd<=0&&!f.attack&&chargeFree(f)){
        f.face=game.lookYaw;f.aimPitch=game.lookPitch;chargeSet(f,0,0);
        castSpecial(f,"aim",st);
      }
    }
  }
  return scopeUpdate0.call(this,f,inp,dt,st);
};
var scopeFov0=setFov;
setFov=function(target,dt){
  if(scope.on&&game.mode!=="over")target=window.innerWidth<window.innerHeight?32:24;
  return scopeFov0.call(this,target,dt);
};
var scopeLook0=applyLook;
applyLook=function(dx,dy){var k=scope.on?0.34:1;return scopeLook0.call(this,dx*k,dy*k);};
var scopeVm0=updateViewmodel;
updateViewmodel=function(dt){
  scopeVm0.apply(this,arguments);
  if(scope.on){if(vmGroup)vmGroup.visible=false;$("crosshair").style.display="none";}
};
var scopeToggleView0=toggleView;
toggleView=function(){if(scope.on){scopeOff();return;}return scopeToggleView0.apply(this,arguments);};
var scopeUlt0=doUltSpecial;
doUltSpecial=function(f){if(f===game.player)scopeOff();return scopeUlt0.apply(this,arguments);};
var scopeStart0=startBattle;
startBattle=function(){scopeOff();var r=scopeStart0.apply(this,arguments);scopeSync();return r;};
var scopeMenu0=toMenu;
toMenu=function(){scopeOff();var r=scopeMenu0.apply(this,arguments);scopeSync();return r;};

var scopeBtn=null,scopeView=null,scopeKey="";
function scopeSync(){
  if(!scopeBtn)return;
  if(scope.on&&!scopeCan()&&game.mode!=="pause")scopeOff();
  var f=game.player,show=!!f&&f.ch.id==="aiko"&&!f.dead&&(game.mode==="battle"||game.mode==="count"||game.mode==="pause");
  var cd=scope.on&&f?clamp(f.specialCd/SCOPE_CD,0,1):0;
  var key=show+"|"+scope.on+"|"+Math.round(cd*30);
  if(key===scopeKey)return;
  scopeKey=key;
  scopeBtn.style.display=show?"flex":"none";
  scopeBtn.classList.toggle("on",scope.on);
  scopeBtn.setAttribute("aria-pressed",String(scope.on));
  scopeView.style.display=scope.on?"block":"none";
  scopeView.lastChild.firstChild.style.width=Math.round((1-cd)*100)+"%";
  scopeView.lastChild.style.opacity=cd>0?"1":"0";
}
(function(){
  var css=document.createElement("style");
  css.textContent=[
    "#btnScope{display:none;right:calc(env(safe-area-inset-right,0px) + 24px);bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)) + 164px);width:46px;height:46px}",
    "@media (max-height:520px){#btnScope{bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)) + 148px);width:44px;height:44px}}",
    "#scopeView{display:none;position:absolute;inset:0;pointer-events:none;overflow:hidden;",
    "background:radial-gradient(circle at 50% 50%,transparent 0,transparent 43vmin,rgba(0,0,0,.9) calc(43vmin + 2px),rgba(0,0,0,.93) 100%)}",
    "#scopeView i{position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85);box-shadow:0 0 1px rgba(255,255,255,.7)}",
    "#scopeView .h{width:86vmin;height:1px;margin:0 0 0 -43vmin;-webkit-mask:linear-gradient(90deg,#000 46%,transparent 46% 54%,#000 54%);mask:linear-gradient(90deg,#000 46%,transparent 46% 54%,#000 54%)}",
    "#scopeView .v{width:1px;height:86vmin;margin:-43vmin 0 0;-webkit-mask:linear-gradient(#000 46%,transparent 46% 54%,#000 54%);mask:linear-gradient(#000 46%,transparent 46% 54%,#000 54%)}",
    "#scopeView .c{width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:#ff3b2f;box-shadow:0 0 4px #ff3b2f}",
    "#scopeView b{position:absolute;left:50%;top:calc(50% + 22px);width:70px;height:3px;margin-left:-35px;background:rgba(0,0,0,.55);border-radius:2px;overflow:hidden}",
    "#scopeView b i{position:static;display:block;height:100%;background:#80e0ff;box-shadow:none}"
  ].join("");
  document.head.appendChild(css);
  scopeView=document.createElement("div");scopeView.id="scopeView";
  scopeView.innerHTML='<i class="h"></i><i class="v"></i><i class="c"></i><b><i></i></b>';
  $("hud").insertBefore(scopeView,$("hud").firstChild);
  scopeBtn=document.createElement("button");scopeBtn.type="button";scopeBtn.className="abtn";scopeBtn.id="btnScope";
  scopeBtn.setAttribute("aria-label","スコープ（覗く／戻る）");
  scopeBtn.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/></svg>';
  scopeBtn.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();audio();scopeToggle();});
  $("touch").appendChild(scopeBtn);
  window.addEventListener("keydown",function(e){if(e.code==="KeyZ"&&!e.repeat&&(game.mode==="battle"||game.mode==="count"))scopeToggle();});
  setInterval(scopeSync,80);
})();
window.__scope={state:function(){return {on:scope.on,view:game.viewMode,fov:camera.fov};},toggle:scopeToggle};
