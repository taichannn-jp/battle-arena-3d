/* ================= V6 story mode =================
   章立て＋会話（背景透過バストアップ＋会話ウィンドウ、タップ送り）＋自由時間。
   自動では一切進まない。進行は localStorage に保存する。 */
(function(){
  var KEY="arenaStoryV1";
  var LOCKED={fubuki:"ch3",homura:"ch4",kuro:"ch5"};
  function idx(id){return CHARS.findIndex(function(c){return c.id===id;});}
  function load(){var d={cleared:{},at:{},hero:"sora",diff:1,intro:false,all:false};
    try{var s=JSON.parse(localStorage.getItem(KEY)||"{}");for(var k in s)d[k]=s[k];}catch(e){}
    if(idx(d.hero)<0)d.hero="sora";return d;}
  var save=load();
  function store(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}
  function unlocked(id){return !LOCKED[id]||save.all||!!save.cleared[LOCKED[id]];}

  /* 話者: "h"=自分 / キャラid / ""=地の文 */
  var PROLOGUE=[
    ["","百年に一度、空の島で「星灯りの闘技祭」が開かれる。"],
    ["","勝ち進んだ者は祭りの灯を受け継ぎ、島々はまた百年、空に浮かび続ける。"],
    ["momo","いらっしゃい！　出場する人？　受付はこっちだよ。……あ、でも今年はちょっと変なんだ。"],
    ["h","変って？"],
    ["momo","前の灯の番人が、灯を返さないまま神殿にこもっちゃって。島が少しずつ沈んでるの。"],
    ["momo","神殿に入るには、三つの舞台で灯のかけらを集めないといけない。まずは予選、受けていく？"]
  ];
  var CH=[
    {id:"ch1",no:"第一章",name:"浮島の予選",stage:"sky",need:[],
     open:[["momo","予選は二戦。勝てたら本選の舞台に案内するよ。"]],
     foes:[
      {id:"momo",pre:[["momo","一戦目はわたし。手加減したら、まかない抜きだからね！"],["h","それは困る。本気でいくよ。"]],
                 post:[["momo","いい腕してる！　お腹が空いたらいつでもおいで。"]]},
      {id:"dori",pre:[["dori","次はボク！　この腕のドリル、昨日磨いたばっかりなんだ。"],["h","当たらなければ大丈夫。"],["dori","言ったなー！"]],
                 post:[["dori","まいった。沈んだ足場はボクが直しておくから、先に行って。"]]}],
     end:[["momo","合格！　かけらは城塞、雪山、船の上。どこから回ってもいいよ。"]]},
    {id:"ch2",no:"第二章",name:"城塞の番人",stage:"castle",need:["ch1"],
     open:[["bran","この城塞には灯のかけらがある。通りたければ、盾を越えていけ。"]],
     foes:[
      {id:"jin",pre:[["jin","その前に俺だ。用心棒ってやつでね。"],["h","お代はいくら？"],["jin","勝ってから聞きな。"]],
                post:[["jin","ちっ、弾切れだ。……冗談だよ。あんたの勝ちだ。"]]},
      {id:"bran",pre:[["bran","私は番人を止められなかった。弱い者を神殿へ行かせるわけにはいかん。"],["h","強いかどうか、確かめて。"]],
                 post:[["bran","確かに受け取った。このかけらを持っていけ。"],["bran","番人はクロウという。元は、誰よりも祭りを大事にしていた男だ。"]]}],
     end:[["","城塞の灯のかけらを手に入れた。"]]},
    {id:"ch3",no:"第三章",name:"雪山の静けさ",stage:"snow",need:["ch1"],
     open:[["bao","ようこそ雪山へ。寒いから、動いて温まろう。"]],
     foes:[
      {id:"bao",pre:[["bao","笹を食べたばかりだから、今の私は強いよ。"]],
                post:[["bao","ふう、負けた。奥にいる二人はもっと手ごわいよ。"]]},
      {id:"suzu",pre:[["suzu","ねえ、踊りながらでもいい？　そのほうが調子が出るの。"],["h","見とれないようにする。"]],
                 post:[["suzu","楽しかった！　灯が戻ったら、祭りの舞台で踊るから見に来て。"]]},
      {id:"fubuki",pre:[["fubuki","静かに。……かけらを守るのが、私の役目です。"],["h","その役目、少しの間だけ預からせて。"]],
                   post:[["fubuki","あなたの熱なら、神殿の冷えた灯もともせるかもしれません。"],["fubuki","私も力を貸しましょう。"]]}],
     end:[["","雪山の灯のかけらを手に入れた。"]]},
    {id:"ch4",no:"第四章",name:"船上の花火",stage:"ship",need:["ch1"],
     open:[["kai","おう、かけらなら俺の船にあるぜ。タダじゃ渡さねえけどな。"]],
     foes:[
      {id:"tetsu",pre:[["tetsu","船の用心は土俵の稽古にちょうどいい。はっけよい！"]],
                  post:[["tetsu","押し負けたのは久しぶりだ。ごっつぁん！"]]},
      {id:"kai",pre:[["kai","俺に勝てたら、かけらはくれてやる。"],["h","約束は守ってよ。"],["kai","海賊にそれを言うか？"]],
                post:[["kai","……守るさ。かけらは花火師に預けてある。"]]},
      {id:"homura",pre:[["homura","こいつは祭りの締めに使う筒だ。一発、付き合ってもらうぜ。"]],
                   post:[["homura","いい火花だった！　灯がともったら、特大のを打ち上げる。"],["homura","俺も一緒に行かせてくれ。"]]}],
     end:[["","船の灯のかけらを手に入れた。"]]},
    {id:"ch5",no:"終章",name:"神殿の大鎌",stage:"ruins",need:["ch2","ch3","ch4"],
     open:[["momo","かけらが三つそろった！　神殿の扉が開くよ。……気をつけてね。"]],
     foes:[
      {id:"nox",pre:[["nox","番人は誰にも会わない。帰れ。"],["h","島が沈む前に、話をしに来た。"]],
                post:[["nox","……あいつは、灯が消える夢をずっと見ている。起こしてやってくれ。"]]},
      {id:"kuro",pre:[["kuro","灯を渡せば、次の百年でまた誰かが一人きりの番人になる。"],["h","一人にしなければいい。"],["kuro","ならば示せ。その言葉の重さを。"]],
                 post:[["kuro","……負けた。百年ぶりに、肩が軽い。"],["h","次の番は、みんなで持とう。"],["kuro","祭りを始めてくれ。今度は私も、舞台に立つ。"]]}],
     end:[["","灯がともり、島々はゆっくりと元の高さへ戻っていった。"],["momo","おかえり！　今日は食べ放題だよ！"]]}
  ];
  var TALK={
    momo:["料理も闘いも、火加減が大事なんだよ。"],
    dori:["地面を掘ると、たまに古い祭りの道具が出てくるんだ。"],
    jin:["用心棒は廃業だ。今は祭りの屋台を手伝ってる。"],
    bran:["ガードを固め続けると割れる。受けるばかりにならんことだ。"],
    bao:["勝ち負けのあとに食べる笹は、どっちも美味しい。"],
    suzu:["空中で三回跳べるの。落ちそうになっても、あきらめないで。"],
    fubuki:["長い間合いには、懐へ飛び込むのが一番です。"],
    tetsu:["重い体は飛ばされにくい。だが崖からの戻りは苦手でな。"],
    kai:["かけらを返せ？　もうやったろ。次は酒代を賭けようぜ。"],
    homura:["花火は少し遅れて開く。待つのも腕のうちだ。"],
    nox:["夢を見なくなったと、あいつが言っていた。"],
    kuro:["大鎌は刈るためのものだった。今は、灯の手入れに使っている。"]
  };

  var css=document.createElement("style");
  css.textContent=[
   "#storyBtn{flex:none;height:32px;pointer-events:auto;white-space:nowrap;padding:0 12px;border:1.5px solid #ffd34d;background:rgba(10,12,16,.72);color:#ffd34d;font-size:12px;font-weight:900;letter-spacing:.06em;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}",
   "#story{position:fixed;inset:0;z-index:30;display:none;color:#fff;-webkit-user-select:none;user-select:none}",
   "#story.open{display:block}",
   "#story .stTop{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) calc(env(safe-area-inset-right,0px) + 12px) 8px calc(env(safe-area-inset-left,0px) + 12px);background:linear-gradient(rgba(5,7,12,.65),rgba(5,7,12,0));z-index:5}",
   "#story .stTitle{flex:1;font-size:15px;font-weight:900;letter-spacing:.14em;text-shadow:0 1px 4px #000}",
   "#story .rnd{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);background:rgba(10,12,18,.45);padding:10px;flex:none}",
   "#story .rnd svg{width:100%;height:100%;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
   "#story .hub{position:absolute;left:0;right:0;bottom:0;max-height:calc(100% - 62px);overflow-y:auto;padding:10px calc(env(safe-area-inset-right,0px) + 12px) calc(env(safe-area-inset-bottom,0px) + 12px) calc(env(safe-area-inset-left,0px) + 12px);background:linear-gradient(rgba(6,8,13,0),rgba(6,8,13,.82) 40px);touch-action:pan-y}",
   "#story .lab{font-size:10px;font-weight:900;letter-spacing:.22em;color:#ffd34d;margin:10px 0 6px}",
   "#story .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}",
   "#story .card{border:0;border-left:4px solid #ffd34d;background:rgba(18,22,32,.88);color:#fff;text-align:left;padding:8px 10px;min-height:54px}",
   "#story .card small{display:block;font-size:10px;color:#aeb7ca;font-weight:800}",
   "#story .card b{font-size:14px}",
   "#story .card.done{border-left-color:#57d8ff}",
   "#story .card:disabled{opacity:.45;border-left-color:#666}",
   "#story .chips{display:flex;gap:6px;overflow-x:auto;touch-action:pan-x;padding-bottom:4px;scrollbar-width:none}",
   "#story .chip{flex:0 0 auto;border:1px solid rgba(255,255,255,.3);background:rgba(18,22,32,.88);color:#fff;font-size:12px;font-weight:800;padding:8px 12px;min-height:40px}",
   "#story .chip.sel{background:#ffd34d;color:#171106;border-color:#ffd34d}",
   "#story .chip.gold{border-color:#ffd34d;color:#ffd34d}",
   "#story .foes{display:flex;gap:4px;justify-content:center;margin-bottom:6px}",
   "#story .foes figure{margin:0;width:min(96px,22vw);text-align:center;font-size:11px;font-weight:900}",
   "#story .foes img{width:100%;display:block}",
   "#story .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}",
   "#story .go{border:0;background:linear-gradient(100deg,#ffe27a,#ffb52e 70%);color:#171106;font-weight:900;font-size:16px;letter-spacing:.1em;padding:11px 26px;min-height:46px;clip-path:polygon(0 0,100% 0,calc(100% - 10px) 100%,0 100%)}",
   "#story .sub{border:1px solid rgba(255,255,255,.4);background:rgba(18,22,32,.85);color:#fff;font-weight:800;padding:10px 18px;min-height:46px}",
   "#story .head{text-align:center;font-size:20px;font-weight:900;text-shadow:0 2px 6px #000;margin:4px 0 8px}",
   "#story .note{text-align:center;font-size:12.5px;color:#dfe6f2;line-height:1.7}",
   /* conversation */
   "#story .talk{position:absolute;inset:0}",
   "#story .bust{position:absolute;bottom:0;height:min(76vh,620px);aspect-ratio:4/5;pointer-events:none;transition:filter .15s,transform .15s}",
   "#story .bust.l{left:max(-30px,env(safe-area-inset-left,0px))}",
   "#story .bust.r{right:max(-30px,env(safe-area-inset-right,0px))}",
   "#story .bust.off{filter:brightness(.45) saturate(.6);transform:translateY(8px) scale(.96)}",
   "#story .win{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);height:112px;max-width:860px;margin:0 auto;background:rgba(8,11,18,.8);border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:18px 18px 10px}",
   "#story .who{position:absolute;top:-13px;left:14px;background:#ffd34d;color:#171106;font-size:13px;font-weight:900;padding:3px 16px;letter-spacing:.08em}",
   "#story .line{font-size:15px;line-height:1.7;font-weight:600}",
   "#story .next{position:absolute;right:12px;bottom:6px;width:14px;height:14px;fill:#ffd34d;animation:stNext 1s ease-in-out infinite}",
   "@keyframes stNext{50%{transform:translateY(3px)}}",
   "@media (orientation:portrait){#story .bust{height:min(46vh,420px)}#story .bust.l{left:-74px}#story .bust.r{right:-74px}#story .win{height:140px}}",
   "@media (max-height:520px) and (orientation:landscape){#story .bust{height:90vh}#story .win{height:96px}#story .line{font-size:14px;line-height:1.6}#story .card{min-height:44px;padding:5px 9px}#story .hub{max-height:calc(100% - 56px)}#story .foes figure{width:74px}}",
   ".tile.locked{filter:grayscale(1) brightness(.6)}"
  ].join("\n");
  document.head.appendChild(css);

  var root=document.createElement("div");root.id="story";document.body.appendChild(root);
  var btn=document.createElement("button");btn.id="storyBtn";btn.textContent="ストーリー";
  $("menuHead").insertBefore(btn,$("pvBtn")||$("howBtn"));

  var ICON={back:'<path d="M15 5l-7 7 7 7"/>',skip:'<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>'};
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function rnd(icon,label,fn){var b=el("button","rnd");b.setAttribute("aria-label",label);b.innerHTML='<svg viewBox="0 0 24 24">'+ICON[icon]+'</svg>';
    b.addEventListener("click",function(e){e.stopPropagation();SFX.select();fn();});return b;}
  function button(cls,text,fn){var b=el("button",cls,text);b.addEventListener("click",function(){audio();SFX.select();fn();});return b;}
  function top(title,back,skip){var t=el("div","stTop");if(back)t.appendChild(rnd("back","もどる",back));t.appendChild(el("div","stTitle",title));
    if(skip)t.appendChild(rnd("skip","会話を飛ばす",skip));return t;}

  /* ---- transparent bust-ups rendered from the game models ---- */
  var shot=null,cache={};
  function bust(id,turn){
    var key=id+turn;if(cache[key])return cache[key];
    try{
      var k=idx(id),ch=CHARS[k];finishModels([k]);
      if(!shot){
        var r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
        r.setSize(400,500,false);r.setClearColor(0,0);
        if("outputColorSpace" in r)r.outputColorSpace=THREE.SRGBColorSpace;
        r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
        var sc=new THREE.Scene();
        sc.add(new THREE.HemisphereLight(0xdfeaff,0x5a4a40,1.0));
        var d=new THREE.DirectionalLight(0xfff2d8,2.3);d.position.set(2,3,4);sc.add(d);
        var d2=new THREE.DirectionalLight(0x8fb7ff,1.1);d2.position.set(-3,2,-2);sc.add(d2);
        shot={r:r,sc:sc,cam:new THREE.PerspectiveCamera(22,0.8,0.1,50)};
      }
      var m=buildModel(ch);
      m.group.rotation.y=turn;
      m.armR.sh.rotation.x=-0.1;m.armL.sh.rotation.x=-0.1;m.armR.el.rotation.x=-0.35;m.armL.el.rotation.x=-0.35;
      shot.sc.add(m.group);m.group.updateMatrixWorld(true);
      var hp=new THREE.Vector3();(m.headG||m.torsoG).getWorldPosition(hp);
      var view=1.2*ch.scale,cy=hp.y-0.12*ch.scale,dist=view/(2*Math.tan(11*Math.PI/180));
      shot.cam.position.set(hp.x,cy+0.08,hp.z+dist);shot.cam.lookAt(hp.x,cy,hp.z);
      shot.r.render(shot.sc,shot.cam);
      cache[key]=shot.r.domElement.toDataURL("image/png");
      shot.sc.remove(m.group);
    }catch(e){if(window.__arenaErrors.length<20)window.__arenaErrors.push(String(e&&e.stack||e));return "";}
    return cache[key];
  }

  /* ---- background: the chapter's stage with a slow camera ---- */
  var orbit=0,bgId="";
  function backdrop(stageId){
    if(game.mode==="story"&&bgId===stageId&&game.stage)return;
    clearBattle();
    if(pedestal)pedestal.visible=false;
    if(game.preview)game.preview.group.visible=false;
    game.stage=buildStage(stageId);scene.add(game.stage.group);if(game.stage.bg)scene.add(game.stage.bg);
    setSky(game.stage.sky);scene.fog.near=game.stage.fog[0];scene.fog.far=game.stage.fog[1];
    stageLight(stageId);bgId=stageId;orbit=0.6;
  }
  window.v6StoryTick=function(dt){
    orbit+=dt*0.06;
    if(Math.abs(camera.fov-50)>0.1){camera.fov=50;camera.updateProjectionMatrix();}
    var R=camera.aspect<1?30:21;
    camera.position.set(Math.sin(orbit)*R,camera.aspect<1?13:9,Math.cos(orbit)*R);camera.lookAt(0,1.5,0);
  };

  function screen(){root.innerHTML="";root.classList.add("open");}
  function enter(stageId){
    backdrop(stageId);game.mode="story";game.story=game.story||{};game.story.battle=false;
    $("menu").style.display="none";$("hud").style.display="none";$("touch").style.display="none";
    $("resultSheet").style.display="none";$("pauseSheet").style.display="none";
    $("quickAgain").classList.remove("show");$("bigWord").className="";$("banner").classList.remove("show");$("toast").classList.remove("show");
  }

  /* ---- conversation: advances only on tap ---- */
  function talk(title,lines,done,back){
    screen();
    var i=0,box=el("div","talk"),L=el("img","bust l"),R=el("img","bust r"),win=el("div","win"),who=el("div","who"),line=el("div","line");
    var next=document.createElementNS("http://www.w3.org/2000/svg","svg");next.setAttribute("viewBox","0 0 10 10");next.setAttribute("class","next");next.innerHTML='<path d="M0 2h10L5 9z"/>';
    win.appendChild(who);win.appendChild(line);win.appendChild(next);
    var other=null;lines.forEach(function(l){if(!other&&l[0]&&l[0]!=="h")other=l[0];});
    var usesHero=lines.some(function(l){return l[0]==="h";});
    if(usesHero){L.src=bust(save.hero,0.32);box.appendChild(L);}
    if(other){R.src=bust(other,-0.32);box.appendChild(R);}
    function show(){
      var l=lines[i],sp=l[0];
      if(sp&&sp!=="h"&&sp!==other){other=sp;R.src=bust(sp,-0.32);if(!R.parentNode)box.insertBefore(R,win);}
      L.classList.toggle("off",sp!=="h");R.classList.toggle("off",sp==="h"||sp==="");
      who.style.display=sp?"":"none";
      if(sp)who.textContent=CHARS[idx(sp==="h"?save.hero:sp)].name;
      line.textContent=l[1];
    }
    var over=false;
    function finish(){if(over)return;over=true;talkNext=null;done();}
    function adv(){audio();if(over)return;SFX.select();i++;if(i>=lines.length)finish();else show();}
    box.appendChild(win);box.addEventListener("click",adv);talkNext=adv;
    root.appendChild(box);root.appendChild(top(title,back,finish));show();
  }
  var talkNext=null;
  window.addEventListener("keydown",function(e){
    if(game.mode==="story"&&talkNext&&(e.code==="Space"||e.code==="Enter")){e.preventDefault();talkNext();}
  });

  function open_(ch){return ch.need.every(function(n){return save.cleared[n];});}

  /* ---- free time: the player picks what happens next ---- */
  function hub(){
    talkNext=null;enter("sky");screen();
    var h=el("div","hub");
    h.appendChild(el("div","lab","自由時間　次はどこへ行く？"));
    var cards=el("div","cards");
    CH.forEach(function(ch){
      var ok=open_(ch),b=el("button","card"+(save.cleared[ch.id]?" done":""));
      var at=save.at[ch.id]||0;
      b.appendChild(el("small",null,ch.no+(save.cleared[ch.id]?"　クリア":ok?(at?"　"+at+"戦突破":""):"　"+(ch.id==="ch5"?"かけら3つで開放":"予選クリアで開放"))));
      b.appendChild(el("b",null,ch.name));b.disabled=!ok;
      b.addEventListener("click",function(){audio();SFX.select();detail(ch);});
      cards.appendChild(b);
    });
    h.appendChild(cards);
    var met=[];CH.forEach(function(ch){var n=save.cleared[ch.id]?ch.foes.length:(save.at[ch.id]||0);ch.foes.slice(0,n).forEach(function(f){met.push(f.id);});});
    if(met.length){
      h.appendChild(el("div","lab","話を聞く"));
      var t=el("div","chips");
      met.forEach(function(id){t.appendChild(button("chip",CHARS[idx(id)].name,function(){
        var lines=TALK[id].map(function(s){return [id,s];});talk("自由時間",lines,hub,hub);}));});
      h.appendChild(t);
    }
    h.appendChild(el("div","lab","出場者"));
    var hr=el("div","chips");
    CHARS.forEach(function(c){
      if(!unlocked(c.id))return;
      var b=button("chip"+(save.hero===c.id?" sel":""),c.name,function(){
        save.hero=c.id;store();var sl=hr.scrollLeft;hub();var n=root.querySelectorAll(".chips");n[n.length-2].scrollLeft=sl;});
      hr.appendChild(b);
    });
    h.appendChild(hr);
    h.appendChild(el("div","lab","CPUの強さ"));
    var df=el("div","chips");
    ["やさしい","ふつう","つよい"].forEach(function(n,i){df.appendChild(button("chip"+(save.diff===i?" sel":""),n,function(){save.diff=i;store();hub();}));});
    df.appendChild(button("chip","あらすじ",function(){talk("あらすじ",PROLOGUE,hub,hub);}));
    h.appendChild(df);
    root.appendChild(h);root.appendChild(top("ストーリー　星灯りの闘技祭",leave));
    var sel=hr.querySelector(".sel");if(sel)hr.scrollLeft=Math.max(0,sel.offsetLeft-60);
  }

  function detail(ch){
    enter(ch.stage);screen();
    var h=el("div","hub");
    h.appendChild(el("div","head",ch.no+"　"+ch.name));
    var fs=el("div","foes"),start=save.cleared[ch.id]?0:(save.at[ch.id]||0);
    ch.foes.forEach(function(f,i){
      var fg=el("figure"),im=el("img");im.src=bust(f.id,0);fg.appendChild(im);
      fg.appendChild(el("figcaption",null,CHARS[idx(f.id)].name+(i<start?"（突破）":"")));fs.appendChild(fg);
    });
    h.appendChild(fs);
    var rw=Object.keys(LOCKED).filter(function(k){return LOCKED[k]===ch.id;});
    h.appendChild(el("div","note","対戦 "+ch.foes.length+"戦・2ストック"+(rw.length?"　／　クリア報酬："+CHARS[idx(rw[0])].name+" が使えるようになる":"")));
    var row=el("div","row");
    row.appendChild(button("go",start?"続きから":"始める",function(){
      if(start)stageStep(ch,start);else talk(ch.no+"　"+ch.name,ch.open,function(){stageStep(ch,0);},function(){detail(ch);});
    }));
    row.appendChild(button("sub","ほかを選ぶ",hub));
    h.appendChild(row);root.appendChild(h);root.appendChild(top("章の確認",hub));
  }

  function stageStep(ch,i){
    enter(ch.stage);
    talk(ch.no+"　"+(i+1)+"戦目",ch.foes[i].pre,function(){fight(ch,i);},function(){detail(ch);});
  }

  /* ---- battle, borrowing the versus rules and giving them back ---- */
  function fight(ch,i){
    talkNext=null;root.classList.remove("open");root.innerHTML="";
    var foe=idx(ch.foes[i].id),hero=save.hero,swapped=false;
    if(idx(hero)===foe){hero=ch.foes[i].id==="sora"?"gou":"sora";swapped=true;}
    var keep={selChar:game.selChar,selStage:game.selStage,diff:game.diff,matchMode:game.matchMode,stocks:game.stocks,timeLimit:game.timeLimit};
    game.story={battle:true,ch:ch,i:i,keep:keep};
    game.selChar=idx(hero);game.selStage=STAGES.findIndex(function(s){return s.id===ch.stage;});
    game.diff=save.diff+1;game.matchMode="versus";game.stocks=2;game.timeLimit=180;game.again=[foe];
    $("quitBtn").textContent="章選択へ";
    startBattle();
    if(swapped)showToast("相手と同じキャラは出られないので "+CHARS[idx(hero)].name+" で出場",2600);
  }
  function restore(){
    var k=game.story&&game.story.keep;if(k){for(var q in k)game[q]=k[q];game.story.keep=null;}
    $("quitBtn").textContent="キャラ選択へ";
  }
  window.v6StoryEnd=function(winner){
    var st=game.story,won=winner===game.player,tok=game.stage;
    setTimeout(function(){
      if(game.story!==st||game.stage!==tok||game.mode!=="over")return;
      screen();
      var h=el("div","hub");
      h.appendChild(el("div","head",won?"勝利！":"敗北…"));
      var row=el("div","row");
      if(won){
        row.appendChild(button("go","次へ",function(){afterWin(st.ch,st.i);}));
      }else{
        row.appendChild(button("go","もう一度",function(){restore();fight(st.ch,st.i);}));
        row.appendChild(button("sub","章選択へ",function(){restore();hub();}));
      }
      h.appendChild(row);root.appendChild(h);
    },1800);
  };
  function afterWin(ch,i){
    var first=!save.cleared[ch.id];
    if(first)save.at[ch.id]=Math.max(save.at[ch.id]||0,i+1);
    store();restore();enter(ch.stage);
    talk(ch.no+"　"+ch.name,ch.foes[i].post,function(){
      if(i+1<ch.foes.length){between(ch,i+1);return;}
      talk(ch.no+"　"+ch.name,ch.end,function(){clear(ch,first);},function(){clear(ch,first);});
      markClear(ch);
    },null);
  }
  function markClear(ch){save.cleared[ch.id]=true;delete save.at[ch.id];store();}
  /* a breather between fights: go on, or leave and come back later */
  function between(ch,i){
    enter(ch.stage);screen();
    var h=el("div","hub");
    h.appendChild(el("div","head","次の相手："+CHARS[idx(ch.foes[i].id)].name));
    var row=el("div","row");
    row.appendChild(button("go","進む",function(){stageStep(ch,i);}));
    row.appendChild(button("sub","自由時間へ",hub));
    h.appendChild(row);root.appendChild(h);
  }
  function clear(ch,first){
    enter(ch.stage);screen();
    var h=el("div","hub"),rw=Object.keys(LOCKED).filter(function(k){return LOCKED[k]===ch.id;});
    h.appendChild(el("div","head",ch.no+"　クリア"));
    if(first&&rw.length){
      var fs=el("div","foes"),fg=el("figure"),im=el("img");im.src=bust(rw[0],0);fg.appendChild(im);
      fg.appendChild(el("figcaption",null,CHARS[idx(rw[0])].name));fs.appendChild(fg);h.appendChild(fs);
      h.appendChild(el("div","note",CHARS[idx(rw[0])].name+" が使えるようになった！"));
    }
    if(first&&ch.id==="ch1")h.appendChild(el("div","note","城塞・雪山・船上の章が開いた。好きな順に挑める。"));
    var row=el("div","row");row.appendChild(button("go","自由時間へ",hub));
    h.appendChild(row);root.appendChild(h);
  }

  function leave(){
    talkNext=null;root.classList.remove("open");root.innerHTML="";
    restore();game.story=null;bgId="";toMenu();
  }
  /* pause menu "quit" during a story fight lands back in free time */
  window.v6StoryQuit=function(){restore();hub();};

  btn.addEventListener("click",function(){
    audio();SFX.select();game.story={battle:false};
    if(!save.intro){enter("sky");talk("プロローグ",PROLOGUE,function(){save.intro=true;store();hub();},leave);}
    else hub();
  });

  /* select screen: reward fighters stay locked until their chapter is cleared */
  var baseMenu=buildMenu;
  buildMenu=function(){
    baseMenu();
    var tiles=$("charGrid").children;
    CHARS.forEach(function(c,i){
      var lock=!unlocked(c.id),t=tiles[i];if(!t)return;
      t.classList.toggle("locked",lock);t.setAttribute("aria-disabled",lock?"true":"false");
      var tag=t.querySelector(".tag");if(tag)tag.textContent=lock?"ストーリーで解放":CHAR_TAG[c.id];
    });
  };
  $("charGrid").addEventListener("click",function(e){
    var t=e.target.closest(".tile");
    if(t&&t.classList.contains("locked")){e.stopPropagation();showToast("ストーリーをクリアすると使えるようになる",2200);}
  },true);

  /* rules: open every fighter at once, without playing through */
  var row=el("div","optRow");row.appendChild(el("span","lab","キャラ解放"));
  var seg=el("div","seg");seg.id="unlockSeg";
  [["0","ストーリー順"],["1","全部"]].forEach(function(v){
    var b=el("button",(save.all?"1":"0")===v[0]?"sel":"",v[1]);b.dataset.v=v[0];seg.appendChild(b);});
  row.appendChild(seg);$("rulesBar").appendChild(row);
  bindSeg("unlockSeg",function(v){
    save.all=v==="1";store();
    if(!unlocked(CHARS[game.selChar].id))game.selChar=0;
    buildMenu();
  });
  window.v6Story={chapters:CH,hub:hub,save:function(){return save;}};
})();
