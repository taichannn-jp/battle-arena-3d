/* ================= 追記: 特大ステージ「地下大神殿」（3階層の迷路） ================= */
STAGES.push({id:"temple",name:"地下大神殿",role:"3階建ての巨大な迷宮。階段と回廊で回り込み、上の階から飛びかかる。奈落に注意。"});
var TEMPLE_Y=[0,4.6,9.2];
function buildTemple(g,st){
  st.sky=0x1b1830;st.fog=[70,190];st.killR=68;st.safeR=34;st.launch=1.25;st.respawnY=14;
  var M={floor:mat(0x8b8272,0.95,0,"stone"),up:mat(0x9a8f7a,0.9,0,"stone"),top:mat(0xa9987a,0.85,0,"stone"),
    wall:mat(0x6d665c,0.95,0,"rock"),trim:mat(0x4a4438,0.9,0,"stone"),gold:mat(0xc9a24a,0.45,0.6,"metal")};
  [M.floor,M.up,M.top,M.wall,M.trim].forEach(function(m){m.emissive=m.color.clone();m.emissiveIntensity=0.16;});
  function bx(w,h,d,m,x,y,z){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=true;g.add(o);return o;}
  /* x0..x1, z0..z1 の床。top が上面の高さ */
  function slab(x0,x1,z0,z1,top,m,th){var w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;th=th||0.5;
    bx(w,th,d,m,x,top-th/2,z);plat(st.platforms,x,top,z,w,d,null,0,true);
    if(top>0)bx(w+0.2,0.16,d+0.2,M.trim,x,top-th-0.06,z);}
  function W(x0,x1,z0,z1,lv,h){var w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,y=TEMPLE_Y[lv];
    bx(w,h,d,M.wall,x,y+h/2,z);bx(w+0.24,0.22,d+0.24,M.trim,x,y+h,z);wall(st.walls,x,z,w,d,h,y);}
  /* 10段の階段。(x,z) が下の端、dx,dz が上る向き。長さ11 */
  function stair(x,z,dx,dz,lv,wid){var y=TEMPLE_Y[lv],rise=4.6/10;
    for(var i=0;i<10;i++){var cx=x+dx*(i*1.1+0.55),cz=z+dz*(i*1.1+0.55),top=y+rise*(i+1),w=dx?1.1:wid,d=dz?1.1:wid,th=lv?rise+0.12:top;
      bx(w,th,d,i%2?M.up:M.floor,cx,top-th/2,cz);plat(st.platforms,cx,top,cz,w+(dx?0.04:0),d+(dz?0.04:0),null,0,true);}}

  /* 1階: 92x64。中央の南北に奈落が2つ */
  slab(-46,-9,-32,32,0,M.floor,2.4);slab(9,46,-32,32,0,M.floor,2.4);
  slab(-9,9,-10,10,0,M.floor,2.4);slab(-9,9,-32,-22,0,M.floor,2.4);slab(-9,9,22,32,0,M.floor,2.4);
  slab(-2,2,-22,-10,0,M.trim,0.8);slab(-2,2,10,22,0,M.trim,0.8);
  /* 1階の迷路壁 */
  [[-36,-35,-24,-8],[-36,-35,8,24],[-28,-16,-18,-17],[-28,-16,17,18],[-23,-22,-9,9],[-44,-34,-1,0],
   [35,36,-24,-8],[35,36,8,24],[16,28,-18,-17],[16,28,17,18],[22,23,-9,9],[34,44,0,1],
   [-20,-12,-27,-26],[12,20,26,27],[-5,5,-0.5,0.5]].forEach(function(r){W(r[0],r[1],r[2],r[3],0,3.6);});

  /* 2階: 外周の回廊と中央の渡り廊下。階段の上は開けてある */
  slab(-34,34,-30,-20,4.6,M.up);slab(-34,34,20,30,4.6,M.up);
  slab(-34,-24,-20,20,4.6,M.up);slab(24,34,-20,20,4.6,M.up);
  slab(-24,-8,-4,4,4.6,M.up);slab(8,24,-4,4,4.6,M.up);slab(-8,8,-9,9,4.6,M.up);
  [[-30,-29,-30,-24],[-18,-17,-26,-20],[-6,-5,-30,-24],[6,7,-26,-20],[18,19,-30,-24],
   [-30,-29,24,30],[-18,-17,20,26],[-6,-5,24,30],[6,7,20,26],[18,19,24,30],
   [-34,-28,-11,-10],[-30,-24,10,11],[28,34,-11,-10],[24,30,10,11],[-0.5,0.5,-5,5]].forEach(function(r){W(r[0],r[1],r[2],r[3],1,3.4);});
  /* 1階→2階 の階段（西・東・南・北） */
  stair(-45,13,1,0,0,5);stair(45,-13,-1,0,0,5);stair(-13,15,-1,0,0,4.6);stair(13,-15,1,0,0,4.6);

  /* 3階: 中央の祭壇と東西の塔、それを結ぶ細い橋 */
  slab(-10,10,-8,8,9.2,M.top);
  slab(-34,-22,-10,10,9.2,M.top);slab(22,34,-10,10,9.2,M.top);
  slab(-22,-10,-2,2,9.2,M.top,0.4);slab(10,22,-2,2,9.2,M.top,0.4);
  [[-6,-2,-6,-5],[2,6,5,6],[-30,-26,-1,1],[26,30,-1,1]].forEach(function(r){W(r[0],r[1],r[2],r[3],2,2.6);});
  /* 2階→3階 の階段 */
  stair(-28,22,0,-1,1,5);stair(28,-22,0,1,1,5);stair(0,20,0,-1,1,4);stair(0,-20,0,1,1,4);
  slab(-31,-25,10,11,9.2,M.top);slab(25,31,-11,-10,9.2,M.top);slab(-3,3,8,9,9.2,M.top);slab(-3,3,-9,-8,9.2,M.top);

  /* 柱・金の祭壇・松明 */
  [[-34,-30],[34,-30],[-34,30],[34,30],[-9,-9],[9,9],[-9,9],[9,-9]].forEach(function(p){
    var c=cyl(0.9,1.1,p[0]*p[0]<100?4.2:4.2,0x7a7264,10,0.95);c.position.set(p[0],2.1,p[1]);g.add(c);wall(st.walls,p[0],p[1],1.6,1.6,4.1,0);});
  var altar=new THREE.Mesh(new THREE.OctahedronGeometry(1.1),M.gold);altar.position.set(0,13.2,0);g.add(altar);
  st.torches=[];
  [[-22.5,3.2,0],[22.5,3.2,0],[-12,7.8,-30],[12,7.8,30],[-10,12,8],[10,12,-8],[-40,3,-28],[40,3,28]].forEach(function(p){
    var fl=new THREE.Mesh(new THREE.ConeGeometry(0.28,0.8,8),new THREE.MeshBasicMaterial({color:0xffa23a}));fl.position.set(p[0],p[1],p[2]);g.add(fl);
    var post=bx(0.18,1.2,0.18,M.trim,p[0],p[1]-0.95,p[2]);post.castShadow=false;st.torches.push(fl);});
  for(var i=0;i<14;i++){var a=i/14*Math.PI*2,r=72+((i*37)%20);var col=cyl(3,3.6,34+((i*13)%18),0x2c2840,10,1);col.position.set(Math.cos(a)*r,-4,Math.sin(a)*r);col.castShadow=false;g.add(col);}
  st.spawns=[[-30,0,-4],[30,0,4],[0,4.6,-25],[0,4.6,25],[-40,0,28],[40,0,-28],[-29,9.2,5],[29,9.2,-5]];
  st.templeNav=true;
}
/* ---- CPU の道順: 床の上を2mの升目で結び、段差0.55以下は歩き、下は飛び降りる ---- */
function navBuild(st){
  var S=2,nodes=[],grid={};
  function hit(x,y,z){for(var i=0;i<st.walls.length;i++){var w=st.walls[i];
    if(y>w.baseY+w.h-0.35||y+1.6<w.baseY)continue;if(Math.abs(x-w.x)<w.w/2+0.45&&Math.abs(z-w.z)<w.d/2+0.45)return true;}return false;}
  for(var gx=-23;gx<=22;gx++)for(var gz=-16;gz<=15;gz++){
    var x=gx*S+1,z=gz*S+1,ys=[];
    for(var i=0;i<st.platforms.length;i++){var p=st.platforms[i];
      if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2&&!ys.some(function(y){return Math.abs(y-p.top)<0.3;}))ys.push(p.top);}
    ys.forEach(function(y){if(hit(x,y,z))return;var n={x:x,y:y,z:z,gx:gx,gz:gz,to:[]};nodes.push(n);(grid[gx+","+gz]||(grid[gx+","+gz]=[])).push(n);});
  }
  function walk(a,b){var y=a.y;for(var k=1;k<=5;k++){var x=a.x+(b.x-a.x)*k/5,z=a.z+(b.z-a.z)*k/5,h=groundHeightAt(st,x,z,y);
      if(!h.plat||hit(x,y,z))return false;y=h.y;}return Math.abs(y-b.y)<0.3;}
  nodes.forEach(function(n){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
    (grid[(n.gx+d[0])+","+(n.gz+d[1])]||[]).forEach(function(m){
      if(walk(n,m))n.to.push([m,1]);else if(m.y<n.y-1&&walk(n,m))n.to.push([m,2]);});});});
  return {nodes:nodes,grid:grid,S:S};
}
function navAt(nav,x,y,z){
  var gx=Math.floor(x/nav.S),gz=Math.floor(z/nav.S),best=null,bd=1e9;
  for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++)(nav.grid[(gx+i)+","+(gz+j)]||[]).forEach(function(n){
    var d=Math.hypot(n.x-x,n.z-z)+Math.abs(n.y-y)*3;if(d<bd){bd=d;best=n;}});
  return best;
}
/* 目的地へ向かう次の目印を返す（直接歩ける時は null） */
function navNext(cpu,st,tx,ty,tz){
  var nav=st.nav||(st.nav=navBuild(st)),a=navAt(nav,cpu.pos.x,cpu.pos.y,cpu.pos.z),b=navAt(nav,tx,ty,tz);
  if(!a||!b||a===b)return null;
  var ai=cpu.ai;
  if(ai.navB!==b||!ai.path||ai.path.indexOf(a)<0){
    var prev=new Map([[a,null]]),q=[a];
    for(var h=0;h<q.length&&!prev.has(b);h++){var n=q[h];for(var i=0;i<n.to.length;i++){var m=n.to[i][0];if(!prev.has(m)){prev.set(m,n);q.push(m);}}}
    var path=[];for(var c=prev.has(b)?b:null;c;c=prev.get(c))path.unshift(c);
    ai.path=path.length?path:null;ai.navB=b;
  }
  if(!ai.path)return null;
  var k=ai.path.indexOf(a),n1=ai.path[k+1],n2=ai.path[k+2];
  if(!n1)return null;
  /* 2つ先を狙うのは平らな所だけ（飛び降りや階段の角では1つ先） */
  return n2&&Math.abs(n1.y-a.y)<0.6&&Math.abs(n2.y-n1.y)<0.6&&(n2.x===a.x||n2.z===a.z)?n2:n1;
}
/* 階が違う・壁の向こうの相手は、道順に沿って追う */
function templeSteer(cpu,inp,st){
  if(!st.templeNav||cpu.dead||cpu.hitstun>0||!cpu.grounded||!cpu.ai)return;
  var o=aiTarget(cpu,st);if(!o)return;
  var d=Math.hypot(o.pos.x-cpu.pos.x,o.pos.z-cpu.pos.z),dy=o.pos.y-cpu.pos.y;
  if(Math.abs(dy)<1.6&&d<14&&!losBlocked(st,cpu.pos.x,cpu.pos.z,o.pos.x,o.pos.z,cpu.pos.y))return;
  if(Math.abs(dy)<3&&d<3.5)return;
  var oy=o.grounded?o.pos.y:Math.max(0,groundHeightAt(st,o.pos.x,o.pos.z,o.pos.y+0.4).y);
  var n=navNext(cpu,st,o.pos.x,oy,o.pos.z);if(!n)return;
  var vx=n.x-cpu.pos.x,vz=n.z-cpu.pos.z,l=Math.hypot(vx,vz)||1;
  inp.mx=vx/l;inp.mz=vz/l;inp.jump=false;inp.atkDown=false;inp.special=false;inp.ult=false;inp.guard=false;inp.guardPressed=false;
}
