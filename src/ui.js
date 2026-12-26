/* ================= 顔アイコンと画面の見た目 ================= */
/* 全キャラの顔を、ゲームの3Dモデルから起動後に1体ずつ描く（画像ファイルは増やさない） */
var FACE_URL={},faceRig=null;
function faceShot(i){
  var ch=CHARS[i];
  if(!faceRig){
    var cv=document.createElement("canvas");cv.width=cv.height=128;
    var r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
    r.setSize(128,128,false);
    if("outputColorSpace" in r)r.outputColorSpace=THREE.SRGBColorSpace;
    r.toneMapping=THREE.ACESFilmicToneMapping;
    var sc=new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xdcebff,0x5a4c40,1.5));
    var key=new THREE.DirectionalLight(0xfff2d8,2.4);key.position.set(2,3,4);sc.add(key);
    var back=new THREE.DirectionalLight(0x8fb7ff,1.6);back.position.set(-3,2,-2);sc.add(back);
    faceRig={cv:cv,r:r,sc:sc,cam:new THREE.PerspectiveCamera(24,1,0.05,40)};
  }
  var m=buildModel(ch),g=m.group,q=faceRig;
  if(m.tele)m.tele.visible=false;if(m.bubble)m.bubble.visible=false;
  q.sc.add(g);g.updateMatrixWorld(true);
  var head=g.getObjectByName("Head"),at=new THREE.Vector3(),s=ch.scale||1;
  if(head){head.getWorldPosition(at);at.y+=0.1*s;}
  else{var box=new THREE.Box3().setFromObject(g);at.set(0,box.max.y-0.34*s,0);}
  var dist=(0.5*s)/Math.tan(12*Math.PI/180);
  q.cam.position.set(at.x+dist*0.34,at.y+dist*0.05,at.z+dist*0.94);q.cam.lookAt(at);
  q.r.render(q.sc,q.cam);
  var url=q.cv.toDataURL("image/webp",0.85);
  q.sc.remove(g);
  return url;
}
function faceApply(id){
  var url=FACE_URL[id];if(!url)return;
  document.querySelectorAll('img.face[data-id="'+id+'"]').forEach(function(im){im.src=url;im.classList.add("in");});
}
function faceImg(id){
  return '<img class="face'+(FACE_URL[id]?" in":"")+'" data-id="'+id+'" alt="" src="'+(FACE_URL[id]||"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7")+'">';
}
var faceQueue=null;
function faceTick(){
  if(!faceQueue){faceQueue=CHARS.map(function(c,i){return i;});}
  var next=1200;
  if(game.mode==="menu"){
    for(var n=0;n<faceQueue.length;n++){
      var i=faceQueue[n],id=CHARS[i].id;
      if(glbState[id]==="loading")continue;
      faceQueue.splice(n,1);
      try{FACE_URL[id]=faceShot(i);faceApply(id);}catch(e){if(window.console)console.warn("face "+id+": "+e.message);}
      break;
    }
    next=40;
  }
  if(faceQueue.length)setTimeout(faceTick,next);
  else if(faceRig){faceRig.r.dispose();if(faceRig.r.forceContextLoss)faceRig.r.forceContextLoss();faceRig=null;}
}

/* 三人称: カメラと自分の間に入った木の葉は、その間だけ消す。幹は当たり判定があるので半透明で残す */
var seeTrunks=[],seeList=[],seeV=new THREE.Vector3(),seeD=new THREE.Vector3(),seeC=new THREE.Vector3();
var uiStart0=startBattle;
startBattle=function(){
  var r=uiStart0.apply(this,arguments);
  seeList=[];scene.traverse(function(o){if(o.userData.seeThrough)seeList.push(o);});
  seeTrunks=[];scene.traverse(function(o){if(o.userData.seeTrunk){o.material=o.material.clone();seeTrunks.push(o);}});
  return r;
};
var uiCamera0=updateCamera;
updateCamera=function(dt){
  uiCamera0.apply(this,arguments);
  var f=game.player;if(!f)return;
  var tps=game.viewMode!=="fps"||f.dead;
  seeV.set(f.pos.x,f.pos.y+1.2,f.pos.z).sub(camera.position);
  var len2=seeV.lengthSq()||1;
  seeList.forEach(function(m){
    var hide=false;
    if(tps){
      m.getWorldPosition(seeC);seeD.copy(seeC).sub(camera.position);
      var t=clamp(seeD.dot(seeV)/len2,0,1);
      hide=seeD.addScaledVector(seeV,-t).length()<m.userData.seeThrough+0.6;
    }
    m.visible=!hide;
  });
  seeTrunks.forEach(function(m){
    var fade=false;
    if(tps){
      /* 足元より手前の幹も画面を塞ぐので、高さは見ずに水平の距離で判定する */
      m.getWorldPosition(seeC);
      var px=seeC.x-camera.position.x,pz=seeC.z-camera.position.z,l=seeV.x*seeV.x+seeV.z*seeV.z||1;
      var t=clamp((px*seeV.x+pz*seeV.z)/l,0,1);
      fade=t<0.97&&Math.hypot(px-seeV.x*t,pz-seeV.z*t)<m.userData.seeTrunk+1;
    }
    if(m.material.transparent!==fade){m.material.transparent=fade;m.material.opacity=fade?0.25:1;m.material.depthWrite=!fade;m.material.needsUpdate=true;}
  });
};

