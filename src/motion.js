/* ================= V6 motion =================
   Visual only: nothing here changes positions, hit areas or timings.
   - build per fighter (weight, size, speed) drives cadence, stride and springs
   - legs are solved from foot positions, so planted feet do not skate
   - every joint is a damped spring, so hips lead and hands follow
   - chest, ankles and wrists bend on top of the older key poses */
function motionStyle(ch){
  if(ch._ms)return ch._ms;
  var heavy=clamp((ch.weight-1)/0.85,-0.35,1),fast=clamp((ch.speed-7.4)/2.4,-1,1);
  return ch._ms={heavy:heavy,
    stiff:1-heavy*0.26+fast*0.1,           /* spring speed */
    zeta:0.8-heavy*0.14,                   /* lower = more swing-through */
    stride:(1+fast*0.08-heavy*0.04)*(ch.build==="slim"?1.03:1),
    bob:1+heavy*0.7-fast*0.15,
    land:1+heavy*0.55-fast*0.2,
    width:ch.build==="bulky"?0.1:ch.build==="slim"?-0.01:0.025,
    swing:1+fast*0.15-heavy*0.2,
    roll:0.02+Math.max(0,heavy)*0.09};
}
function legSizes(m){
  if(!m.legLen){
    var ty=m.legR.hip.position.y,l1=Math.abs(m.legR.kn.position.y);
    m.legLen=[l1,Math.max(0.1,m.baseHipsY+ty-l1),ty];
  }
  return m.legLen;
}
/* two-bone leg: foot target relative to the hip joint (z forward, y down) */
function legIK(l1,l2,z,down){
  var d=Math.sqrt(z*z+down*down),max=(l1+l2)*0.9985;
  if(d>max){z*=max/d;down*=max/d;d=max;}
  d=Math.max(d,Math.abs(l1-l2)+0.05);
  var knee=Math.PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
  var a=Math.atan2(z,down)+Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  return [-a,knee];
}
/* one foot through a gait cycle. p 0..1, stance while p<duty */
function footPath(p,duty,half,lift){
  if(p<duty){var u=p/duty;return {z:half*(1-2*u),y:u>0.6?Math.pow((u-0.6)/0.4,2)*0.11:0,
    toe:u<0.18?-0.32*(1-u/0.18):u>0.7?(u-0.7)/0.3*0.65:0};}   /* heel strike, flat, push off */
  var v=(p-duty)/(1-duty),e=v*v*(3-2*v);
  return {z:-half+2*half*e-(v<0.5?Math.sin(v*2*Math.PI)*half*0.32:0),
    y:0.11*Math.pow(1-v,2)+lift*(Math.sin(Math.PI*Math.pow(v,0.72))*0.85+Math.max(0,Math.sin(Math.PI*v*1.7))*0.35),  /* heel kicks up first */
    toe:v<0.45?0.65+Math.sin(v/0.45*Math.PI)*0.35:lerp(0.65,-0.32,(v-0.45)/0.55)};
}
/* walk / run: fills P and returns the phase */
function gaitPose(f,P,dt,run){
  var m=f.model,st=motionStyle(f.ch),L=legSizes(m),l1=L[0],l2=L[1];
  var sinF=Math.sin(f.face),cosF=Math.cos(f.face);
  var vf=f.vel.x*sinF+f.vel.z*cosF,vs=f.vel.x*cosF-f.vel.z*sinF,sp=Math.hypot(vf,vs);
  /* the hips turn to the way of travel; past a right angle it is a back-pedal */
  var ang=Math.atan2(vs,vf),back=1;
  if(Math.abs(ang)>1.75){back=-1;ang=ang>0?ang-Math.PI:ang+Math.PI;}
  ang=clamp(ang,-1.15,1.15);
  var sc=(m.inner?m.inner.scale.x:1)*(f.baseScale||1)||1,local=sp/sc;
  var k=clamp((sp-2.4)/4.2,0,1),ra=clamp(sp/7,0.25,1);       /* 0 walk .. 1 run */
  var duty=lerp(0.62,0.3,k);
  var cycle=clamp(0.62+local*0.3,0.8,2.9)*st.stride*(run.stride||1);
  var half=Math.min(cycle*duty*0.5,(l1+l2)*lerp(0.46,0.6,k));
  cycle=half*2/duty;
  var cad=clamp(local/cycle,0.7,4.2);
  f.gait=((f.gait||0)+dt*cad*back+1)%1;
  var p=f.gait,two=Math.PI*4*(p-duty*0.5);
  /* pelvis: highest over the planted leg when walking, lowest there when running */
  var bob=Math.cos(two)*lerp(0.028,-0.062,k)*st.bob*(0.6+(run.bob||0.05)*7);
  var crouch=lerp(0.035,0.1,k)+Math.max(0,st.heavy)*0.03;
  var hipY=m.baseHipsY-crouch+bob;
  var lean=Math.max(run.lean||0.15,0.3*k)*ra*(back>0?1:-0.4);
  var lift=lerp(0.1,0.3,k)*(run.knee||1);
  var swing=Math.cos(Math.PI*2*p);                           /* + while the right foot leads */
  P.hr[0]=lean*0.45;P.hr[1]=ang-swing*lerp(0.09,0.17,k)*back;
  P.hr[2]=Math.sin(Math.PI*2*(p-duty*0.5))*(st.roll+(run.roll||0)*0.4);
  var legs=[[P.r,0,"fr"],[P.l,0.5,"fl"]],flight=false;
  for(var i=0;i<2;i++){
    var q=footPath((p+legs[i][1])%1,duty,half,lift),pose=legs[i][0];
    var down=hipY+L[2]-q.y;
    var ik=legIK(l1,l2,q.z,Math.max(0.2,down));
    pose[0]=ik[0]-P.hr[0];pose[1]=ik[1];pose[2]=(i?1:-1)*(st.width+0.02*(1-k));
    P[legs[i][2]]=q.toe;
  }
  var armA=(run.arm==null?0.7:run.arm)*st.swing*lerp(0.5,1,k)*ra,sw=swing*back;
  P.t[0]=lean*0.75;P.t[1]=sw*lerp(0.14,0.3,k)*clamp(armA*1.6,0.3,1)-ang*0.72;P.t[2]=-P.hr[2]*0.7;
  P.h[0]=-lean*0.9+Math.cos(two)*0.02*k;P.h[1]=-ang*0.28;
  var el=lerp(-0.35,run.elbow==null?-1.5:Math.min(run.elbow-0.45,-1.1),k);
  P.R=[sw*armA-0.08,0,-0.14-st.width,el-Math.max(0,-sw)*0.45*k,0.15+sw*0.12];
  P.L=[-sw*armA-0.08,0,0.14+st.width,el-Math.max(0,sw)*0.45*k,0.15-sw*0.12];
  /* fighters who carry something in a set way keep it, with a little swing */
  if(run.R)for(var a=0;a<5;a++)P.R[a]=run.R[a]+(a===0?sw*0.12:0);
  if(run.L)for(var b=0;b<5;b++)P.L[b]=run.L[b]-(b===0?sw*0.12:0);
  if(run.flail){P.R[0]+=0.3+Math.sin(p*25)*0.15;P.R[2]=-0.5;P.L[2]=0.5;P.h[1]+=sw*0.15;}
  if(run.stiff){P.R[3]=-0.5;P.L[3]=-0.5;}
  P.hp[0]=hipY-m.baseHipsY;P.hp[1]=0;P.free=1;
}
/* rising, hanging at the top, coming down */
function airPose(f,P,base,run){
  var m=f.model,vy=f.vel.y,up=clamp(vy/9,0,1),dn=clamp(-vy/11,0,1),apex=clamp(1-Math.abs(vy)/6,0,1);
  var take=clamp(1-(f.jumpAge==null?9:f.jumpAge)/0.16,0,1);
  var drift=clamp((f.vel.x*Math.sin(f.face)+f.vel.z*Math.cos(f.face))/8,-1,1);
  var t=performance.now()/1000+f.idx*2.1,w=Math.sin(t*9)*dn;
  keyPose(P,base,{
    hr:[up*0.06-dn*0.1+drift*0.22,base.hr[1]*0.5,0],
    t:[-0.1*up+0.3*apex+0.14*dn+drift*0.1,base.t[1]*0.4,0],
    h:[-0.22*up+0.28*dn,0],
    R:[lerp(lerp(-0.5,-2.5,up),-1.15,dn)-apex*0.3,0,-0.4-0.55*dn-0.2*apex,-0.5-apex*0.7,0.3+w*0.3],
    L:[lerp(lerp(-0.2,0.75,up),-1.35,dn)-apex*0.2,0,0.4+0.6*dn+0.2*apex,-0.65-apex*0.6,0.1-w*0.3],
    r:[-0.35-0.75*up-0.5*apex+0.12*dn+w*0.1,0.55+1.0*up+0.85*apex-0.25*dn,-0.08-0.08*dn],
    l:[0.1+0.25*up-0.6*apex-0.2*dn-w*0.1,0.35+0.35*up+1.15*apex+0.1*dn,0.08+0.08*dn]});
  P.fr=0.45*up+0.3*apex+0.12*dn;P.fl=0.7*up+0.5*apex+0.3*dn;
  if(take>0){ /* the push off: hips, knees and ankles straighten together */
    P.r[0]=lerp(P.r[0],0.05,take);P.r[1]=lerp(P.r[1],0.08,take);P.l[0]=lerp(P.l[0],0.22,take);P.l[1]=lerp(P.l[1],0.2,take);
    P.fr=lerp(P.fr,0.8,take);P.fl=lerp(P.fl,0.85,take);P.t[0]-=0.14*take;
    P.R[0]=lerp(P.R[0],-2.4,take);P.L[0]=lerp(P.L[0],-2.2,take);
  }
  if(dn>0.3&&f.groundBelow<1.6){ /* feet come forward to meet the floor */
    var rd=clamp(1-f.groundBelow/1.6,0,1);
    P.r[0]=lerp(P.r[0],-0.5,rd);P.r[1]=lerp(P.r[1],0.55,rd);P.l[0]=lerp(P.l[0],-0.15,rd);P.l[1]=lerp(P.l[1],0.6,rd);
    P.fr=lerp(P.fr,-0.1,rd);P.fl=lerp(P.fl,0,rd);P.t[0]+=0.15*rd;
  }
}
/* sinking into the floor after a fall; added over whatever the body is doing */
function landOverlay(f,P,dt){
  if(f.landAge==null)return;
  var st=motionStyle(f.ch),dur=(0.2+0.26*f.landK)*st.land;
  f.landAge+=dt;
  if(f.landAge>=dur||!f.grounded){f.landAge=null;return;}
  var u=f.landAge/dur,c=u<0.22?Math.sin(u/0.22*Math.PI/2):Math.pow(1-(u-0.22)/0.78,1.7);
  var moving=clamp(Math.hypot(f.vel.x,f.vel.z)/6,0,1),busy=f.attack?0.3:1;
  var d=c*f.landK*st.land*busy*(1-moving*0.6);
  if(P.free)P.hp[0]-=0.26*d;
  P.r[0]-=0.62*d;P.r[1]+=1.25*d;P.l[0]-=0.5*d;P.l[1]+=1.15*d;
  P.r[2]-=0.1*d;P.l[2]+=0.1*d;P.hr[0]+=0.2*d;
  P.t[0]+=0.42*d;P.h[0]-=0.3*d;
  if(!f.attack){P.R[0]-=0.55*d;P.L[0]-=0.55*d;P.R[2]-=0.35*d;P.L[2]+=0.35*d;P.R[3]-=0.3*d;P.L[3]-=0.3*d;}
}
/* knocked flat, then up through a sit and a knee */
var DOWN_KEYS=[
  {u:0,   x:-1.45,y:-0.74,t:-0.12,h:-0.2, R:[-0.4,0,-1.35,-0.3,0],L:[-0.2,0,1.4,-0.2,0],r:[-0.25,0.35,-0.3],l:[0.05,0.15,0.3]},
  {u:0.36,x:-1.5, y:-0.76,t:0,    h:0,    R:[-0.3,0,-1.2,-0.2,0], L:[-0.2,0,1.25,-0.2,0],r:[-0.1,0.2,-0.25],l:[0.05,0.2,0.25]},
  {u:0.62,x:-0.55,y:-0.6, t:0.55, h:0.15, R:[0.75,0,-0.5,-0.25,0],L:[-0.9,0,0.3,-0.9,0], r:[-1.3,1.7,-0.15], l:[-0.7,1.5,0.2]},
  {u:0.82,x:0.25, y:-0.36,t:0.45, h:-0.25,R:[-0.6,0,-0.35,-0.7,0],L:[-0.8,0,0.3,-0.8,0], r:[-1.35,1.55,-0.12],l:[0.2,1.85,0.1]},
  {u:1,   x:0.05, y:-0.05,t:0.08, h:0,    R:[-0.4,0,-0.2,-0.6,0], L:[-0.4,0,0.2,-0.6,0], r:[-0.2,0.35,-0.06],l:[0.1,0.3,0.06]}];
