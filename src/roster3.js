/* ================= 追加キャラ第1弾（12体）: 技は部品の組み合わせで定義する ================= */
function splitRows(n,per){var r=Math.max(1,Math.ceil(n/per)),out=[],left=n;for(var i=0;i<r;i++){var c=Math.floor(left/(r-i));out.push(c);left-=c;}return out;}
(function(){
  var K=window.V6,v3=K.v3;
  /* 名前, 短い肩書, 役割, [色,差し色,肌,髪], 武器, 体格, [速さ,重さ,威力,跳躍,復帰,大きさ,間合い], 5段階の表示 */
  function add(id,name,tag,role,col,weapon,build,n,st,desc,o){
    var ch={id:id,name:name,role:role,color:col[0],accent:col[1],skin:col[2],hair:col[3],weapon:weapon,glb:"pack",glbH:1.8,v6:1,
      speed:n[0],weight:n[1],power:n[2],jump:n[3],recovery:n[4],scale:n[5],range:n[6],stats:{速さ:st[0],重さ:st[1],攻撃力:st[2],復帰力:st[3]},specialDesc:desc,kit:o};
    if(build)ch.build=build;CHARS.push(ch);CHAR_TAG[id]=tag;ULT_NAMES[id]=o.ultName;CINE[id]=o.cine;SIDE[id]=o.side;DIR_MOVES[id]=o.dirs;
    if(o.ranged)RANGED[id]=1;
    /* 構えと走り: もとの型を写してから、このキャラの姿勢と技の並びで置き換える */
    var src=PROFILE[o.from],p={},k;for(k in src)p[k]=src[k];
    p.base={};POSE_KEYS.forEach(function(q){p.base[q]=(o.pose[q]||src.base[q]).slice();});
    for(k in o.prof)p[k]=o.prof[k];PROFILE[id]=p;
  }
  add("gen","ゲン","棒術僧","長い棒を回し、間合いの外から突いて払う行脚の僧。",[0xd8722a,0x8a5a30,0xd9a070,0x6a5a50],"staff",null,[7.2,1.12,1.08,11.4,1.05,1.05,2.75],[3,3,3,3],"必殺：旋風棒（回しながら前進する多段）／空中：棒高跳び",
    {from:"raiga",pose:{hr:[0,-.5,0],t:[.06,.2,0],h:[0,.3],R:[-.7,0,-.55,-.9,.9],L:[-.9,0,-.15,-1.1,0]},prof:{br:[1.3,.028],weak:["jabL","staffspin","thrust"],tilt:["spinslash","frontkick"],smash:["staffspin","axekick"],air:["airspin","airthrust","axekick"],dash:"lance",cast:"raise"},
     side:{t:"d",n:"突き抜け棒",m:"lance",v:17,k:.3,dmg:9.4,kb:6.8,rg:2.9},dirs:["backkick","upswing2","lowsweep","staffspin","skyburst","splitlow","backslash"],
     sp:{t:"rush",move:"staffspin",v:9,sec:.6,dmg:2.8,cd:1.4},air:{up:1.12,side:2.5,kind:"spin"},ult:{t:"quakes",n:4,gap:.22,r:3.4,grow:1.4,dmg:4.2,fin:13,col:0xffc46b},ultName:"百八煩悩撃",
     cine:[0x3a1c08,0xffc46b,5,"leaf","orbit",0xe8a84a,20,"staffspin",2,"喝！　煩悩ごと払ってくれる。"]});
  add("vera","ヴェラ","鞭使い","長い鞭で遠くの相手をからめ取り、手元へ引き寄せる。",[0xa81c30,0xffd34d,0xf2cbb0,0x6a0c1c],"whip",null,[8.0,0.9,1.04,11.8,1.08,1.0,3.2],[4,2,3,3],"必殺：茨の鞭（遠くの相手を引き寄せる）／空中：鞭渡り",
    {from:"nox",pose:{hr:[0,-.3,.08],t:[.0,.1,.06],h:[.05,.2],R:[-.35,0,-.6,-.45,.2],L:[-.15,0,.75,-1.5,0],r:[.2,.1,-.02],l:[-.25,.2,.14]},prof:{br:[1.9,.018],weak:["hback","hslash","rise"],tilt:["sweepkick","hslash"],smash:["lance","spinslash"],air:["airspin","airdown","airup"],dash:"thrust",cast:"toss"},
     side:{t:"s",n:"しなり打ち",m:"hslash",o:"bolt",v:30,dmg:7.2,kb:5.6,life:.32,r:1.4,cd:1.1},dirs:["backslash","rise","lowsweep","backslash","skyburst","splitlow","backslash"],
     sp:{t:"pull",move:"thrust",range:10,arc:.55,dmg:7,cd:1.45,col:0xff4a6a},air:{up:1.06,side:8},ult:{t:"nova",r:11,dmg:8,fin:17,col:0xff2a4a},ultName:"紅薔薇の檻",
     cine:[0x2a0610,0xff4a6a,5,"petal","converge",0xff2a4a,26,"hslash",1,"逃がさないわよ。こっちへおいで。"]});
  add("rocco","ロッコ","拳闘士","踏み込みの鋭いボクサー。連打で崩し、拳を叩き込む。",[0xc81e28,0xfff3e0,0xb9764c,0x140c08],"fists","bulky",[8.4,1.18,1.14,11.2,0.92,1.07,2.0],[4,3,4,2],"必殺：高速連打（踏み込みながら打ちまくる）／空中：跳び上げ打ち",
    {from:"rin",pose:{hr:[0,-.45,0],t:[.3,.25,0],h:[-.1,-.2],R:[-1.1,0,-.2,-1.9,0],L:[-1.45,0,.2,-1.7,0],r:[-.35,.45,-.12],l:[.3,.4,.14]},prof:{br:[3.6,.022],weak:["jabL","cross","hook"],tilt:["hook","uppercut"],smash:["cross","uppercut"],air:["airthrust","airup","airdown"],dash:"tackle",cast:"palm"},
     side:{t:"d",n:"踏み込みストレート",m:"cross",v:23,k:.2,dmg:10,kb:7},dirs:["backkick","uppercut","lowsweep","hook","uppercut","splitlow","backslash"],
     sp:{t:"rush",move:"cross",v:11,sec:.55,dmg:2.5,cd:1.35},air:{up:1.04,side:2,kind:"spin"},ult:{t:"flurry",n:11,fin:14,reach:1.9,col:0xff5a3a},ultName:"十二回戦の猛攻",
     cine:[0x3a0808,0xffd34d,1,"spark","burst",0xffd34d,28,"cross",4,"立ってられるか、見せてみな！"]});
  add("kasumi","カスミ","番傘","番傘でふわりと舞い、開いた傘で飛び道具を打ち返す。",[0x4a2470,0xc22a4a,0xf8dfd0,0x1c1420],"parasol",null,[7.4,0.82,1.0,11.6,1.25,0.97,2.6],[3,1,3,5],"必殺：傘開き（飛び道具を返す）／空中：傘でゆっくり滑空",
    {from:"hikari",pose:{hr:[0,.2,0],t:[-.02,-.08,0],h:[.12,-.2],R:[-.55,0,-.15,-1.9,0],L:[-.7,0,-.25,-1.6,0],r:[.04,.08,-.02],l:[-.1,.18,.02]},prof:{br:[1.2,.016],weak:["kesa","hback","thrust"],tilt:["spinslash","rise"],smash:["lance","airspin"],air:["airspin","airthrust","airup"],dash:"spinslash",cast:"raise"},
     side:{t:"s",n:"花吹雪",m:"hslash",o:"star",c:5,sp:.16,v:17,dmg:2.3,kb:2.8,life:.6},dirs:["backslash","raise","lowsweep","backslash","raise","splitlow","backslash"],
     sp:{t:"reflect",move:"thrust",sec:.75,dmg:7.5,cd:1.1},air:{up:.95,side:3,hover:1.3},ult:{t:"rain",n:14,spread:4.5,dmg:5.2,fin:11,o:"star",col:0xff7ac0},ultName:"千本桜傘時雨",
     cine:[0x1c0a30,0xffb0d8,0,"petal","fall",0xff9ac8,30,"airspin",3,"雨には、傘を。あなたには、花を。"]});
  add("hone","ホネ丸","骸骨剣士","百年眠っていた剣士。骨を放り投げ、崩れてはまた立つ。",[0x3a1c4a,0x58ffb0,0xe4dcc4,0xe4dcc4],"saber",null,[7.8,0.84,1.1,12.2,1.1,1.02,2.45],[4,2,3,4],"必殺：骨投げ（山なりに弾ける）／空中：首飛び上がり",
    {from:"shion",pose:{hr:[.1,.35,.1],t:[.24,-.2,.1],h:[-.15,.2],R:[-.15,0,-.5,-.6,-.3],L:[-.1,0,.6,-.4,0],r:[-.3,.5,-.3],l:[.25,.6,.3]},prof:{br:[.9,.045],weak:["hback","kesa","rise"],tilt:["lazyswing","thrust"],smash:["over2","backslash"],air:["airspin","airdown","bellyflop"],dash:"thrust",cast:"toss"},
     side:{t:"d",n:"亡者突き",m:"thrust",v:21,k:.26,dmg:9,kb:6.4},dirs:["backslash","rise","lowsweep","lazyswing","skyburst","splitlow","backslash"],
     sp:{t:"lob",move:"toss",c:3,v:11,vy:6,g:20,dmg:5.4,x:1.8,cd:1.35,col:0xe4dcc4},air:{up:1.16,side:3},ult:{t:"ring",n:12,waves:2,r:3.6,dmg:11,col:0x58ffb0},ultName:"亡者の行軍",
     cine:[0x061a14,0x58ffb0,5,"shard","rise",0xe4dcc4,24,"cleave",1,"カタカタ……まだ眠らせてくれぬのか。"]});
  add("puru","プル","スライム","ぷるぷるの体で跳ね回り、上からのしかかる。軽くはない。",[0x39d6a0,0xfff2a8,0x39d6a0,0x1f9e86],"orbfist","bulky",[6.6,1.38,1.06,13.2,1.15,1.0,1.9],[2,4,3,4],"必殺：のしかかり（跳んで着地の衝撃）／空中：ぷるん跳び（3段ジャンプ）",
    {from:"gaia",pose:{hr:[0,0,0],t:[.02,0,0],h:[.08,0],R:[-.2,0,-.8,-.3,0],L:[-.2,0,.8,-.3,0],r:[0,.6,-.3],l:[0,.6,.3]},prof:{br:[2.8,.07],weak:["jabL","hook","stomp"],tilt:["tackle","bellyflop"],smash:["slam","flop"],air:["bellyflop","airspin","airup"],dash:"bellyflop",cast:"palm"},
     side:{t:"s",n:"ぷるぷる弾",m:"palm",o:"ice",v:15,dmg:7.6,kb:5.4,life:1.2,g:12,vy:3,cd:1.1,r:1.1},dirs:["backkick","uppercut","stomp","bellyflop","skyburst","bellyflop","backkick"],
     sp:{t:"leap",up:13,v:8,r:4,dmg:11,cd:1.5,col:0x39d6a0},air:{up:1.0,side:4},ult:{t:"dive",n:3,r:5.2,dmg:8,fin:13,col:0x7affd0},ultName:"超巨大ぷるぷる落とし",
     cine:[0x063a30,0x7affd0,0,"orb","rise",0x39d6a0,26,"bellyflop",4,"ぷるっ！　ぷるるるるーっ！"]});
  CHARS[CHARS.length-1].maxJumps=3;
  add("gabu","ガブ","鮫の海人","錨を振り回す鮫の海人。投げた錨は戻ってくる。",[0x1c2c4a,0xd86a1c,0x4a7aa0,0x4a7aa0],"anchor","bulky",[5.9,1.62,1.34,10.2,0.9,1.2,2.6],[2,5,5,2],"必殺：錨投げ（行きと帰りで当たる）／空中：潮噴き上がり",
    {from:"volt",pose:{hr:[0,0,0],t:[.34,0,0],h:[-.3,0],R:[.15,0,-.55,-.5,0],L:[-.8,0,.5,-1.0,0],r:[.05,.7,-.35],l:[-.3,.6,.35]},prof:{br:[1.1,.042],weak:["hback","cleave","over2"],tilt:["upswing2","tackle"],smash:["over2","spinslash"],air:["airdown","airspin","bellyflop"],dash:"tackle",cast:"toss"},
     side:{t:"d",n:"噛みつき突進",m:"tackle",v:15,k:.4,dmg:11.8,kb:7.6,cd:1.5,rg:2.3},dirs:["backkick","upswing2","stomp","backslash","upswing2","slam","backkick"],
     sp:{t:"boomerang",move:"toss",v:16,dmg:8.6,cd:1.5,col:0x8a93a6},air:{up:1.08,side:2.5,burst:1},ult:{t:"walls",n:3,v:13,dmg:8,fin:14,col:0x40a0ff},ultName:"大海嘯",
     cine:[0x04203a,0x6ad0ff,2,"shard","stream",0x8ae0ff,30,"cleave",5,"サメの鼻は、獲物を逃がさねえ！"]});
  add("aiko","アイ","狙撃手","遠くから一発で決める狙撃手。撃つまでの隙が弱点。",[0x5a6a38,0xff7a30,0xeebc94,0x3a3020],"rifle",null,[7.0,0.92,1.12,11.2,1.02,0.99,2.0],[3,2,4,3],"必殺：狙撃（構えてから強い一発）／空中：反動撃ち上がり",
    {from:"sera",ranged:1,pose:{hr:[0,-.7,0],t:[.1,.15,0],h:[0,.55],R:[-1.0,0,-.1,-1.35,0],L:[-1.5,0,-.35,-.35,0],r:[-.3,.5,-.1],l:[.35,.45,.1]},prof:{br:[1.0,.01],weak:["thrust","hback","frontkick"],tilt:["sweepkick","thrust"],smash:["bowshot","backslash"],air:["airthrust","airspin","airdown"],dash:"frontkick",cast:"bowshot"},
     side:{t:"s",n:"二点射",m:"bowshot",o:"bolt",c:2,sp:.07,v:32,dmg:4.4,kb:3.8,life:.8,back:6},dirs:["backkick","airup","sweepkick","backkick","skyburst","splitlow","backslash"],
     sp:{t:"snipe",move:"bowshot",wind:.38,v:52,dmg:14,kb:8.6,cd:1.7,col:0x80e0ff},air:{up:1.02,side:-5,shots:2},ult:{t:"beams",n:3,gap:.34,dmg:10,fin:16,v:48,r:1.5,col:0x80e0ff},ultName:"終幕の一射",
     cine:[0x0a1408,0xff7a30,1,"spark","stream",0xffb060,14,"bowshot",0,"風よし。距離よし。……さよなら。"]});
  add("doc","ドクター柊","医者","巨大な注射器で突き、当てた分だけ自分を治す。",[0x2a8a8a,0x58ff9a,0xf1c9a8,0xa8a8b0],"syringe",null,[6.9,1.0,1.02,11.0,1.08,1.02,2.7],[3,3,3,3],"必殺：採血突き（当てると自分の%回復）／空中：注射ロケット",
    {from:"shion",pose:{hr:[0,.1,0],t:[.14,-.06,0],h:[.1,-.1],R:[-.25,0,-.2,-1.4,.3],L:[.25,0,.25,-1.7,0],r:[.05,.12,-.04],l:[-.08,.14,.04]},prof:{br:[1.5,.012],weak:["thrust","rise","hback"],tilt:["lance","frontkick"],smash:["lance","vslash"],air:["airthrust","airup","airdown"],dash:"lance",cast:"thrust"},
     side:{t:"s",n:"投げ注射",m:"toss",o:"ice",c:3,sp:.12,v:27,dmg:3.4,kb:3,life:.7},dirs:["backslash","rise","lowsweep","backslash","airup","splitlow","backslash"],
     sp:{t:"drain",move:"lance",v:18,sec:.24,dmg:9.5,heal:7,cd:1.6,col:0x58ff9a},air:{up:1.14,side:2},ult:{t:"rain",n:12,spread:3.2,dmg:5.6,fin:9,heal:25,o:"ice",col:0x58ff9a},ultName:"緊急大手術",
     cine:[0x06302a,0x9affd0,3,"card","orbit",0xe8fff4,18,"thrust",3,"じっとしていてください。すぐ済みます。"]});
  add("riff","リフ","ギタリスト","音の衝撃波で周りを吹き飛ばすロック少女。",[0x22c8d8,0xe83a8a,0xe9b489,0x201018],"guitar",null,[8.3,0.93,1.07,12.0,1.05,0.98,2.4],[4,2,3,3],"必殺：爆音コード（三連の音波）／空中：アンプジャンプ",
    {from:"kai",pose:{hr:[.05,-.25,-.05],t:[-.08,.1,-.06],h:[.1,.15],R:[-.45,0,-.1,-1.1,-.6],L:[-.85,0,-.1,-1.25,0],r:[.1,.2,-.2],l:[-.2,.15,.25]},prof:{br:[4.2,.03],weak:["hback","upswing2","hslash"],tilt:["sweepkick","cleave"],smash:["over2","upswing2"],air:["airspin","airdown","flipkick"],dash:"cleave",cast:"raise"},
     side:{t:"s",n:"音符弾",m:"hslash",o:"star",c:3,sp:.26,v:18,dmg:3.6,kb:3.6,life:.8},dirs:["backkick","upswing2","lowsweep","backslash","flipkick","slam","backkick"],
     sp:{t:"pulse",move:"hslash",n:3,gap:.14,r:3.2,dmg:4.2,cd:1.4,col:0xff5ab0},air:{up:1.1,side:3.5,burst:1},ult:{t:"quakes",n:6,gap:.16,r:2.8,grow:1.2,dmg:3,fin:14,col:0xff5ab0},ultName:"アンコール爆音",
     cine:[0x2a0428,0x40f0ff,3,"orb","burst",0xff5ab0,28,"cleave",4,"鼓膜の準備はいい？　いくよ！"]});
  add("cosmo","コスモ","飛行士","重力砲を持つ宇宙飛行士。ふわりと長く跳ぶ。",[0xeef0f4,0xf27a1c,0xc3ccd8,0x6a7488],"raygun","bulky",[6.3,1.3,1.12,14.0,1.2,1.1,2.1],[2,4,3,4],"必殺：重力球（ゆっくり進む大きな球）／空中：噴射浮遊",
    {from:"neon",ranged:1,pose:{hr:[0,-.2,0],t:[-.05,.05,0],h:[-.05,.1],R:[-.6,0,-.45,-1.0,0],L:[-.35,0,.7,-.6,0],r:[.15,.25,-.18],l:[-.05,.2,.18]},prof:{br:[.7,.05],weak:["cross","hook","frontkick"],tilt:["palm","stomp"],smash:["recoil","slam"],air:["airspin","airup","airthrust"],dash:"tackle",cast:"palm"},
     side:{t:"s",n:"光子連射",m:"recoil",o:"bolt",c:3,sp:.05,v:26,dmg:3,kb:2.8,life:.9},dirs:["backslash","raise","stomp","backslash","skyburst","splitlow","backslash"],
     sp:{t:"orb",move:"palm",v:6.5,size:.72,dmg:12.5,kb:7.4,life:2.2,cd:1.6,col:0x8a6aff},air:{up:.92,side:3,hover:1.6},ult:{t:"rain",n:9,spread:5.5,dmg:8,fin:13,o:"rock",col:0xff8a3a,x:3.4},ultName:"流星群落下",
     cine:[0x060a24,0xb49aff,2,"rock","fall",0xff8a3a,22,"recoil",5,"こちらコスモ。これより軌道爆撃に入る。"]});
  add("maska","マスカ","覆面レスラー","跳んで組みつく空中殺法のレスラー。投げが重い。",[0x1a5ac8,0xf0b41c,0xc8865c,0x1a5ac8],"fists","bulky",[7.6,1.42,1.24,12.6,0.95,1.14,2.1],[3,4,4,3],"必殺：飛びつき投げ（ガードできない）／空中：旋回上昇",
    {from:"gou",pose:{hr:[0,0,0],t:[.26,0,0],h:[-.25,0],R:[-1.2,0,-.75,-.8,0],L:[-1.2,0,.75,-.8,0],r:[-.15,.65,-.3],l:[-.15,.65,.3]},prof:{br:[2.0,.032],weak:["cross","hook","backkick"],tilt:["flykick","tackle"],smash:["slam","axekick"],air:["bellyflop","flykick","flipkick"],dash:"flykick",cast:"raise"},
     side:{t:"d",n:"ドロップキック",m:"flykick",v:19,k:.32,up:4,dmg:11,kb:7.4,cd:1.3},dirs:["backkick","uppercut","sweepkick","backkick","flipkick","slam","backkick"],
     sp:{t:"grab",move:"pounce",v:15,sec:.34,dmg:13,kb:8,cd:1.7,col:0xf0b41c},air:{up:1.12,side:4,kind:"spin"},ult:{t:"slams",n:4,dmg:6,fin:16,col:0xf0b41c},ultName:"天空覆面落とし",
     cine:[0x08143a,0xffd34d,3,"card","burst",0xffd34d,26,"slam",2,"観客のみんな、目ぇ離すなよ！"]});

  /* ---- 第2弾 ---- */
  add("hagane","ハガネ","鎧武者","大太刀を振り下ろす鎧武者。構えて受けると倍にして返す。",[0x8a1c1c,0xd8b04a,0x3a3440,0x1c1a1e],"odachi","bulky",[5.8,1.66,1.32,10.0,0.86,1.16,2.9],[1,5,5,2],"必殺：受け太刀（構え中に被弾で倍返し）／空中：兜割り上がり",
    {from:"gou",pose:{hr:[0,-.2,0],t:[.1,.1,0],h:[-.05,.1],R:[-1.6,0,-.1,-1.5,0],L:[-1.6,0,.1,-1.5,0],r:[-.45,.5,-.14],l:[.4,.45,.16]},prof:{br:[1.15,.02],weak:["kesa","hslash","over2"],tilt:["iai","upswing2"],smash:["cleave","over2"],air:["airdown","airthrust","airspin"],dash:"iai",cast:"raise"},
     side:{t:"d",n:"一文字",m:"iai",v:18,k:.26,dmg:11.6,kb:7.8,cd:1.5,rg:3},dirs:["backslash","upswing2","lowsweep","backslash","skyburst","slam","backslash"],
     sp:{t:"counter",sec:.85,cd:1.6,col:0xffd34d},air:{up:1.14,side:2},ult:{t:"beams",n:2,gap:.45,dmg:14,fin:20,v:26,r:2.6,col:0xffd34d},ultName:"鬼断ち一閃",
     cine:[0x1c0404,0xffd34d,1,"petal","fall",0xff4040,22,"cleave",1,"一太刀にて、仕る。"]});
  add("tori","ハヤテ","鳥人","翼を持つ空の戦士。何度も羽ばたいて空を支配する。",[0x2a7ac8,0xffc21c,0x3a8ad8,0x1c4a8a],"claws",null,[8.6,0.76,0.98,11.2,1.3,0.98,2.1],[4,1,2,5],"必殺：羽根手裏剣／空中：大羽ばたき（6段ジャンプ）",
    {from:"celes",ranged:1,pose:{hr:[0,0,0],t:[.2,0,0],h:[-.2,0],R:[.45,0,-1.0,-.35,0],L:[.45,0,1.0,-.35,0],r:[-.25,.35,-.08],l:[.1,.3,.1]},prof:{br:[2.6,.026],weak:["clawrake","roundkick","flipkick"],tilt:["flykick","crossclaw"],smash:["pounce","axekick"],air:["airspin","flykick","airup"],dash:"flykick",cast:"toss"},
     side:{t:"d",n:"急降下蹴り",m:"flykick",v:22,k:.26,up:5,dmg:8.6,kb:6},dirs:["backkick","flipkick","sweepkick","backkick","flipkick","splitlow","backkick"],
     sp:{t:"lob",move:"toss",c:5,v:19,vy:1,g:5,dmg:2.6,x:0,cd:1.15,col:0x6ad0ff},air:{up:1.05,side:5},ult:{t:"blinks",n:7,gap:.12,dmg:3.2,fin:13,col:0x6ad0ff},ultName:"神風乱舞",
     cine:[0x08305c,0xffffff,2,"leaf","stream",0xbfe6ff,30,"airspin",5,"空で俺に勝てると思うなよ！"]});
  CHARS[CHARS.length-1].maxJumps=6;
  add("kaeru","ガマ吉","蛙忍者","長い舌で引き寄せ、高く跳ねる蛙の忍び。",[0x3a8a3a,0xd82a2a,0x6ab84a,0x2a6a2a],"kunai",null,[8.8,0.88,0.96,15.0,1.18,0.92,2.0],[5,2,2,5],"必殺：舌伸ばし（相手を引き寄せる）／空中：大跳躍",
    {from:"kage",pose:{hr:[.1,0,0],t:[.55,0,0],h:[-.6,0],R:[-.9,0,-.5,-.8,0],L:[-.9,0,.5,-.8,0],r:[-1.0,1.7,-.45],l:[-1.0,1.7,.45]},prof:{br:[2.2,.05],weak:["jabL","clawrake","frontkick"],tilt:["sweepkick","flipkick"],smash:["pounce","flipkick"],air:["airspin","flipkick","bellyflop"],dash:"pounce",cast:"toss"},
     side:{t:"s",n:"水遁玉",m:"palm",o:"ice",v:21,dmg:7,kb:5.4,life:.9,r:1.2,cd:1.1},dirs:["backkick","flipkick","sweepkick","backkick","flipkick","splitlow","backslash"],
     sp:{t:"pull",move:"palm",range:12,arc:.3,dmg:5.5,cd:1.25,col:0xff6a8a},air:{up:1.25,side:4},ult:{t:"slams",n:5,dmg:4.6,fin:14,col:0x6ab84a},ultName:"大蝦蟇踏み",
     cine:[0x0a2a0a,0xd8ff6a,4,"leaf","rise",0x6ab84a,26,"airspin",2,"ゲロッ、拙者の舌からは逃げられぬ。"]});
  add("pumpkin","パンプ","南瓜農夫","鋤を担いだ南瓜頭の農夫。種を植えて足元を爆ぜさせる。",[0xf27a1c,0x3a6a2a,0xf27a1c,0x3a6a2a],"pitchfork",null,[7.0,1.08,1.1,11.4,1.04,1.04,2.7],[3,3,4,3],"必殺：爆裂かぼちゃ設置（踏むと爆発）／空中：南瓜ロケット",
    {from:"gil",pose:{hr:[0,-.4,0],t:[.16,.18,0],h:[0,.25],R:[-.5,0,-.65,-.7,1.1],L:[-1.0,0,-.3,-.9,0],r:[.1,.4,-.22],l:[-.2,.35,.24]},prof:{br:[1.7,.038],weak:["thrust","hback","lazyswing"],tilt:["lance","cleave"],smash:["upswing2","lance"],air:["airthrust","airdown","bellyflop"],dash:"lance",cast:"plant"},
     side:{t:"d",n:"鋤突撃",m:"lance",v:16,k:.34,dmg:10,kb:7,rg:2.8},dirs:["backslash","upswing2","lowsweep","lazyswing","upswing2","stomp","backslash"],
     sp:{t:"trap",cd:1.3},air:{up:1.12,side:2,burst:1},ult:{t:"ring",n:9,waves:3,r:2.8,dmg:8,col:0xff8a1a},ultName:"大収穫祭",
     cine:[0x1a0a2a,0xff8a1a,5,"orb","burst",0xff8a1a,24,"cleave",1,"ヒヒッ、今年は豊作だぁ！"]});
  add("mummy","ミイラ","包帯王","古い王の亡骸。伸びる包帯で絡め取り、呪いで生気を吸う。",[0xd8cca8,0x40e0c0,0xd8cca8,0xc8b890],"ankh",null,[5.9,1.36,1.16,10.8,1.06,1.06,3.0],[1,4,4,3],"必殺：呪いの手（当てると自分の%回復）／空中：砂嵐上がり",
    {from:"neru",pose:{hr:[0,0,.05],t:[.12,0,.04],h:[.25,.15],R:[-1.55,0,-.12,-.15,0],L:[-1.45,0,.12,-.2,0],r:[.05,.05,-.02],l:[-.05,.08,.02]},prof:{br:[.6,.035],weak:["hback","jabL","lazyswing"],tilt:["tackle","lazyswing"],smash:["slam","cleave"],air:["airthrust","bellyflop","airdown"],dash:"tackle",cast:"thrust"},
     side:{t:"s",n:"包帯縛り",m:"palm",o:"rock",v:18,dmg:8,kb:2.6,life:.7,r:1.2,cd:1.3},dirs:["backslash","raise","sweepkick","lazyswing","skyburst","slam","backslash"],
     sp:{t:"drain",move:"thrust",v:11,sec:.4,dmg:8.5,heal:9,cd:1.6,col:0x40e0c0},air:{up:1.05,side:3,kind:"spin"},ult:{t:"nova",r:13,dmg:10,fin:16,col:0x40e0c0},ultName:"王墓の呪縛",
     cine:[0x14100a,0x40e0c0,5,"spark","converge",0x40e0c0,30,"raise",3,"眠りを妨げた者よ……。"]});
  add("karakuri","ゼンマイ","機巧人形","歯車で動く踊り人形。巻き上げると一気に速く強くなる。",[0xb8862a,0xd83a5a,0xf4e0c8,0xd8b04a],"gearblade",null,[7.4,1.14,1.02,11.6,1.0,0.96,2.35],[3,3,3,3],"必殺：ゼンマイ巻き（加速し次の一撃が強くなる）／空中：回転翼",
    {from:"volt",pose:{hr:[0,.6,0],t:[0,-.3,0],h:[0,-.35],R:[0,0,-1.35,-1.55,0],L:[-.6,0,.2,-1.55,0],r:[0,0,-.05],l:[0,0,.05]},prof:{br:[5.0,.01],weak:["hslash","hback","spinslash"],tilt:["spinslash","roundkick"],smash:["spinslash","cleave"],air:["airspin","airdown","airthrust"],dash:"spinslash",cast:"raise"},
     side:{t:"s",n:"歯車投げ",m:"toss",o:"star",c:2,sp:.12,v:22,dmg:4.6,kb:4,life:1.0},dirs:["backslash","rise","lowsweep","staffspin","skyburst","splitlow","backslash"],
     sp:{t:"buff",sec:4.5,cd:2.4,col:0xffc21c},air:{up:1.1,side:3,hover:.9,kind:"spin"},ult:{t:"flurry",n:14,fin:12,reach:1.6,col:0xffc21c},ultName:"暴走舞踏",
     cine:[0x241404,0xffd36a,3,"gear","orbit",0xd8b04a,22,"airspin",4,"キリキリ……オドリマショウ。"]});
  add("yeti","ドンガ","雪男","氷山のような雪男。地面を叩いて氷柱を走らせる。",[0xe8f2fa,0x5ab0e8,0xe8f2fa,0xc8dcec],"icefists","bulky",[5.4,1.78,1.36,10.6,0.88,1.26,2.3],[1,5,5,2],"必殺：氷河叩き（跳んで着地の衝撃）／空中：雪煙上がり",
    {from:"gaia",pose:{hr:[0,0,0],t:[.48,0,0],h:[-.45,0],R:[-.55,0,-.35,-.25,0],L:[-.55,0,.35,-.25,0],r:[-.5,1.0,-.38],l:[-.5,1.0,.38]},prof:{br:[1.0,.055],weak:["hook","cross","stomp"],tilt:["upswing2","bellyflop"],smash:["slam","stomp"],air:["bellyflop","airdown","airup"],dash:"bellyflop",cast:"raise"},
     side:{t:"s",n:"大雪玉",m:"toss",o:"ice",v:12,dmg:11,kb:7.4,life:1.7,r:1.6,g:7,vy:2,cd:1.5},dirs:["backslash","uppercut","stomp","backkick","skyburst","slam","backslash"],
     sp:{t:"leap",up:9,v:4,r:5,dmg:13,cd:1.7,col:0xbfe6ff},air:{up:1.12,side:2,burst:1},ult:{t:"quakes",n:2,gap:.5,r:5.5,grow:3,dmg:9,fin:18,col:0xbfe6ff},ultName:"大雪崩",
     cine:[0x0a2a4a,0xffffff,2,"shard","fall",0xffffff,34,"slam",2,"ウゴオオオオッ！！"]});
  add("oni","ゴンゾ","赤鬼","金棒を振り回す赤鬼。とにかく一撃が重い。",[0xc8342a,0xf0c24a,0xc8342a,0x1c1418],"kanabo","bulky",[6.2,1.56,1.44,10.4,0.84,1.22,2.75],[2,5,5,1],"必殺：鬼の突進（連続で打ち据える）／空中：金棒振り上げ",
    {from:"tetsu"in PROFILE?"tetsu":"gou",pose:{hr:[0,-.3,0],t:[-.1,.15,0],h:[.05,.2],R:[-2.6,0,-.45,-1.3,0],L:[-.25,0,.65,-.8,0],r:[-.1,.3,-.28],l:[.1,.25,.28]},prof:{br:[1.45,.05],weak:["cleave","hback","hook"],tilt:["upswing2","over2"],smash:["over2","slam"],air:["airdown","airspin","airup"],dash:"cleave",cast:"raise"},
     side:{t:"d",n:"角突き",m:"tackle",v:17,k:.34,dmg:12,kb:8,cd:1.6,rg:2.3},dirs:["backkick","upswing2","stomp","backslash","upswing2","slam","backslash"],
     sp:{t:"rush",move:"over2",v:8,sec:.5,dmg:4.4,cd:1.6},air:{up:1.06,side:2.5,burst:1},ult:{t:"dive",n:1,r:7,dmg:20,fin:24,col:0xff5a2a},ultName:"鬼神大金棒",
     cine:[0x2a0404,0xff8a3a,4,"rock","rise",0x5a2a20,26,"cleave",1,"泣いた子も黙る、鬼の一撃よ！"]});
  add("ran","ラン","鉄扇の舞姫","二枚の鉄扇で舞う。戻る扇と足運びで翻弄する。",[0x0c6a78,0xffd36a,0xf6d2bc,0x14100e],"fans",null,[9.0,0.8,0.97,12.2,1.16,0.97,2.15],[5,1,2,4],"必殺：舞扇（投げた扇が戻る）／空中：扇の上昇気流",
    {from:"hikari",pose:{hr:[0,-.55,0],t:[-.06,.25,-.1],h:[.05,.3],R:[-2.3,0,-.5,-.7,0],L:[-.5,0,.9,-1.0,0],r:[.3,.2,-.02],l:[-.35,.55,.1]},prof:{br:[1.8,.014],weak:["hslash","kesa","roundkick"],tilt:["spinslash","frontkick"],smash:["crossclaw","spinslash"],air:["airspin","flipkick","airup"],dash:"roundkick",cast:"toss"},
     side:{t:"d",n:"胡蝶の舞",m:"spinslash",v:17,k:.34,dmg:8.4,kb:6},dirs:["backslash","airup","lowsweep","backslash","raise","splitlow","backkick"],
     sp:{t:"boomerang",move:"hslash",v:21,dmg:5.6,cd:1.1,col:0xffd36a},air:{up:1.1,side:3,hover:.7},ult:{t:"fanring",n:12,dmg:5,fin:14,col:0x40e0d0},ultName:"天女の羽扇",
     cine:[0x04303a,0xffd36a,0,"petal","orbit",0x40e0d0,28,"airspin",3,"舞の終わりが、勝負の終わり。"]});
  add("shobu","ショウブ","火消し","放水と斧で戦う熱血の火消し。水圧で遠くへ押し出す。",[0x1c2438,0xf0c21c,0xc98e62,0x1a120c],"fireaxe","bulky",[6.7,1.34,1.17,11.0,0.98,1.1,2.55],[2,4,4,3],"必殺：放水（連続で押し出す）／空中：水圧ジャンプ",
    {from:"kai",pose:{hr:[0,-.25,0],t:[.2,.1,0],h:[-.15,.15],R:[-.7,0,-.35,-1.6,-.3],L:[-1.25,0,-.2,-.7,0],r:[-.2,.45,-.2],l:[.2,.3,.22]},prof:{br:[1.6,.034],weak:["vslash","hback","tackle"],tilt:["cleave","tackle"],smash:["vslash","over2"],air:["airdown","airthrust","airup"],dash:"tackle",cast:"recoil"},
     side:{t:"d",n:"突入",m:"tackle",v:16,k:.36,dmg:10.6,kb:7.4,cd:1.4},dirs:["backkick","upswing2","lowsweep","backslash","upswing2","splitlow","backkick"],
     sp:{t:"hose",move:"recoil",n:8,dmg:1.8,cd:1.7,col:0x6ac8ff},air:{up:1.2,side:1,shots:3},ult:{t:"walls",n:5,v:17,dmg:5.5,fin:13,col:0x6ac8ff},ultName:"大放水・纏の陣",
     cine:[0x2a0a04,0xff8a3a,4,"spark","burst",0xff6a1a,32,"cleave",0,"火事と喧嘩は、俺に任せな！"]});
  add("tetsuji","テツジ","鍛冶師","大槌を担ぐ小柄な鍛冶師。打てば火花が弾ける。",[0x6a4a2a,0xff7a22,0xd89c72,0x8a3a18],"sledge","bulky",[6.0,1.54,1.28,9.8,0.9,0.9,2.4],[2,4,5,2],"必殺：火花打ち（衝撃波を三連）／空中：槌の反動上がり",
    {from:"gou",pose:{hr:[0,.3,0],t:[.18,-.15,0],h:[-.1,-.2],R:[-.2,0,-.3,-.25,0],L:[-1.1,0,.2,-1.7,0],r:[0,.35,-.3],l:[0,.35,.3]},prof:{br:[2.4,.036],weak:["hback","upswing2","jabL"],tilt:["stomp","over2"],smash:["over2","upswing2"],air:["airdown","bellyflop","airspin"],dash:"upswing2",cast:"raise"},
     side:{t:"s",n:"焼けた鉄塊",m:"toss",o:"fire",v:15,dmg:10.4,kb:7,life:1.4,g:15,vy:4,x:2,cd:1.4},dirs:["backslash","upswing2","stomp","backslash","upswing2","slam","backslash"],
     sp:{t:"pulse",move:"over2",n:3,gap:.24,r:2.4,dmg:5,cd:1.6,col:0xff7a22},air:{up:1.08,side:3,kind:"spin"},ult:{t:"rain",n:8,spread:3,dmg:9,fin:16,o:"fire",col:0xff7a22,x:3},ultName:"千打ち鍛造",
     cine:[0x1c0a02,0xff9a2a,4,"spark","burst",0xffc21c,36,"slam",2,"鉄は熱いうちに打て、だ！"]});
  add("saboten","サボ","仙人掌銃士","全身トゲだらけの早撃ち。棘を撒き散らす。",[0x3a9a4a,0xe85a8a,0x4aa85a,0x2a6a3a],"revolver",null,[7.2,1.0,1.04,11.6,1.08,1.0,2.0],[3,3,3,3],"必殺：針千本（扇状に撃つ）／空中：棘まき上がり",
    {from:"sera",ranged:1,pose:{hr:[0,0,0],t:[-.1,0,0],h:[.2,0],R:[-.05,0,-.42,-.55,0],L:[-.05,0,.42,-.55,0],r:[0,.05,-.3],l:[0,.05,.3]},prof:{br:[.8,.022],weak:["jabL","thrust","frontkick"],tilt:["sweepkick","frontkick"],smash:["recoil","backslash"],air:["airspin","airthrust","airdown"],dash:"frontkick",cast:"recoil"},
     side:{t:"s",n:"抜き撃ち",m:"recoil",o:"bolt",v:38,dmg:8.4,kb:5.6,life:.6,cd:1.1},dirs:["backkick","airup","sweepkick","backslash","skyburst","splitlow","backkick"],
     sp:{t:"lob",move:"recoil",c:9,v:17,vy:2,g:12,dmg:1.9,x:0,cd:1.3,col:0x9ae05a},air:{up:1.03,side:3,shots:5},ult:{t:"fanring",n:18,dmg:3.6,fin:12,col:0x9ae05a},ultName:"満開・棘吹雪",
     cine:[0x3a1c04,0xffb04a,1,"leaf","burst",0x4aa85a,30,"recoil",0,"砂漠じゃ、早い方が生き残る。"]});

  /* ---- 第3弾 ---- */
  add("rex","レックス","恐竜","小さな暴れ竜。噛みつきと尻尾で暴れ回る。",[0x5a9a2a,0xf0c24a,0x6aaa34,0x3a6a1c],"claws","bulky",[7.7,1.4,1.2,11.8,0.94,1.12,2.2],[3,4,4,2],"必殺：噛みつき連撃（走りながら何度も噛む）／空中：尻尾バネ",
    {from:"alma",pose:{hr:[0,0,0],t:[.6,0,0],h:[-.55,0],R:[-.7,0,-.2,-1.9,0],L:[-.7,0,.2,-1.9,0],r:[-.6,1.1,-.2],l:[.35,.9,.22]},prof:{br:[2.1,.045],weak:["clawrake","hback","tackle"],tilt:["pounce","sweepkick"],smash:["pounce","spinslash"],air:["airspin","bellyflop","flipkick"],dash:"pounce",cast:"palm"},
     side:{t:"d",n:"大口突進",m:"pounce",v:18,k:.32,up:2.5,dmg:11,kb:7.4,cd:1.4},dirs:["backkick","uppercut","sweepkick","backkick","skyburst","slam","backkick"],
     sp:{t:"rush",move:"pounce",v:10,sec:.5,dmg:3.6,cd:1.5},air:{up:1.14,side:3.5,kind:"spin"},ult:{t:"quakes",n:3,gap:.3,r:4,grow:2.2,dmg:6,fin:17,col:0xaaff5a},ultName:"大地轟く咆哮",
     cine:[0x14260a,0xd8ff6a,4,"rock","rise",0x8a6a48,24,"stomp",1,"ガオオオーーッ！"]});
  add("yurei","おゆら","幽霊","足音のない亡霊。すっと消えて背後に現れる。",[0xd8e4f4,0x8a6aff,0xc8d4e8,0x101420],"wisp",null,[7.6,0.74,1.06,11.0,1.3,1.0,2.2],[3,1,3,5],"必殺：神隠れ（消えて相手の背後へ）／空中：浮き上がり（長く漂う）",
    {from:"nox",pose:{hr:[0,0,0],t:[.14,0,0],h:[.3,.1],R:[-1.1,0,-.2,-1.0,0],L:[-1.25,0,.2,-1.0,0],r:[.12,.04,-.01],l:[.18,.06,.01]},prof:{br:[.55,.05],weak:["hslash","jabL","rise"],tilt:["thrust","spinslash"],smash:["crossclaw","slam"],air:["airspin","airthrust","airup"],dash:"thrust",cast:"thrust"},
     side:{t:"s",n:"人魂飛ばし",m:"palm",o:"fire",v:10,dmg:8.6,kb:5.8,life:2,r:1.2,cd:1.3},dirs:["backslash","raise","lowsweep","backslash","raise","splitlow","backslash"],
     sp:{t:"blink",cd:1.5},air:{up:.9,side:4,hover:2.2},ult:{t:"nova",r:10,dmg:12,fin:15,col:0x8a6aff},ultName:"百物語・丑三つ時",
     cine:[0x04040c,0x8a9aff,5,"orb","orbit",0x9ab4ff,22,"raise",3,"うらめしや……。"]});
  add("pen","ペンまる","ペンギン","氷の上を腹で滑る勇敢なペンギン。",[0x1c2a44,0xffb020,0x1c2a44,0x101828],"flippers","bulky",[7.9,0.96,0.98,11.0,1.12,0.86,1.85],[4,2,2,4],"必殺：腹すべり（長く滑って体当たり）／空中：魚ロケット",
    {from:"rin",pose:{hr:[0,0,0],t:[-.04,0,0],h:[.05,0],R:[.1,0,-.7,-.1,0],L:[.1,0,.7,-.1,0],r:[0,.05,-.12],l:[0,.05,.12]},prof:{br:[3.0,.02],weak:["jabL","hook","backkick"],tilt:["tackle","sweepkick"],smash:["bellyflop","slam"],air:["bellyflop","airspin","airdown"],dash:"bellyflop",cast:"toss"},
     side:{t:"s",n:"小魚投げ",m:"toss",o:"ice",c:2,sp:.18,v:19,dmg:4.4,kb:4,life:.9,g:8,vy:3},dirs:["backkick","uppercut","sweepkick","backkick","flipkick","bellyflop","backkick"],
     sp:{t:"rush",move:"bellyflop",v:17,sec:.6,dmg:3,cd:1.5},air:{up:1.2,side:3,burst:1},ult:{t:"walls",n:4,v:15,dmg:6,fin:13,col:0xbfe6ff},ultName:"皇帝の大行進",
     cine:[0x0a2a4a,0xffffff,2,"shard","stream",0xdff2ff,32,"bellyflop",4,"ペンッ！"]});
  add("vamp","ヴラド","吸血鬼","血を吸って生き延びる夜の貴族。",[0x14101c,0xb01030,0xe8dce0,0x0c0a12],"rapier",null,[8.5,0.92,1.05,12.4,1.14,1.05,2.6],[4,2,3,4],"必殺：吸血突き（当てると大きく回復）／空中：蝙蝠翼",
    {from:"shion",pose:{hr:[0,-.6,0],t:[-.08,.15,0],h:[.06,.45],R:[-1.35,0,-.15,-.25,0],L:[.5,0,.35,-1.9,0],r:[-.25,.3,-.06],l:[.3,.2,.12]},prof:{br:[1.25,.014],weak:["thrust","lance","hback"],tilt:["rise","thrust"],smash:["lance","crossclaw"],air:["airthrust","airspin","airdown"],dash:"lance",cast:"raise"},
     side:{t:"d",n:"霧の踏み込み",m:"thrust",v:24,k:.2,dmg:8.6,kb:6.2},dirs:["backslash","rise","lowsweep","backslash","airup","splitlow","backkick"],
     sp:{t:"drain",move:"thrust",v:16,sec:.3,dmg:8,heal:13,cd:1.9,col:0xff2a4a},air:{up:1.1,side:5,hover:.6},ult:{t:"blinks",n:9,gap:.1,dmg:2.4,fin:12,col:0xff2a4a},ultName:"紅月の晩餐",
     cine:[0x14000a,0xff2a4a,5,"petal","rise",0xb01030,28,"thrust",3,"今宵の血は、格別であろうな。"]});
  add("trick","ジョーカ","奇術師","カードと消失術で惑わす舞台の奇術師。",[0x4a1a7a,0xffd34d,0xf2c8a8,0x4a2a10],"cards",null,[7.8,0.9,1.02,11.6,1.1,1.0,2.0],[4,2,3,3],"必殺：瞬間移動マジック／空中：鳩の舞い上がり",
    {from:"mira",ranged:1,pose:{hr:[0,.45,0],t:[-.1,-.2,0],h:[.1,-.3],R:[-.9,0,-.7,-1.3,0],L:[.1,0,.9,-.5,0],r:[.2,.25,-.04],l:[-.2,.1,.2]},prof:{br:[2.0,.02],weak:["hslash","toss","frontkick"],tilt:["hslash","sweepkick"],smash:["crossclaw","raise"],air:["airspin","airup","flipkick"],dash:"spinslash",cast:"toss"},
     side:{t:"s",n:"カード乱舞",m:"toss",o:"star",c:4,sp:.11,v:27,dmg:2.7,kb:2.8,life:.75},dirs:["backkick","raise","sweepkick","staffspin","flipkick","splitlow","backslash"],
     sp:{t:"blink",cd:1.35},air:{up:1.08,side:2,shots:4},ult:{t:"fanring",n:15,dmg:4.2,fin:13,col:0xffd34d},ultName:"グランド・イリュージョン",
     cine:[0x14042a,0xffd34d,3,"card","orbit",0xffffff,34,"toss",4,"種も仕掛けも、ございません。"]});
  add("diver","モグリ","潜水士","重い潜水服と銛撃ち銃。水圧の泡で押し返す。",[0x8a6a3a,0x40c8d8,0x8a6a3a,0x4a3a20],"harpoon","bulky",[5.5,1.7,1.24,9.8,1.02,1.14,2.4],[1,5,4,3],"必殺：泡の壁（ゆっくり進む大きな泡）／空中：浮上",
    {from:"volt",ranged:1,pose:{hr:[0,-.35,0],t:[.12,.1,0],h:[0,.25],R:[-1.3,0,-.25,-.5,0],L:[-.9,0,-.15,-1.3,0],r:[-.1,.3,-.28],l:[.2,.3,.28]},prof:{br:[.75,.045],weak:["hback","hook","stomp"],tilt:["thrust","stomp"],smash:["recoil","over2"],air:["airthrust","airdown","bellyflop"],dash:"tackle",cast:"recoil"},
     side:{t:"s",n:"銛撃ち",m:"recoil",o:"ice",v:34,dmg:10.6,kb:6.6,life:.7,cd:1.45},dirs:["backkick","upswing2","stomp","backslash","upswing2","slam","backslash"],
     sp:{t:"orb",move:"palm",v:4.5,size:1.0,dmg:10,kb:6.8,life:2.6,cd:1.9,col:0x80e8ff},air:{up:.9,side:2,hover:2},ult:{t:"rain",n:10,spread:4,dmg:6.5,fin:14,o:"bomb",col:0x40c8d8,x:3.2},ultName:"深海爆雷",
     cine:[0x02182a,0x60e0ff,2,"orb","rise",0x80e8ff,36,"recoil",5,"ゴボゴボ……（逃がさん）"]});
  add("imp","リリム","小悪魔","三叉槍を持ついたずら小悪魔。爆ぜる火の玉を放る。",[0x6a1a8a,0xff5a8a,0xf0b4a8,0x3a1050],"trident",null,[8.4,0.78,1.08,12.0,1.22,0.9,2.55],[4,1,3,5],"必殺：いたずら爆弾（跳ねて爆ぜる三連）／空中：こうもり羽（4段ジャンプ）",
    {from:"yuna",pose:{hr:[0,.3,.1],t:[.05,-.1,.08],h:[-.05,-.15],R:[-.6,0,-.8,-.6,.5],L:[.35,0,.45,-1.7,0],r:[-.3,.9,-.02],l:[.15,.1,.15]},prof:{br:[3.4,.028],weak:["thrust","frontkick","rise"],tilt:["lance","flipkick"],smash:["upswing2","thrust"],air:["airthrust","airspin","flipkick"],dash:"lance",cast:"toss"},
     side:{t:"d",n:"槍の一刺し",m:"lance",v:20,k:.24,dmg:8.8,kb:6.4,rg:2.8},dirs:["backkick","airup","sweepkick","backslash","skyburst","splitlow","backslash"],
     sp:{t:"lob",move:"toss",c:3,v:9,vy:8,g:24,dmg:6,x:2.2,cd:1.55,col:0xff5a8a},air:{up:1.02,side:4},ult:{t:"dive",n:4,r:3.8,dmg:6,fin:12,col:0xff5a8a},ultName:"地獄の大はしゃぎ",
     cine:[0x20042a,0xff5a8a,5,"spark","burst",0xff8a3a,30,"airspin",2,"きゃははっ！　燃えちゃえ～！"]});
  CHARS[CHARS.length-1].maxJumps=4;
  add("hachi","ハチヒメ","蜂の女王","針を連射し、素早く飛び回る蜂の女王。",[0xf0b41c,0x1c1418,0xf0b41c,0x1c1418],"stinger",null,[9.6,0.72,0.92,11.4,1.24,0.94,2.3],[5,1,2,5],"必殺：毒針連射／空中：羽ばたき（4段ジャンプ）",
    {from:"garu",ranged:1,pose:{hr:[0,0,0],t:[.3,0,0],h:[-.35,0],R:[-.3,0,-.5,-1.2,0],L:[-.3,0,.5,-1.2,0],r:[.45,.7,-.06],l:[.3,.85,.06]},prof:{br:[6.0,.016],weak:["thrust","jabL","roundkick"],tilt:["flykick","thrust"],smash:["lance","axekick"],air:["airthrust","flykick","airspin"],dash:"flykick",cast:"thrust"},
     side:{t:"d",n:"一刺し急襲",m:"lance",v:26,k:.2,dmg:8,kb:5.8},dirs:["backkick","flipkick","sweepkick","backkick","airup","splitlow","backslash"],
     sp:{t:"hose",move:"thrust",n:6,dmg:2,cd:1.45,col:0xffd23f},air:{up:1.0,side:5},ult:{t:"beams",n:7,gap:.12,dmg:4,fin:11,v:40,r:1.1,col:0xffd23f},ultName:"女王の号令",
     cine:[0x2a1c02,0xffd23f,1,"leaf","converge",0xffd23f,30,"thrust",0,"わらわの針、たんと味わうがよい。"]});
  CHARS[CHARS.length-1].maxJumps=4;

  /* CPU同士の対戦(qa15/bal.mjs)で出た偏りの調整: [威力倍率, 重さの加算] */
  var TUNE={cosmo:[1.22,.08],kasumi:[1.2,.12],hone:[1.2,.12],ran:[1.2,.12],pen:[1.2,.1],vera:[1.14,.1],rocco:[1.14,.06],riff:[1.14,.1],kaeru:[1.16,.1],tetsuji:[1.14,0],saboten:[1.16,.08],trick:[1.16,.1],
    puru:[1.09,0],aiko:[1.09,.06],doc:[1.09,.06],tori:[1.1,.08],pumpkin:[1.08,0],karakuri:[1.08,0],imp:[1.09,.08],maska:[.92,-.06],hagane:[.92,-.06]};
  CHARS.forEach(function(c){var t=TUNE[c.id];if(t){c.power=+(c.power*t[0]).toFixed(2);c.weight=+(c.weight+t[1]).toFixed(2);if(c.id==="cosmo"){c.speed=7.3;c.jump=12.4;}}});
  var TUNE2={kasumi:[1.18,.14],riff:[1.18,.12],saboten:[1.18,.1],pen:[1.18,.14],trick:[1.18,.1],aiko:[1.12,.08],doc:[1.05,.06],ran:[1.12,.1],gen:[1.06,0],hagane:[.9,-.08],tori:[.93,0]};
  CHARS.forEach(function(c){var t=TUNE2[c.id];if(t){c.power=+(c.power*t[0]).toFixed(2);c.weight=+(c.weight+t[1]).toFixed(2);c.range=+(c.range+(t[0]>1.1?.2:0)).toFixed(2);}});

  /* ---- 必殺技の部品 ---- */
  function orb(r,c){return orbMesh(r,c,c);}
  function aim(f){var e=nearestOpponent(f);if(e)f.face=Math.atan2(e.pos.x-f.pos.x,e.pos.z-f.pos.z);return e;}
  function rush(f,move,v,sec,data){var fx=Math.sin(f.face),fz=Math.cos(f.face);f.dashT=sec;f.dashX=fx*v;f.dashZ=fz*v;
    data.start=.04;data.active=sec;data.rec=.28;f.attack={kind:"rush",t:0,move:move,hitTimes:{},data:data};SFX.swing();}
  var SP={
    blink:function(f,s,p,opp){doTeleport(f,Math.sin(f.face),Math.cos(f.face),opp,false);},
    counter:function(f,s){f.counterT=s.sec;burst(f.pos.clone().add(v3(0,1.2,0)),s.col,14,3,.4,.34);SFX.guard(0);},
    trap:function(f){K.cast(f,.4,"plant");plantTrap(f);},
    buff:function(f,s){K.cast(f,.45,"raise");f.boostT=s.sec;f.speedT=Math.max(f.speedT,s.sec);shockRing(f.pos.clone(),s.col,3);burst(f.pos.clone().add(v3(0,1,0)),s.col,24,4,.5,.4,2);SFX.heal();},
    hose:function(f,s,p){K.cast(f,.1+s.n*.07,s.move);for(var i=0;i<s.n;i++)(function(i){K.later(f,i*.07,function(){K.shot(f,{a:f.face+Math.sin(i*1.9)*.05,v:21,pitch:f.aimPitch||0,mesh:orb(.3,s.col),color:s.col,life:.5,dmg:s.dmg*p,kb:3.4,key:"sp"+i});noiseHit(.07,.08,1400);});})(i);},
    rush:function(f,s,p){rush(f,s.move,s.v,s.sec,{dmg:s.dmg*p,kb:3.4,kbs:.05,up:.3,range:2.3,arc:1.5,multi:.12});},
    drain:function(f,s,p,opp){var st=game.stage,before=game.fighters.map(function(e){return e.percent;});rush(f,s.move,s.v,s.sec,{dmg:s.dmg*p,kb:6,kbs:.09,up:.4,range:2.8,arc:1.2});
      burst(f.pos.clone().add(v3(0,1,0)),s.col,14,4,.36,.34);
      K.later(f,s.sec+.08,function(){if(game.stage!==st)return;if(game.fighters.some(function(e,i){return e!==f&&e.percent>before[i];})&&f.percent>0){f.percent=Math.max(0,f.percent-s.heal);SFX.heal();updatePlates();}});},
    pull:function(f,s,p){K.cast(f,.45,s.move);var fx=Math.sin(f.face),fz=Math.cos(f.face);
      for(var k=1;k<=7;k++)burst(v3(f.pos.x+fx*k*1.35,f.pos.y+1.2,f.pos.z+fz*k*1.35),s.col,4,1,.25,.22,0);SFX.swing();
      game.fighters.forEach(function(e){if(e===f||e.dead||e.rolling>0||e.invuln>0)return;
        var dx=e.pos.x-f.pos.x,dz=e.pos.z-f.pos.z,d=Math.hypot(dx,dz);
        if(d>s.range||d<.5||Math.abs(e.pos.y-f.pos.y)>3||Math.abs(angDiff(Math.atan2(dx,dz),f.face))>s.arc)return;
        applyHit(f,e,s.dmg*p,Math.min(12,d*1.6),0,.35,{dir:v3(-dx/d,0,-dz/d),color:s.col,reach:true,moveKey:f.ch.id+":sp"});});},
    reflect:function(f,s,p){f.reflectT=s.sec;startAttack(f,"tilt");if(f.attack){f.attack.move=s.move;f.attack.data.dmg=s.dmg*p;}SFX.guard(0);},
    lob:function(f,s,p){K.cast(f,.42,s.move);for(var i=0;i<s.c;i++)K.shot(f,{a:f.face+(i-(s.c-1)/2)*.28,v:s.v+i%2*2,vy:s.vy,grav:s.g,mesh:orb(.24,s.col),color:s.col,life:1.5,dmg:s.dmg*p,kb:5.4,x:s.x,spin:8,key:"sp"+i});SFX.shoot();},
    leap:function(f,s,p){f.vel.y=s.up;f.grounded=false;f.vel.x=Math.sin(f.face)*s.v;f.vel.z=Math.cos(f.face)*s.v;startAttack(f,"air");if(f.attack){f.attack.move="bellyflop";f.attack.data.dmg=6*p;}
      var land=function(n){K.later(f,.08,function(){if(!f.grounded&&n<20)return land(n+1);shockRing(f.pos.clone(),s.col,s.r+.6);burst(f.pos.clone(),s.col,26,6,.45,.4,3);shake=Math.max(shake,.35);
        K.around(f,f.pos.x,f.pos.y,f.pos.z,s.r,1.8,s.dmg*p,6.8,1.1,{big:true,color:s.col});});};K.later(f,.25,function(){land(0);});},
    boomerang:function(f,s,p){K.cast(f,.4,s.move);K.boomerang(f,f.face,s.v,s.dmg*p,6);SFX.swing();},
    snipe:function(f,s,p){f.teleT=s.wind+.05;triggerEnemyCue(f);K.cast(f,s.wind+.3,s.move);var a=f.face;
      K.later(f,s.wind,function(){K.shot(f,{a:f.face,v:s.v,pitch:f.aimPitch||0,mesh:orb(.16,s.col),color:s.col,life:.7,dmg:s.dmg*p,kb:s.kb,kbs:.11,r:.9});burst(f.pos.clone().add(v3(Math.sin(a),1.4,Math.cos(a))),s.col,14,5,.3,.3,0);SFX.shoot();});},
    pulse:function(f,s,p){K.cast(f,.5,s.move);for(var i=0;i<s.n;i++)(function(i){K.later(f,.05+i*s.gap,function(){var R=s.r+i*1.1;shockRing(f.pos.clone(),s.col,R+.4);
      K.around(f,f.pos.x,f.pos.y,f.pos.z,R,2.2,s.dmg*p,i===s.n-1?6.4:2,.5,{color:s.col,key:"sp"+i});noiseHit(.12,.14,500+i*300);});})(i);},
    orb:function(f,s,p){K.cast(f,.5,s.move);K.shot(f,{a:f.face,v:s.v,pitch:f.aimPitch||0,mesh:orb(s.size,s.col),color:s.col,life:s.life,dmg:s.dmg*p,kb:s.kb,r:s.size*2.1});SFX.shoot();},
    grab:function(f,s,p){rush(f,s.move,s.v,s.sec,{dmg:0,kb:0,kbs:0,up:0,range:0,arc:0});f.vel.y=4;f.grounded=false;var done=false;
      for(var i=1;i<=6;i++)K.later(f,i*s.sec/6,function(){if(done)return;var fx=Math.sin(f.face),fz=Math.cos(f.face);
        if(K.around(f,f.pos.x+fx,f.pos.y,f.pos.z+fz,1.7,2.2,s.dmg*p,s.kb,1.1,{big:true,unblockable:true,color:s.col})){done=true;f.dashT=0;f.vel.x*=.2;f.vel.z*=.2;shockRing(f.pos.clone(),s.col,3);shake=Math.max(shake,.4);}});}
  };
  var prevSp=window.v6Special,prevUlt=window.v6Ult;
  window.v6Special=function(f,opp,p){
    var kit=f.ch.kit;if(!kit)return prevSp(f,opp,p);
    if(!f.grounded){
      if(f.recoveryUsed)return;
      f.recoveryUsed=true;f.specialCd=.35;if(f.isPlayer)btnState.spBuf=0;
      var a=kit.air,fx=Math.sin(f.face),fz=Math.cos(f.face),col=f.ch.accent;
      f.vel.y=12.5*f.ch.recovery*(a.up||1);f.vel.x=fx*(a.side==null?3.6:a.side);f.vel.z=fz*(a.side==null?3.6:a.side);f.wingFlapT=.35;
      if(a.hover)f.hoverT=a.hover;
      if(a.shots)for(var i=0;i<a.shots;i++)K.shot(f,{a:f.face+(i-(a.shots-1)/2)*.3,v:26,pitch:-.7,mesh:orb(.15,col),color:col,life:.6,dmg:3.4*p,kb:3,key:"air"+i});
      startAttack(f,a.kind||"air");if(f.attack)f.attack.data.dmg=(a.kind==="spin"?3.6:8)*p;
      shockRing(f.pos.clone(),col,2.6);burst(f.pos.clone().add(v3(0,.5,0)),col,16,4,.4,.34,2);
      if(a.burst)K.around(f,f.pos.x,f.pos.y,f.pos.z,2.6,2,5*p,4.6,.8,{color:col,key:"air"});
      return;
    }
    f.specialCd=kit.sp.cd;SP[kit.sp.t](f,kit.sp,p,opp);
  };
  window.v6Ult=function(f,opp,p){
    var kit=f.ch.kit;if(!kit)return prevUlt(f,opp,p);
    var u=kit.ult,col=u.col,tx=opp?opp.pos.x:f.pos.x+Math.sin(f.face)*6,ty=opp?opp.pos.y:f.pos.y,tz=opp?opp.pos.z:f.pos.z+Math.cos(f.face)*6,i;
    K.cast(f,.6,"raise");
    function hit(x,y,z,r,dmg,kb,o){o=o||{};o.big=true;o.unblockable=true;o.color=o.color||col;return K.around(f,x,y,z,r,4.2,dmg*p,kb,o.up||.62,o);}
    function here(r,dmg,kb,o){return hit(f.pos.x,f.pos.y,f.pos.z,r,dmg,kb,o);}
    function ring(r){shockRing(f.pos.clone(),col,r+.5);burst(f.pos.clone().add(v3(0,.6,0)),col,30,8,.55,.45,3);}
    function each(n,gap,fn){for(var i=0;i<n;i++)(function(i){K.later(f,i*gap,function(){fn(i,i===n-1);});})(i);}
    if(u.t==="blinks"){f.invuln=Math.max(f.invuln,u.n*u.gap+.5);
      each(u.n,u.gap,function(k,last){var e=nearestOpponent(f);if(!e)return;var a=k*2.4,x=e.pos.x+Math.cos(a)*1.7,z=e.pos.z+Math.sin(a)*1.7,g=groundHeightAt(game.stage,x,z,e.pos.y+2);
        burst(f.pos.clone().add(v3(0,1,0)),col,14,5,.35,.34,0);if(g.plat&&Math.hypot(e.pos.x-f.pos.x,e.pos.z-f.pos.z)<14){f.pos.set(x,Math.max(e.pos.y,g.y)+.1,z);f.vel.set(0,2,0);}
        aim(f);hit(e.pos.x,e.pos.y,e.pos.z,1.6,last?u.fin:u.dmg,last?11:1,{key:"u"+k,up:last?.75:.3,kbs:last?.12:.01});});}
    else if(u.t==="fanring"){ring(3);each(2,.3,function(w,last){for(var k=0;k<u.n;k++){var a=f.face+(k+w*.5)/u.n*Math.PI*2;K.shot(f,{a:a,v:16+w*3,mesh:sideMesh("star",col,f.ch),color:col,life:.9,dmg:(last?u.fin:u.dmg)*p,kb:last?9.5:3,spin:12,key:"u"+w+"_"+k});}here(3.4,u.dmg,4,{key:"uc"+w});SFX.shoot();});}
    else if(u.t==="quakes")each(u.n,u.gap,function(k,last){var R=u.r+k*u.grow;ring(R);here(R,last?u.fin:u.dmg,last?11:2,{key:"u"+k,up:last?.7:.85});shake=Math.max(shake,.5);});
    else if(u.t==="nova"){ring(u.r);here(u.r,u.dmg,8,{pull:true,kbs:0,up:.3,key:"uA"});K.later(f,.5,function(){ring(7);if(here(7,u.fin,11.5,{key:"uB"})&&f.percent>0){f.percent=Math.max(0,f.percent-10);updatePlates();}});}
    else if(u.t==="flurry"){f.attack={kind:"flurry",t:0,data:{dmg:0,kb:0,kbs:0,up:0,start:.05,active:u.n*.07,rec:.3,range:0,arc:0},hitTimes:{}};
      each(u.n,.07,function(k,last){aim(f);var x=f.pos.x+Math.sin(f.face)*u.reach,z=f.pos.z+Math.cos(f.face)*u.reach;burst(v3(x,f.pos.y+1.3,z),k%2?col:0xffffff,10,6,.3,.34,0);
        hit(x,f.pos.y,z,3.4,last?u.fin:2.2,last?11.5:1.2,{key:"u"+k,up:last?.75:.25,kbs:last?.13:.01});});}
    else if(u.t==="rain")each(u.n,.09,function(k,last){var x=tx+(k?Math.cos(k*2.4)*u.spread*(.3+k/u.n):0),z=tz+(k?Math.sin(k*2.4)*u.spread*(.3+k/u.n):0);
      spawnProjectile(f,{mesh:sideMesh(u.o,col,f.ch),pos:v3(x,ty+11,z),vel:v3(0,-14,0),grav:16,life:2.2,dmg:(last?u.fin:u.dmg)*p,kb:last?10:6,kbs:.1,color:col,explodeR:u.x||2.8,radius:.9,spin:6,moveKey:f.ch.id+":u"+k});
      if(last&&u.heal&&f.percent>0){f.percent=Math.max(0,f.percent-u.heal);SFX.heal();updatePlates();}});
    else if(u.t==="ring"){ring(u.r*2);each(u.waves,.35,function(w,last){var R=u.r+w*3;for(var k=0;k<u.n;k++){var a=k/u.n*Math.PI*2+w*.3;K.pillar(f,f.pos.x+Math.cos(a)*R,f.pos.y,f.pos.z+Math.sin(a)*R,col,0,0);}here(R+1,u.dmg,last?10.5:3,{key:"u"+w});});}
    else if(u.t==="dive"||u.t==="slams"){f.invuln=Math.max(f.invuln,.5*u.n+.4);
      each(u.n,.5,function(k,last){var e=aim(f);if(e){var dx=e.pos.x-f.pos.x,dz=e.pos.z-f.pos.z,d=Math.hypot(dx,dz),go=Math.min(7,d);if(floorToward(f,dx/(d||1),dz/(d||1),go,go+.5)){f.vel.x=dx/(d||1)*go*2.2;f.vel.z=dz/(d||1)*go*2.2;}}
        f.vel.y=u.t==="dive"?13:10;f.grounded=false;
        K.later(f,.3,function(){f.vel.y=-24;});
        K.later(f,.44,function(){var R=u.t==="dive"?u.r:3.6;ring(R);shake=Math.max(shake,last?.7:.4);here(R,last?u.fin:u.dmg,last?11:2.4,{key:"u"+k,up:last?.7:.9});});});}
    else if(u.t==="walls"||u.t==="beams")each(u.n,u.gap||.3,function(k,last){var e=aim(f);var pitch=e?Math.atan2(e.pos.y-f.pos.y-.2,Math.max(1,Math.hypot(e.pos.x-f.pos.x,e.pos.z-f.pos.z))):0;
      var wide=u.t==="walls",m=new THREE.Mesh(wide?new THREE.BoxGeometry(5.6,2.6,.5):new THREE.CylinderGeometry(.34,.34,4.2,10),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.6,depthWrite:false}));
      var w=new THREE.Group();if(!wide)m.rotation.x=Math.PI/2;w.add(m);
      K.shot(f,{a:f.face,v:u.v,y:1.4,pitch:wide?0:pitch,mesh:w,color:col,life:1.0,dmg:(last?u.fin:u.dmg)*p,kb:last?11:4,r:wide?3:u.r,key:"u"+k});
      ring(3);here(3.2,3,4,{key:"uc"+k});SFX.shoot();});
  };
})();
/* 全員を一度に見て選ぶ一覧 */
(function(){
  var head=$("charGrid").parentNode,btn=document.createElement("button"),box=document.createElement("div");
  btn.id="allBtn";btn.type="button";btn.textContent="一覧";box.id="allBox";
  box.innerHTML='<div class="allHead"><b>キャラクター一覧</b><button type="button" id="allClose">閉じる</button></div><div id="allGrid"></div>';
  document.getElementById("menu").appendChild(btn);document.body.appendChild(box);
  var st=document.createElement("style");
  st.textContent="#allBtn{position:absolute;z-index:6;right:12px;top:calc(env(safe-area-inset-top,0px) + 62px);padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(10,12,20,.6);color:#fff;font:700 13px sans-serif}"+
    "#allBox{position:fixed;inset:0;z-index:60;background:rgba(8,10,18,.96);display:none;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 8px) 8px calc(env(safe-area-inset-bottom,0px) + 8px)}#allBox.open{display:flex}"+
    ".allHead{display:flex;justify-content:space-between;align-items:center;color:#fff;font:14px sans-serif;padding:2px 4px 8px}#allClose{padding:6px 14px;border-radius:999px;border:1px solid #777;background:none;color:#fff}"+
    "#allGrid{overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:5px;align-content:start}"+
    "#allGrid button{border:0;border-left:4px solid var(--cc);background:#1b2030;color:#fff;padding:7px 4px;text-align:left;font:700 13px sans-serif;border-radius:4px}#allGrid small{display:block;font:10px sans-serif;color:#9aa4bc}#allGrid button.sel{background:#ffc533;color:#14100a}#allGrid button.sel small{color:#4a3a10}";
  st.textContent+="@media (orientation:landscape){#allBtn{right:216px}}";
  document.head.appendChild(st);
  function open(){
    var g=$("allGrid"),tiles=$("charGrid").children;g.innerHTML="";
    CHARS.forEach(function(ch,i){var b=document.createElement("button");b.type="button";b.style.setProperty("--cc",hexCss(ch.color));
      var tag=tiles[i]&&tiles[i].querySelector(".tag");b.innerHTML=ch.name+"<small>"+(tag?tag.textContent:CHAR_TAG[ch.id])+"</small>";
      if(i===game.selChar)b.className="sel";
      b.addEventListener("click",function(){box.classList.remove("open");if(tiles[i])tiles[i].click();});g.appendChild(b);});
    box.classList.add("open");
  }
  btn.addEventListener("click",function(){audio();SFX.select();open();});
  $("allClose").addEventListener("click",function(){box.classList.remove("open");});
})();
(function(){var el=document.getElementById("subCount");if(el)el.textContent=CHARS.length+"人のファイター、"+STAGES.length+"つの舞台";})();
