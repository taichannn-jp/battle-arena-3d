/* ================= 追記: ミラーマッチ（色違い）と CPU の強さ ================= */
var VARIANT_COLORS=[0xe0352b,0x23a84a,0xf2b618,0x8a46d6,0x14b4cc,0xf0589c,0xe9ebf2,0x2b2d36];
function variantColor(base,k){
  var list=VARIANT_COLORS.filter(function(c){
    var dr=(c>>16&255)-(base>>16&255),dg=(c>>8&255)-(base>>8&255),db=(c&255)-(base&255);
    return dr*dr+dg*dg+db*db>100*100;
  });
  return list[(k-1)%list.length];
}
/* 肌と顔はそのまま、服と武器だけを色違いの色へ寄せる */
function tintShader(u){return function(sh){
  sh.uniforms.vTint=u.col;sh.uniforms.vAmt=u.amt;
  sh.fragmentShader="uniform vec3 vTint;\nuniform float vAmt;\n"+sh.fragmentShader.replace("#include <color_fragment>",
    "#include <color_fragment>\n {float vl=dot(diffuseColor.rgb,vec3(0.299,0.587,0.114));diffuseColor.rgb=mix(diffuseColor.rgb,vTint*(vl*1.5+0.14),vAmt);}");
};}
function setVariant(f,k){
  if((f.variant||0)===k)return;
  f.variant=k;
  var col=k?variantColor(f.ch.color,k):null;
  if(k&&!f.tint){
    var u=f.tint={col:{value:new THREE.Color()},amt:{value:0}};
    f.flashMats.forEach(function(m){
      if(m.onBeforeCompile===softSkinShader||(m.userData&&m.userData.skin)||m.color.getHex()===f.ch.skin)return;
      m.onBeforeCompile=tintShader(u);m.customProgramCacheKey=function(){return "variantTint";};m.needsUpdate=true;
    });
  }
  if(f.tint){f.tint.amt.value=k?0.72:0;if(k)f.tint.col.value.setHex(col);}
  f.marker.material.color.setHex(k?col:(f.isPlayer?0x57d8ff:0xff5d5d));
}
/* 同じキャラが複数いる時だけ、2人目以降を色違いにする。対人戦は番号順なので全端末で同じ色になる */
function applyVariants(){
  var seen={};
  game.fighters.slice().sort(function(a,b){return (a.pnum!=null?a.pnum:a.idx)-(b.pnum!=null?b.pnum:b.idx);}).forEach(function(f){
    var k=seen[f.ch.id]||0;seen[f.ch.id]=k+1;setVariant(f,k);
  });
}
function fighterName(f){return f.ch.name+(f.variant?" "+(f.variant+1)+"P":"");}
function plateColor(f){return f.variant?variantColor(f.ch.color,f.variant):f.ch.color;}

/* CPU の強さ: 弱い段階は手を出さない間を作り、強い段階は相手の攻撃を見てから防ぐ */
function cpuLevel(f){return DIFFS[f&&f.aiLv!=null?f.aiLv:game.diff]||DIFFS[2];}
function aiStyle(cpu,inp,dt,st){
  var d=cpuLevel(cpu),ai=cpu.ai;
  if(!ai||cpu.dead||!groundHeightAt(st,cpu.pos.x,cpu.pos.z,cpu.pos.y+0.4).plat)return;
  if(d.act<1){
    if(ai.lull>0){ai.lull-=dt;inp.atkDown=false;inp.special=false;inp.ult=false;}
    else if((inp.atkDown||inp.special||inp.ult)&&Math.random()>d.act){ai.lull=rand(0.5,1.1);inp.atkDown=false;inp.special=false;inp.ult=false;}
  }
  if(d.dodge&&cpu.grounded&&!cpu.attack&&cpu.hitstun<=0){
    var o=aiTarget(cpu,st);
    if(o&&o.attack&&o.attack!==ai.seenAtk&&Math.hypot(o.pos.x-cpu.pos.x,o.pos.z-cpu.pos.z)<3.8&&Math.abs(o.pos.y-cpu.pos.y)<2.5){
      ai.seenAtk=o.attack;
      if(Math.random()<d.dodge){ai.wall=0.3;ai.roll=Math.random()<0.4&&cpu.rollCd<=0;}
    }
    if(ai.wall>0){
      ai.wall-=dt;inp.atkDown=false;inp.special=false;inp.guard=true;
      if(ai.roll){inp.guardPressed=true;var t=inp.mx;inp.mx=-inp.mz;inp.mz=t;ai.roll=false;}
      else{inp.mx=0;inp.mz=0;}
    }
  }
}