var uiBuildMenu0=buildMenu;
buildMenu=function(){
  uiBuildMenu0.apply(this,arguments);
  var tiles=$("charGrid").children;
  for(var i=0;i<tiles.length&&i<CHARS.length;i++){
    var h=tiles[i].querySelector(".tileHead");
    if(h&&!h.querySelector("img.face"))h.insertAdjacentHTML("afterbegin",faceImg(CHARS[i].id));
  }
};
(function(){
  var box=$("allBox");
  if(box){
    /* 一覧は開くたびに作り直されるので、作られた直後に顔を足す */
    new MutationObserver(function(){
      var btns=$("allGrid").children;
      for(var i=0;i<btns.length&&i<CHARS.length;i++){
        if(btns[i].querySelector("img.face"))continue;
        /* 名前は顔より手前に出すため、要素に包む */
        var t=btns[i].firstChild;
        if(t&&t.nodeType===3){var nm=document.createElement("span");nm.className="allNm";btns[i].insertBefore(nm,t);nm.appendChild(t);}
        btns[i].insertAdjacentHTML("afterbegin",faceImg(CHARS[i].id));
      }
    }).observe($("allGrid"),{childList:true});
  }
})();

/* 戦闘中の名札: 小さく端に。顔アイコンは対戦中は出さない */
var uiBuildPlates0=buildPlates;
buildPlates=function(){
  uiBuildPlates0.apply(this,arguments);
  var opp=0;
  game.fighters.forEach(function(f){
    var el=f.plateEl;if(!el)return;
    el.style.setProperty("--cc",hexCss(plateColor(f)));
    if(!f.isPlayer){el.style.top="calc(env(safe-area-inset-top,0px) + "+(50+opp*27)+"px)";opp++;}
  });
};

(function(){
  var css=document.createElement("style");
  css.textContent=[
    /* 選択の帯: 顔が主役 */
    ".tileHead{padding:0 0 4px 5px!important;position:relative}",
    ".tile .face{position:absolute;left:5px;top:0;width:calc(100% - 5px);height:100%;object-fit:cover;object-position:50% 20%;opacity:0;transition:opacity .2s;pointer-events:none}",
    ".tile .face.in{opacity:1}",
    ".tileHead::after{content:'';position:absolute;left:5px;right:0;bottom:0;height:46%;background:linear-gradient(transparent,rgba(8,10,18,.92));pointer-events:none}",
    ".tile .no,.tile .nm,.tile .tag{position:relative;z-index:1;text-shadow:0 1px 3px #000}",
    ".tile .nm{font-size:13px}",
    ".tile .tag{display:none}",
    ".tile{flex-basis:68px}",
    ".tile.sel{flex-basis:274px}.tile.sel .tileHead{flex-basis:88px}.tile.sel .tileDetail{flex:1 1 0;min-width:0}.tile.sel .no,.tile.sel .nm{color:#fff}",
    /* 一覧 */
    "#allGrid{grid-template-columns:repeat(auto-fill,minmax(74px,1fr))!important;gap:4px!important;grid-auto-rows:78px}",
    "#allGrid button{position:relative;height:78px;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 3px 6px!important;border-left-width:3px!important}",
    "#allBox{background:#080a12!important}#allGrid button .allNm{position:relative;z-index:1;white-space:nowrap}#allGrid button .face{z-index:0;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}#allGrid button .face.in{opacity:1}",
    "#allGrid button{text-shadow:0 1px 3px #000,0 0 6px #000}#allGrid button small{display:none!important}",
    "#allGrid button.sel{outline:3px solid #ffd34d;outline-offset:-3px;color:#fff!important}",
    /* 戦闘中の名札 */
    ".plate{height:23px!important;gap:5px!important;padding:0 7px!important;background:rgba(12,15,24,.55)!important;border-left:0!important;border-bottom:2px solid var(--cc,#fff);border-radius:5px;overflow:hidden}",
    ".plate.me{height:32px!important;padding-bottom:5px!important}",
    ".plate .who{font-size:10px!important}",
    ".plate .pct{font-size:15px!important;-webkit-text-stroke:2px #10131d;paint-order:stroke fill}",
    ".plate .pct small{font-size:9px!important}",
    ".plate.me .pct{font-size:20px!important}",
    ".plate .who .dot{display:none}",
    ".plate .stocks{font-size:7px!important;letter-spacing:1px!important}",
    ".plate .held{font-size:9px!important}",
    ".plate .guardbar{left:7px!important;right:7px!important;bottom:6px!important;height:2px!important}.plate .ultbar{left:7px!important;right:7px!important;bottom:2px!important;height:2px!important}",
    /* 攻撃ボタンの主従と、超必殺の満ち具合 */
    "#btnAtk{background:rgba(255,255,255,.2)!important;border-width:2px!important}",
    "#btnAtkL{border-color:rgba(255,211,77,.75)!important}",
    "#btnUlt::before{content:'';position:absolute;inset:-4px;border-radius:50%;pointer-events:none;background:conic-gradient(#ffb52e calc(var(--cd,0)*360deg),transparent 0);",
    "-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px))}",
    "@media (orientation:portrait){.plate.me{max-width:calc(50vw - 36px)}.plate.me .who{display:none}.plate.opp .who span:last-child{max-width:64px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}}"
  ].join("");
  document.head.appendChild(css);
})();
setTimeout(faceTick,600);
