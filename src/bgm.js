/* ================= BGM =================
   場面ごとのオリジナル曲（コード生成）。PVの曲と同じ楽器(scoreOpen/scoreNote/scoreDrum)を使う。
   本体の関数には手を入れず、game.mode を見て曲を切り替える。
   起動直後は音が出せないので「タップしてはじめる」画面を出し、そのタップで解禁してPVを流す。 */
(function(){
  var SEMI={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
  function midi(n){var m=/^([A-G][#b]?)(\d)$/.exec(n);return m?12*(+m[2]+1)+SEMI[m[1]]:null;}
  /* "Em" "C" "Bsus" -> [低音, オクターブ上, 5度, 根音, 3度] */
  function chord(name){
    var m=/^([A-G][#b]?)(m|sus)?$/.exec(name),pc=SEMI[m[1]],b=pc<10?36+pc:24+pc,third=m[2]==="m"?3:m[2]==="sus"?5:4;
    return [b,b+12,b+19,b+24,b+24+third];
  }
  /* "E5:2 -:2 G5:4" -> [[midi, 8分音符の位置, 長さ]] （1小節は8） */
  function melody(str){
    var at=0,out=[];
    if(str)str.trim().split(/\s+/).forEach(function(tok){var p=tok.split(":"),len=+p[1],n=midi(p[0]);if(n!=null)out.push([n,at,len]);at+=len;});
    out.len=at;return out;
  }
  /* 節: 和音(1小節1つ)・旋律・伴奏の型 */
  function sec(chords,mel,o){
    var c=chords.split(" ");
    return c.map(function(name,i){return {ch:chord(name),mel:melody(mel[i]),o:o,first:i===0,last:i===c.length-1};});
  }
  function form(bpm,level,secs,loopFrom){
    return {bpm:bpm,level:level,bars:[].concat.apply([],secs),loopFrom:loopFrom?secs.slice(0,loopFrom).reduce(function(s,x){return s+x.length;},0):0};
  }
  var T={};

  /* ---- タイトル: 堂々とした凱旋曲（ニ長調） ---- */
  (function(){
    var A=["D5:3 A4:1 D5:2 F#5:2","E5:3 C#5:1 A4:4","B4:2 D5:2 G5:3 F#5:1","E5:6 -:2",
           "F#5:3 E5:1 D5:2 A4:2","B4:2 D5:2 F#5:4","G5:3 F#5:1 E5:2 D5:2","C#5:2 E5:2 A5:4"];
    var B=["B4:4 D5:4","A4:4 F#5:4","G5:3 A5:1 B5:4","A5:6 -:2",
           "G5:2 F#5:2 E5:2 D5:2","F#5:4 D5:4","E5:2 F#5:2 G5:2 E5:2","A5:2 G5:2 E5:2 C#5:2"];
    T.title=form(100,1,[
      sec("D A G A D Bm G A",A,{drums:"march",bass:"half",arp:0,lead:"brass"}),
      sec("Bm D G D G D Em A",B,{drums:"soft",bass:"hold",arp:8,lead:"string"}),
      sec("D A G A D Bm G A",A,{drums:"march",bass:"half",arp:8,lead:"brass",double:true,crash:true})
    ]);
  })();

  /* ---- キャラ選択: 軽く跳ねる（ヘ長調） ---- */
  (function(){
    var A=["A5:1 -:1 C6:1 -:1 A5:2 F5:2","G5:3 A5:1 G5:2 E5:2","F5:1 -:1 A5:1 -:1 D6:2 C6:2","A#5:4 F5:2 D5:2",
           "A5:1 -:1 C6:1 -:1 F6:2 C6:2","E6:3 D6:1 C6:2 G5:2","A#5:2 D6:2 C6:2 A#5:2","C6:4 G5:2 -:2"];
    var B=["D5:2 F5:2 A5:4","C5:2 E5:2 G5:4","A#4:2 D5:2 F5:3 G5:1","A5:4 C6:4",
           "D6:3 C6:1 A5:4","C6:3 A#5:1 G5:4","F5:2 A5:2 A#5:2 D6:2","C6:6 -:2"];
    T.select=form(112,.85,[
      sec("F C Dm Bb F C Bb C",A,{drums:"soft",bass:"walk",arp:8,lead:"bell"}),
      sec("Dm C Bb F Dm C Bb C",B,{drums:"half",bass:"half",arp:0,lead:"flute"}),
      sec("F C Dm Bb F C Bb C",A,{drums:"drive",bass:"walk",arp:8,lead:"bell",counter:true})
    ]);
  })();

  /* ---- 対戦: A=主題 B=展開 C=静めてから盛り上げ A'=重ねて再現 ---- */
  function battle(bpm,a,am,b,bm,c,cm){
    return form(bpm,1,[
      sec(a,am,{drums:"drive",bass:"eighth",arp:8,lead:"brass"}),
      sec(b,bm,{drums:"drive",bass:"eighth",arp:16,lead:"string",counter:true}),
      sec(c,cm,{drums:"half",bass:"hold",arp:16,lead:"flute",build:true}),
      sec(a,am,{drums:"full",bass:"eighth",arp:16,lead:"brass",double:true,crash:true})
    ]);
  }
  /* 空と海（ホ短調・冒険） */
  T.battleSky=battle(150,
    "Em C G D Em C Am B",
    ["E5:2 B4:1 E5:1 G5:3 F#5:1","E5:2 G5:2 C6:3 B5:1","B5:3 A5:1 G5:2 D5:2","F#5:2 A5:2 D6:4",
     "E6:2 B5:1 E6:1 D6:2 B5:2","C6:3 B5:1 G5:4","A5:2 C6:2 E6:2 C6:2","B5:4 D#5:2 F#5:2"],
    "C D Bm Em C D B B",
    ["G5:4 E5:2 G5:2","A5:4 F#5:2 A5:2","B5:3 A5:1 F#5:4","G5:2 F#5:2 E5:4",
     "C6:3 D6:1 E6:4","D6:3 E6:1 F#6:4","D#6:2 B5:2 F#5:2 B5:2","D#6:6 -:2"],
    "Am Em Am Em C D Bsus B",
    ["A4:4 C5:4","B4:6 -:2","C5:4 E5:4","G5:6 -:2",
     "E5:4 G5:4","F#5:4 A5:4","E5:2 F#5:2 B5:4","D#5:2 F#5:2 B5:2 D#6:2"]);
  /* 城と地下（ハ短調・重厚） */
  T.battleDark=battle(138,
    "Cm Ab Fm G Cm Eb Fm G",
    ["C5:3 G4:1 C5:2 D#5:2","G#5:3 G5:1 D#5:4","F5:2 G#5:2 C6:3 A#5:1","B5:4 G5:2 D5:2",
     "D#5:2 G5:2 C6:4","A#5:3 G5:1 D#6:4","F6:2 D#6:2 C6:2 G#5:2","G5:4 B5:2 D6:2"],
    "Ab Bb Gm Cm Ab Bb G G",
    ["C6:4 G#5:2 C6:2","D6:4 A#5:2 D6:2","A#5:3 A5:1 A#5:2 G5:2","C6:2 D6:2 D#6:4",
     "D#6:3 C6:1 G#5:4","F6:3 D6:1 A#5:4","G5:2 B5:2 D6:2 F6:2","D6:6 -:2"],
    "Fm Cm Fm Cm Ab Bb Gsus G",
    ["F4:4 G#4:4","G4:6 -:2","G#4:4 C5:4","D#5:6 -:2",
     "C5:4 D#5:4","D5:4 F5:4","C5:2 D5:2 G5:4","B4:2 D5:2 G5:2 B5:2"]);
  /* 火口（イ短調・激しい） */
  T.battleFire=battle(162,
    "Am Am F G Am Am Bb E",
    ["A5:1 A5:1 E5:1 A5:1 C6:2 B5:2","A5:2 E5:2 G5:1 A5:3","C6:1 C6:1 A5:1 C6:1 F6:2 E6:2","D6:2 B5:2 G5:4",
     "E6:3 D6:1 C6:2 B5:2","C6:1 B5:1 A5:2 E5:4","F5:2 A#5:2 D6:2 F6:2","E6:4 G#5:2 B5:2"],
    "F G Em Am F G E E",
    ["A5:3 C6:1 F6:4","B5:3 D6:1 G6:4","G6:2 E6:2 B5:4","C6:2 B5:2 A5:4",
     "F5:2 A5:2 C6:2 F6:2","G5:2 B5:2 D6:2 G6:2","E6:2 D6:1 C6:1 B5:2 G#5:2","E6:6 -:2"],
    "Dm Am Dm Am F G Esus E",
    ["D5:4 F5:4","E5:6 -:2","F5:4 A5:4","C6:6 -:2",
     "A5:4 C6:4","B5:4 D6:4","A5:2 B5:2 E6:4","G#5:2 B5:2 E6:2 G#6:2"]);
  /* 雪山と遺跡と塔（ト短調寄りドリアン・疾走） */
  T.battleWild=battle(144,
    "Gm F C Gm Gm F Eb D",
    ["G5:3 D5:1 G5:2 A#5:2","A5:3 F5:1 C5:4","E5:2 G5:2 C6:2 E6:2","D6:4 A#5:4",
     "D6:2 G5:1 D6:1 F6:2 D6:2","C6:3 A5:1 F5:4","G5:2 A#5:2 D#6:2 G6:2","F#6:4 D6:2 A5:2"],
    "Eb F Dm Gm Eb F D D",
    ["A#5:4 G5:2 A#5:2","C6:4 A5:2 C6:2","D6:3 C6:1 A5:4","A#5:2 A5:2 G5:4",
     "D#6:3 D6:1 A#5:4","F6:3 D#6:1 C6:4","D6:2 A5:2 F#5:2 A5:2","D6:6 -:2"],
    "Cm Gm Cm Gm Eb F Dsus D",
    ["C5:4 D#5:4","D5:6 -:2","D#5:4 G5:4","A#5:6 -:2",
     "G5:4 A#5:4","A5:4 C6:4","G5:2 A5:2 D6:4","F#5:2 A5:2 D6:2 F#6:2"]);

  /* ---- 結果: 短いファンファーレのあと、落ち着いた曲を繰り返す ---- */
  (function(){
    var loop=["E5:4 G5:4","A5:6 G5:2","F5:4 A5:4","G5:8","E5:4 C6:4","B5:4 A5:4","A5:2 G5:2 F5:2 A5:2","G5:6 -:2"];
    var calm=sec("C F Dm G C Am F G",loop,{drums:"none",bass:"half",arp:8,lead:"flute",soft:true});
    T.win=form(120,1.1,[
      sec("C F G C",["G4:1 C5:1 E5:1 G5:3 E5:2","A5:1 A5:1 A5:1 C6:3 A5:2","B5:2 C6:1 D6:3 B5:2","C6:8"],{drums:"full",bass:"half",arp:16,lead:"brass",double:true,crash:true}),
      calm],1);
    T.lose=form(84,.9,[
      sec("Am F E E",["E5:3 D5:1 C5:4","C5:3 A4:1 F4:4","B4:4 G#4:4","E4:8"],{drums:"none",bass:"hold",arp:0,lead:"string"}),
      sec("Am F C G Dm Am E E",["A4:4 C5:4","F5:8","E5:4 G5:4","D5:8","F5:4 A5:4","E5:8","G#4:4 B4:4","E5:6 -:2"],{drums:"none",bass:"hold",arp:8,lead:"flute",soft:true})],1);
  })();

  var STAGE_TRACK={sky:"battleSky",ship:"battleSky",castle:"battleDark",temple:"battleDark",volcano:"battleFire",snow:"battleWild",ruins:"battleWild",orbit:"battleWild"};
  var LEAD={brass:{cut:900,cut2:2600,att:.03,rel:.12,det:[-6,6],vol:.085},string:{cut:700,cut2:2200,att:.07,rel:.2,det:[-9,8],vol:.08},
            bell:{type:"triangle",cut:5000,att:.005,rel:.25,det:[0,1200],sus:.35,vol:.11},flute:{type:"triangle",cut:2600,att:.05,rel:.16,det:[-4,4],vol:.13}};

  function renderBar(S,tr,i,t){
    var b=tr.bars[i],o=b.o,ch=b.ch,len=240/tr.bpm,e=len/8,L=LEAD[o.lead],k,soft=o.soft?.6:1;
    /* 和音 */
    ch.slice(2).forEach(function(n){scoreNote(S,n,t,len*.96,.026*soft,{det:[-9,8],cut:600,cut2:o.drums==="full"?2100:1300,att:.08,rel:.25});});
    /* 低音 */
    var bass={cut:520,type:"triangle",det:[0,-1200],rel:.06};
    if(o.bass==="eighth")for(k=0;k<8;k++)scoreNote(S,ch[k%4===3?1:0],t+k*e,e*.7,.12,bass);
    else if(o.bass==="walk")[[0,0],[2,1],[4,2],[6,1]].forEach(function(w){scoreNote(S,w[1]===2?ch[2]-12:ch[w[1]],t+w[0]*e,e*1.5,.13,bass);});
    else if(o.bass==="half"){scoreNote(S,ch[0],t,e*3.6,.14,bass);scoreNote(S,ch[0],t+4*e,e*3.6,.12,bass);}
    else scoreNote(S,ch[0],t,len*.96,.13,bass);
    /* 分散和音 */
    if(o.arp){var P=[3,4,2,4,3,4,1,4],step=len/o.arp;
      for(k=0;k<o.arp;k++)scoreNote(S,ch[P[k%8]]+12,t+k*step,step*.6,(k%4===0?.03:.02)*soft,{det:[5],cut:2600,q:1.3,rel:.05});}
    /* 旋律 */
    b.mel.forEach(function(n){var du=n[2]*e*.9;
      scoreNote(S,n[0],t+n[1]*e,du,L.vol,L);
      if(o.double)scoreNote(S,n[0]-12,t+n[1]*e,du,L.vol*.6,{det:[0,11],cut:900,cut2:2000,att:.04,rel:.14});});
    /* 対旋律: 裏拍の和音 */
    if(o.counter)[1,5].forEach(function(h){scoreNote(S,ch[4]+12,t+h*e,e*.8,.03,{det:[-7,7],cut:1500,att:.02,rel:.08});});
    /* 打楽器 */
    var low={march:[0,3,4],soft:[0,4],half:[0],drive:[0,3,4,7],full:[0,2,3,4,6,7]}[o.drums]||[];
    var tap={march:[2,6,7,7.5],soft:[2,6],half:[4],drive:[2,6],full:[2,6]}[o.drums]||[];
    low.forEach(function(h){scoreDrum(S,t+h*e,h===0?.36:.24,"low");});
    tap.forEach(function(h){scoreDrum(S,t+h*e,h%1?.07:.13,"tap");});
    if(o.drums==="drive"||o.drums==="full")for(k=0;k<8;k++)scoreDrum(S,t+k*e,k%2?.018:.032,"tap");
    if(b.first&&o.crash)scoreDrum(S,t,.1,"crash");
    if(b.last&&o.drums!=="none"){ /* 節の切れ目のフィル */
      if(o.build){scoreDrum(S,t,.06,"rise");for(k=8;k<16;k++)scoreDrum(S,t+k*e/2,.04+.015*(k-8),"tap");}
      else [6,6.5,7,7.5].forEach(function(h,j){scoreDrum(S,t+h*e,.07+.03*j,"tap");});
    }
  }

  /* ---- PVの曲にファンファーレと打楽器の連打を重ねる ---- */
  var scoreBar0=scoreBar;
  function fan(S,t,notes){
    var e=BAR/8;
    notes.forEach(function(n){[[0,.07],[-5,.045],[-12,.045]].forEach(function(h){
      scoreNote(S,n[0]+h[0],t+n[1]*e,n[2]*e*.85,h[1],{det:[-7,7],cut:1000,cut2:3200,att:.02,rel:.12});});});
  }
  function roll(S,t,from,to){var e=BAR/8;for(var k=from*4;k<to*4;k++)scoreDrum(S,t+k*e/4,.06+.16*(k-from*4)/((to-from)*4),"low");}
  scoreBar=function(S,b,t){
    scoreBar0(S,b,t);
    var i=SONG.indexOf(b),s=SONG_SHORT.indexOf(b);
    if(i===0||s===0){fan(S,t,[[62,0,1],[62,1,.5],[62,1.5,.5],[69,2,5]]);}
    else if(i===1){fan(S,t,[[65,0,1],[65,1,.5],[65,1.5,.5],[74,2,3],[72,5,1],[76,6,2]]);roll(S,t,6,8);}
    else if(i===9){fan(S,t,[[74,0,1],[74,1,.5],[74,1.5,.5],[81,2,2]]);}
    else if(i===17||s===2){roll(S,t,4,8);}
    else if(i===18||s===3){fan(S,t,[[74,0,1],[74,1,.5],[74,1.5,.5],[78,2,1],[81,3,1],[86,4,8]]);}
  };

  /* ---- 再生と切り替え ---- */
  var bgmOn=true;
  try{bgmOn=localStorage.getItem("arenaBgm")!=="0";}catch(e){}
  var LEVEL=.34; /* masterVol に掛ける。効果音より控えめになる値（qa17/levels.mjs で測定） */
  var base=null,cur=null,selecting=false,gate=null;
  function quiet(){return muted||masterVol<=.01||!bgmOn;}
  function fadeOut(c,tc){
    var g=c.S.m;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setTargetAtTime(0,AC.currentTime,tc);}catch(e){}
    setTimeout(function(){try{g.disconnect();}catch(e){}},2500);
  }
  function startTrack(id){
    if(!base)base=scoreOpen(AC,AC.destination,0);
    var g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(T[id].level,t+.35);g.connect(base.m);
    cur={id:id,S:{ctx:AC,m:g,noise:base.noise},i:0,next:t+.12};
    if(/^battle/.test(id))scoreDrum(cur.S,t+.12,.14,"crash");
  }
  function want(){
    var m=game.mode;
    if(gate||m==="opening")return null; /* PVは専用の曲 */
    if(m==="menu")return selecting?"select":"title";
    if(m==="story")return "select";
    if(m==="count"||m==="battle"||m==="pause")return STAGE_TRACK[(STAGES[game.selStage]||{}).id]||"battleSky";
    if(m==="over")return game.winner===game.player?"win":"lose";
    return "select";
  }
  function duck(){
    if(game.mode==="pause"||(game.pvp&&$("pauseSheet").style.display==="flex"))return .35;
    if(game.cine)return .45;
    return 1;
  }
  function tick(){
    syncBgmUI();
    if(gate&&game.mode!=="opening")closeGate();
    if(!AC)return;
    /* PVの曲も音量・ミュートに追従させる */
    if(op.music)op.music.s.m.gain.value=quiet()?0:masterVol*.62;
    if(AC.state!=="running")return;
    if(op.music)opMusic(); /* 描画が詰まってもPVの曲を途切れさせない */
    var id=quiet()?null:want();
    if(cur&&cur.id!==id){fadeOut(cur,.16);cur=null;}
    if(!id){if(base)base.m.gain.value=0;return;}
    if(!cur)startTrack(id);
    base.m.gain.setTargetAtTime(masterVol*LEVEL*duck(),AC.currentTime,.08);
    var tr=T[cur.id],len=240/tr.bpm;
    if(cur.next<AC.currentTime)cur.next=AC.currentTime+.05; /* 処理落ち後にまとめて鳴らさない */
    while(cur.next<AC.currentTime+.9){
      renderBar(cur.S,tr,cur.i,cur.next);cur.next+=len;
      if(++cur.i>=tr.bars.length)cur.i=tr.loopFrom;
    }
  }
  function safeTick(){try{tick();}catch(e){if(window.__arenaErrors&&window.__arenaErrors.length<20)window.__arenaErrors.push("bgm "+String(e&&e.stack||e));}}
  setInterval(safeTick,100);

  /* 自動再生の制限: どの操作でも音を解禁する。裏に回ったら止める */
  function unlock(){if(AC&&AC.state!=="running"&&!document.hidden){var p=AC.resume();if(p&&p.catch)p.catch(function(){});}else if(!AC)audio();}
  ["pointerup","touchend","click","keydown"].forEach(function(ev){window.addEventListener(ev,unlock,true);});
  document.addEventListener("visibilitychange",function(){if(!AC)return;var p=document.hidden?AC.suspend():AC.resume();if(p&&p.catch)p.catch(function(){});});

  /* ---- ミュートの切り替え ---- */
  var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="on" d="M16 9c1.2 1.6 1.2 4.4 0 6M18.5 6.5c2.4 3.2 2.4 7.8 0 11"/><path class="off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var css=document.createElement("style");
  css.textContent=[
    ".sndBtn{flex:none;width:34px;height:34px;padding:7px;border-radius:50%;border:1px solid rgba(255,255,255,.55);background:rgba(8,10,14,.45);pointer-events:auto;cursor:pointer}",
    ".sndBtn svg{display:block;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
    ".sndBtn .off{display:none}.sndBtn.muted .off{display:inline}.sndBtn.muted .on{display:none}",
    "#opening .sndBtn{position:absolute;z-index:4;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(env(safe-area-inset-top,0px) + 8dvh)}",
    "#tapGate{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:pointer;",
    "background:radial-gradient(ellipse at 50% 42%,#1d2a52,#05060c 72%);color:#fff;padding:0 16px}",
    "#tapGate .en{font-size:12px;font-weight:800;letter-spacing:.55em;color:#cfe0ff}",
    "#tapGate h1{margin:10px 0 44px;font-size:clamp(34px,10vmin,84px);font-weight:900;font-style:italic;transform:skewX(-6deg);text-shadow:4px 4px 0 rgba(0,0,0,.65)}",
    "#tapGate h1 span{color:#ffd34d}",
    "#tapGate .go{font-size:17px;font-weight:900;letter-spacing:.2em;animation:gateBlink 1.4s ease-in-out infinite}",
    "#tapGate .sub{margin-top:10px;font-size:11px;font-weight:700;color:#9aa6c4}",
    "#tapGate .sndBtn{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(env(safe-area-inset-top,0px) + 14px)}",
    "@keyframes gateBlink{50%{opacity:.35}}"
  ].join("");
  document.head.appendChild(css);
  var sndBtns=[];
  function sndButton(parent,before){
    var b=document.createElement("button");b.type="button";b.className="sndBtn";b.setAttribute("aria-label","音のオン・オフ");b.innerHTML=SPK;
    ["pointerdown","keydown"].forEach(function(ev){b.addEventListener(ev,function(e){e.stopPropagation();});});
    b.addEventListener("click",function(e){e.stopPropagation();audio();setMuted(!muted);});
    parent.insertBefore(b,before||null);sndBtns.push(b);return b;
  }
  sndButton($("menuHead"),$("howBtn")).id="menuSnd";
  sndButton($("opening")).id="pvSnd";
  /* 音量の行の下に、曲だけのオン・オフ */
  var row=document.createElement("div");row.className="optRow";
  row.innerHTML='<span class="lab">音楽</span><div class="seg" id="bgmSeg"><button data-v="1">あり</button><button data-v="0">なし</button></div>';
  $("volSlider").closest(".optRow").insertAdjacentElement("afterend",row);
  var pauseBgm=document.createElement("button");pauseBgm.type="button";pauseBgm.className="ghost";pauseBgm.id="pauseBgmBtn";
  pauseBgm.style.cssText="min-height:32px;padding:6px 12px;font-size:12px";
  $("pauseAudio").appendChild(pauseBgm);
  function setBgm(v){bgmOn=!!v;try{localStorage.setItem("arenaBgm",bgmOn?"1":"0");}catch(e){}safeTick();}
  row.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){setBgm(b.dataset.v==="1");});});
  pauseBgm.addEventListener("click",function(){setBgm(!bgmOn);});
  var uiKey="";
  function syncBgmUI(){
    var m=muted||masterVol<=.01,key=m+"|"+bgmOn;if(key===uiKey)return;uiKey=key;
    sndBtns.forEach(function(b){b.classList.toggle("muted",m);b.setAttribute("aria-pressed",String(m));});
    row.querySelectorAll("button").forEach(function(b){b.classList.toggle("sel",(b.dataset.v==="1")===bgmOn);});
    pauseBgm.textContent=bgmOn?"音楽を切る":"音楽を入れる";
  }
  syncBgmUI();
  var setMuted0=setMuted;setMuted=function(m){setMuted0(m);safeTick();};

  /* キャラやステージを選び始めたら、タイトル曲から選択曲へ */
  $("menu").addEventListener("pointerup",function(e){if(!(e.target.closest&&e.target.closest("#menuHead")))selecting=true;});

  /* ---- タップ開始画面（起動直後のPVは音が出せないため） ---- */
  function closeGate(){if(!gate)return;gate.remove();gate=null;}
  function begin(){
    if(!gate||gate.dataset.go)return;gate.dataset.go="1";
    audio();
    var done=false;
    function play(){
      if(done)return;done=true;
      if(!gate)return;
      closeGate();
      game.viewMode=op.view||game.viewMode;game.matchMode=op.match||game.matchMode;
      startOpening(false);
    }
    var p=AC&&AC.resume&&AC.resume();if(p&&p.then)p.then(play,play);
    setTimeout(play,500);
  }
  gate=document.createElement("div");gate.id="tapGate";gate.setAttribute("role","button");gate.setAttribute("aria-label","タップしてはじめる");
  gate.innerHTML='<div class="en">BATTLE ARENA</div><h1>3Dバトル<span>アリーナ</span></h1><div class="go">タップしてはじめる</div><div class="sub">音楽が流れます</div>';
  $("opening").appendChild(gate); /* PVの層の中に置く */
  sndButton(gate).id="gateSnd";
  gate.addEventListener("pointerdown",function(e){e.stopPropagation();});
  gate.addEventListener("click",function(e){e.stopPropagation();begin();});
  window.addEventListener("keydown",function(e){
    if(!gate)return;if(e.target&&e.target.id==="gateSnd")return;
    e.stopImmediatePropagation();if(e.key!=="Tab"){e.preventDefault();begin();}},true);
  var updateOpening0=updateOpening;updateOpening=function(dt,t){if(!gate)updateOpening0(dt,t);};
  var startOpening0=startOpening;startOpening=function(full){startOpening0(full);safeTick();};
  var endOpening0=endOpening;endOpening=function(){closeGate();var was=game.mode==="opening";endOpening0();if(was)selecting=false;safeTick();};
  var startBattle0=window.startBattle;startBattle=function(){closeGate();selecting=true;return startBattle0.apply(this,arguments);};

  window.__bgm={tracks:T,renderBar:renderBar,level:LEVEL,stageTrack:STAGE_TRACK,
    state:function(){return {track:cur&&cur.id,bar:cur&&cur.i,gate:!!gate,on:bgmOn,muted:muted,ac:AC&&AC.state,gain:base&&base.m.gain.value,pv:!!op.music,mode:game.mode,selecting:selecting};},
    ac:function(){return AC;},bus:function(){return base;}};
})();