function downPose(f,P,dt){
  f.downT+=dt;
  var u=f.downT/f.downDur;
  if(u>=1||f.attack||f.chargeT>=0||f.rolling>0||f.guarding||!f.grounded||f.hitstun<=0&&f.moveIn>0.3){f.downT=null;return false;}
  var i=1;while(i<DOWN_KEYS.length-1&&DOWN_KEYS[i].u<u)i++;
  var a=DOWN_KEYS[i-1],b=DOWN_KEYS[i],k=clamp((u-a.u)/(b.u-a.u),0,1);k=k*k*(3-2*k);
  function mx(x,y){return x.map(function(v,j){return lerp(v,y[j],k);});}
  P.hr=[lerp(a.x,b.x,k),0,0];P.hp=[lerp(a.y,b.y,k)*f.model.baseHipsY,0];P.t=[lerp(a.t,b.t,k),0,0];P.h=[lerp(a.h,b.h,k),0];
  P.R=mx(a.R,b.R);P.L=mx(a.L,b.L);P.r=mx(a.r,b.r);P.l=mx(a.l,b.l);
  P.fr=0.3;P.fl=0.2;P.free=1;
  return true;
}
/* watch for landings, knock-downs and the height under the feet */
function motionEvents(f,dt){
  var was=f.mGround;
  f.groundBelow=99;
  if(!f.grounded&&game.stage){
    var g=groundHeightAt(game.stage,f.pos.x,f.pos.z,f.pos.y+0.2);
    if(g.plat)f.groundBelow=f.pos.y-g.y;
  }
  if(f.grounded&&was===false){
    var v=f.mVy||0;
    if(v<-4){f.landAge=0;f.landK=clamp((-v-3)/15,0.18,1);}
    if(f.mTumble&&f.rolling<=0&&!f.dragonForm){f.downT=0;f.downDur=0.62+Math.max(0,motionStyle(f.ch).heavy)*0.2;f.landAge=null;}
    if(f.rolling>0)f.ukemiT=f.rolling;
  }
  if(!f.grounded)f.downT=null;
  if(f.ukemiT>0)f.ukemiT=Math.max(0,f.ukemiT-dt);
  f.mGround=f.grounded;f.mVy=f.vel.y;f.mTumble=!!f.tumble;
}
/* attacks: the hips go first, the trunk after, then elbow and hand */
var seqA=null,seqB=null;
function attackSequence(f,a,base,P){
  var t=a.t;seqA=seqA||newPose();seqB=seqB||newPose();
  var mv=attackPose(f,a,base,P),sy=P.spinY,fx=P.flipX;
  a.t=t+0.028;attackPose(f,a,base,seqA);
  a.t=Math.max(0,t-0.028);attackPose(f,a,base,seqB);
  a.t=t;
  for(var i=0;i<3;i++){P.hr[i]=seqA.hr[i];}
  P.hp[0]=seqA.hp[0];P.hp[1]=seqA.hp[1];
  P.R[3]=seqB.R[3];P.R[4]=seqB.R[4];P.L[3]=seqB.L[3];P.L[4]=seqB.L[4];P.h[0]=seqB.h[0];P.h[1]=seqB.h[1];
  P.spinY=sy;P.flipX=fx;
  /* weight: sit back to load, drive through, settle heavily afterwards */
  var d=a.data,st=Math.max(d.start,0.01),end=st+d.active,ms=motionStyle(f.ch),big=d.big||a.kind==="smash"?1.5:1;
  if(f.grounded&&a.kind!=="cast"){
    var load=t<st?Math.sin(Math.PI*clamp(t/st,0,1))*0.5+0.25*(t/st):0;
    var settle=t>end?Math.sin(Math.PI*clamp((t-end)/Math.max(d.rec,0.05),0,1)):0;
    P.r[1]+=(load*0.34+settle*0.2)*big;P.r[0]-=(load*0.14+settle*0.08)*big;
    P.l[1]+=(load*0.26+settle*0.24)*big;P.l[0]-=(load*0.1+settle*0.1)*big;
    P.r[2]-=ms.width;P.l[2]+=ms.width;
    P.t[0]+=settle*0.09*big*(1+ms.heavy*0.5);P.hp[1]-=load*0.07*big;
  }
  return mv;
}
/* damped springs on every joint */
var SPRING_W={hr:2.1,hp:2.1,t:1.7,h:1.25,R:1.6,L:1.6,r:2.3,l:2.3};
function springPose(f,Q,P,dt,rate){
  var ms=motionStyle(f.ch),V=f.poseV;
  if(!V){V=f.poseV=newPose();POSE_KEYS.forEach(function(k){for(var i=0;i<V[k].length;i++)V[k][i]=0;});V.fr=0;V.fl=0;Q.fr=0;Q.fl=0;}
  var snap=f.poseSnap||!(dt>0),n=Math.max(1,Math.ceil(Math.min(dt,0.05)*240)),h=Math.min(dt,0.05)/n;
  function one(x,v,to,w,z){
    for(var s=0;s<n;s++){v+=(w*w*(to-x)-2*z*w*v)*h;x+=v*h;}
    return [x,v];
  }
  for(var c=0;c<POSE_KEYS.length;c++){
    var key=POSE_KEYS[c],q=Q[key],p=P[key],v=V[key];
    for(var i=0;i<q.length;i++){
      var to=p[i]||0;
      if(snap){q[i]=to;v[i]=0;continue;}
      var w=Math.min(rate*SPRING_W[key]*ms.stiff,95),z=key==="r"||key==="l"||key==="hp"?0.95:ms.zeta;
      if((key==="R"||key==="L")&&i>=3){w*=0.82;z*=0.92;}
      var o=one(q[i],v[i],to,w,z);q[i]=isFinite(o[0])?o[0]:to;v[i]=isFinite(o[1])?o[1]:0;
    }
  }
  ["fr","fl"].forEach(function(k){
    var to=P[k]||0;if(snap){Q[k]=to;V[k]=0;return;}
    var o=one(Q[k]||0,V[k]||0,to,40,0.9);Q[k]=o[0];V[k]=o[1];
  });
}
/* chest, ankles and wrists (absent on the dragon and other odd rigs) */
function applyExtraJoints(f,P,s){
  var m=f.model;
  if(m.chestG){
    m.torsoG.rotation.set(P.t[0]*0.55,s*P.t[1]*0.5,s*P.t[2]*0.55);
    m.chestG.rotation.set(P.t[0]*0.45,s*P.t[1]*0.5,s*P.t[2]*0.45);
  }
  if(m.legR.ft){
    var feet=[[m.legR,P.r,P.fr],[m.legL,P.l,P.fl]];
    for(var i=0;i<2;i++){
      var g=feet[i][0],p=feet[i][1],toe=feet[i][2]||0;
      /* on the floor the sole stays level with it; in the air it only follows partly */
      var level=-(p[0]+p[1]+P.hr[0]+(P.flipX||0));
      var a=f.grounded&&!P.flipX&&Math.abs(P.hr[0])<0.9?level:-(p[1])*0.25;
      g.ft.rotation.x=clamp(a+toe,-0.85,1.1);
    }
  }
  if(m.armR.hd){
    var relax=m.wpnTurn?0:-0.12;
    m.armR.hd.rotation.x=clamp((m.wpnTurn?P.R[4]*0.35:P.R[4]*0.7+relax),-0.9,0.9);
    m.armL.hd.rotation.x=clamp((m.wpnTurn?P.L[4]*0.35:P.L[4]*0.7+relax),-0.9,0.9);
  }
}
/* split the trunk into waist and chest with a smooth two-bone skin */
function addChestBone(torso,move){
  if(!THREE.SkinnedMesh||!THREE.Skeleton||!THREE.Bone)return null;
  var chest=new THREE.Bone();chest.name="Chest";chest.position.y=0.13;
  var meshes=torso.children.filter(function(o){return o.isMesh;});
  torso.add(chest);
  move.forEach(function(o){if(o){o.position.y-=0.13;chest.add(o);}});
  torso.updateWorldMatrix(true,true);
  var skel=new THREE.Skeleton([torso,chest]);
  meshes.forEach(function(o){
    var geo=o.geometry;
    if(!geo.attributes.skinWeight){
      var pos=geo.attributes.position,n=pos.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
      for(var i=0;i<n;i++){var y=pos.getY(i)*o.scale.y+o.position.y,k=clamp((y-0.05)/0.17,0,1);k=k*k*(3-2*k);
        si[i*4+1]=1;sw[i*4]=1-k;sw[i*4+1]=k;}
      geo.setAttribute("skinIndex",new THREE.BufferAttribute(si,4));
      geo.setAttribute("skinWeight",new THREE.BufferAttribute(sw,4));
    }
    var sk=new THREE.SkinnedMesh(geo,o.material);
    sk.name=o.name;sk.position.copy(o.position);sk.quaternion.copy(o.quaternion);sk.scale.copy(o.scale);
    sk.castShadow=o.castShadow;sk.receiveShadow=o.receiveShadow;sk.frustumCulled=false;
    torso.remove(o);torso.add(sk);sk.updateWorldMatrix(true,false);
    sk.bind(skel,sk.matrixWorld);
  });
  return chest;
}
