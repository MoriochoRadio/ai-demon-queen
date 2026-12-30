// 성과 밤의 무대. three.js로 그린 모형 같은 성 하나를 두고, 카메라만 옮겨 다닙니다.
// 전투 규칙의 자리(0~24, 0~12)를 그대로 쓰고, 그믐은 왕좌 옆 원점에 서 있습니다.
(function(G){'use strict';
const CK=G.CK,B=G.Battle,S0=.66,OX=22.9,OZ=6,TAU=Math.PI*2;
const X=x=>(x-OX)*S0,Z=y=>(y-OZ)*S0;
const C={ink:'#12303c',teal:'#2f6068',mist:'#86b0a4',moon:'#f9edcd',navy:'#27324f',stone:'#a9b7bd',stoneD:'#74868f',tile:'#8fa3a8',wine:'#8c2f45',gold:'#d9ab55',wood:'#7a5641',grass:'#4c7a68'};
// ---- 작은 모양 만들기 ----
const col=c=>typeof c==='string'?CK.hex(c):c;
function put(g,geo,c,m,line,sh){geo=geo.index?geo.toNonIndexed():geo;if(m)geo.applyMatrix4(m);const P=geo.attributes.position,q=col(c),b=g.n;for(let i=0;i<P.count;i++)g.vert([P.getX(i),P.getY(i),P.getZ(i)],[0,0],q,null,[line==null?1:line,sh||0,0]);for(let i=0;i<P.count;i+=3)g.tri(b+i,b+i+1,b+i+2);geo.dispose();return g;}
const M4=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx||1,sy||sx||1,sz||sx||1));
const T=THREE,ball=(r,a,b)=>new T.SphereGeometry(r,a||14,b||10),box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,n,o)=>new T.CylinderGeometry(a,b,h,n||12,1,!!o),cone=(r,h,n)=>new T.ConeGeometry(r,h,n||12),cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(r,t,a,n)=>new T.TorusGeometry(r,t,8,n||18,a||TAU);
const mat=(o)=>CK.toon(Object.assign({shade:[.62,.68,.86],line:'#1d2238',soft:.05,edge:.05,rim:.3},o));
function piece(parent,f,o){const g=new CK.Geo();f(g);const h=new THREE.Group(),p=CK.pair(g.build(),o&&o.mat||mat(o),null,h,o&&o.noLine);h.u=p.mesh.material.u;h.mesh=p.mesh;h.line=p.line;if(parent)parent.add(h);return h;}
function raw(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;}
function canvas(w,h,f){const c=raw(w,h,f);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;const mip=!G.CK_PLAIN;t.generateMipmaps=mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.anisotropy=mip?4:1;return t;}
const tint=new THREE.Color(1,1,1);
// 빛에 물드는 평평한 그림
const flat=(map,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:{map:{value:map},amb:CK.light.amb,lamp:{value:new THREE.Vector3()},fire:{value:1},day:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D map;uniform vec3 amb,lamp;uniform float fire,day;varying vec2 u;
 float pool(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
 void main(){vec4 t=texture2D(map,u);vec2 p=vec2(u.x*24.,(1.-u.y)*12.);vec3 c=t.rgb*amb;vec3 w=vec3(1.,.72,.36);
 float in1=step(7.5,p.x)*step(p.x,15.5);
 float L=lamp.x*pool(p,vec2(11.5,1.75),vec2(3.4,1.5))*step(p.y,4.)*in1+lamp.y*pool(p,vec2(11.5,6.),vec2(3.4,1.4))*step(4.,p.y)*step(p.y,8.)*in1+lamp.z*pool(p,vec2(11.5,10.25),vec2(3.4,1.5))*step(8.,p.y)*in1;
 float glow=(lamp.x*pool(p,vec2(15.5,1.75),vec2(3.2,1.6))+lamp.y*pool(p,vec2(15.5,6.),vec2(3.2,1.6))+lamp.z*pool(p,vec2(15.5,10.25),vec2(3.2,1.6)))*step(15.5,p.x);
 float F=fire*pool(p,vec2(3.2,9.2),vec2(3.0,2.4))*step(p.x,7.5);
 c+=t.rgb*w*(L*.95+glow*.45+F*.8)*(1.-day*.7);gl_FragColor=vec4(c,t.a);}`},o));
const floorTex=()=>floorPaint(canvas);
function floorPaint(canvas){const K=56,q=G.CK_PLAIN?40/56:80/56;return canvas(24*K*q,12*K*q,(g)=>{g.scale(q,q);const r=CK.rand(9),R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x*K,y*K,a*K,b*K);};
 R(0,0,24,12,'#6f8a86');R(0,0,7.5,12,C.grass);
 for(let i=0;i<420;i++){const x=r()*7.3,y=r()*12;g.strokeStyle=r()<.5?'#3f6a5b':'#639079';g.lineWidth=2;g.beginPath();g.moveTo(x*K,y*K);g.quadraticCurveTo(x*K+3,y*K-7,x*K+(r()-.5)*10,y*K-12);g.stroke();}
 // 돌길
 for(let l=0;l<3;l++)for(let i=0;i<34;i++){const t=i/33,x=.2+t*7.3,y0=6+(r()-.5)*1.5,y1=B.LY[l],y=y0+(y1-y0)*CK.smooth(.25,.95,t)+(r()-.5)*.7;g.fillStyle=['#9fb1ae','#8ca09f','#b3c1ba'][(r()*3)|0];g.strokeStyle='#57736d';g.lineWidth=2;g.beginPath();g.ellipse(x*K,y*K,(.2+r()*.16)*K,(.15+r()*.1)*K,r()*3,0,7);g.fill();g.stroke();}
 for(let i=0;i<26;i++){const x=r()*7.2,y=r()<.5?r()*1.6:12-r()*1.6;g.fillStyle=['#e8c3cf','#f3e2ad','#c9d7ee'][(r()*3)|0];for(let k=0;k<5;k++){g.beginPath();g.arc(x*K+Math.cos(k*1.257)*4,y*K+Math.sin(k*1.257)*4,3.2,0,7);g.fill();}}
 // 성 안 바닥돌
 const tile=(x0,y0,x1,y1,s,a)=>{for(let y=y0,j=0;y<y1-.01;y+=s,j++)for(let x=x0-(j%2)*s*.5;x<x1;x+=s){const X0=Math.max(x,x0),X1=Math.min(x+s,x1);if(X1-X0<.05)continue;const k=r();g.fillStyle=k<.33?a[0]:k<.66?a[1]:a[2];g.fillRect(X0*K,y*K,(X1-X0)*K-1.5,Math.min(s,y1-y)*K-1.5);if(r()<.1){g.strokeStyle='rgba(30,50,62,.35)';g.lineWidth=1.5;g.beginPath();const a0=(X0+.2)*K,b0=(y+.2)*K;g.moveTo(a0,b0);g.lineTo(a0+9,b0+6);g.lineTo(a0+12,b0+16);g.stroke();}}};
 R(7.5,0,16.5,12,'#465f69');tile(7.5,0,15.5,12,.75,['#768d96','#6d848e','#80969d']);tile(15.5,0,24,12,1,['#93a6a9','#889ca1','#9db0b0']);
 // 복도마다 다른 빛깔 띠: 위 청록, 가운데 자주, 아래 금빛
 const run=(y,c,c2)=>{R(7.5,y-.75,8,1.5,c);R(7.5,y-.75,8,.09,c2);R(7.5,y+.66,8,.09,c2);for(let x=7.9;x<15.3;x+=.8){g.fillStyle=c2;g.save();g.translate(x*K,y*K);g.rotate(Math.PI/4);g.fillRect(-4,-4,8,8);g.restore();}};
 run(B.LY[0],'#3f6f86','#9cc9cf');run(B.LY[1],'#7d3149','#d9ab55');run(B.LY[2],'#5b5a86','#b9b6dd');
 R(15.5,5.1,8.5,1.8,C.wine);R(15.5,5.1,8.5,.12,C.gold);R(15.5,6.78,8.5,.12,C.gold);
 // 왕좌 앞 달무늬
 g.save();g.translate(19.2*K,6*K);g.fillStyle='#a8384f';g.beginPath();g.arc(0,0,2.3*K,0,7);g.fill();g.strokeStyle=C.gold;g.lineWidth=5;g.beginPath();g.arc(0,0,2.12*K,0,7);g.stroke();g.fillStyle='#e9cd8c';g.beginPath();g.arc(0,0,1.25*K,0,7);g.fill();g.fillStyle='#a8384f';g.beginPath();g.arc(.45*K,-.12*K,1.08*K,0,7);g.fill();for(let k=0;k<12;k++){g.save();g.rotate(k*TAU/12);g.fillStyle=C.gold;g.beginPath();g.moveTo(0,-1.98*K);g.lineTo(6,-1.8*K);g.lineTo(0,-1.6*K);g.lineTo(-6,-1.8*K);g.fill();g.restore();}g.restore();
 // 벽 밑 그늘
 g.fillStyle='rgba(16,34,48,.28)';for(const y of [4.5,8.5])g.fillRect(7.5*K,y*K,8*K,.35*K);g.fillRect(7.5*K,0,16.5*K,.4*K);g.fillRect(23.4*K,0,.6*K,12*K);});}
function dayTex(){return canvas(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5b8fb8');q.addColorStop(.36,'#82b3cf');q.addColorStop(.52,'#b4d5dc');q.addColorStop(.60,'#f6ecd2');q.addColorStop(.64,'#b9cdbf');q.addColorStop(1,'#7f9f9d');g.fillStyle=q;g.fillRect(0,0,w,h);const r=CK.rand(9);g.fillStyle='#fffaf0';for(let i=0;i<22;i++){const x=60+r()*(w-120),y=h*(.30+r()*.24),n=3+(r()*4|0),z=3.5+r()*5.5;g.globalAlpha=.5+r()*.3;for(let k=0;k<n;k++){g.beginPath();g.ellipse(x+(k-n/2)*z*1.25,y-(k%2)*z*.3,z*1.15,z*(.55+.2*Math.sin(k*2)),0,0,7);g.fill();}g.fillRect(x-n*z*.72,y,n*z*1.35,z*.35);}g.globalAlpha=1;});}
function skyTex(){return canvas(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0d2432');q.addColorStop(.30,'#173d4a');q.addColorStop(.46,'#3b727a');q.addColorStop(.55,'#8fb7a9');q.addColorStop(.60,'#d9dcbf');q.addColorStop(.63,'#5b8d8d');q.addColorStop(1,'#16323e');g.fillStyle=q;g.fillRect(0,0,w,h);const r=CK.rand(4);for(let i=0;i<260;i++){g.globalAlpha=.25+r()*.7;g.fillStyle='#fff6da';g.beginPath();g.arc(r()*w,r()*h*.45,.4+r()*.9,0,7);g.fill();}g.globalAlpha=1;});}
const glowTex=()=>canvas(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);});
const unitAmb={value:new THREE.Color(1,1,1)};
class Castle{
 constructor(){this.scene=new THREE.Scene();this.t=0;this.day=0;this.lamp=[0,0,0];this.mk();}
 glow(p,x,y,z,s,c,a){const m=new THREE.SpriteMaterial({map:this.gt,color:CK.c3(c),transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}),q=new THREE.Sprite(m);q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q;}
 mk(){const s=this.scene,F=this.field=new THREE.Group();F.scale.setScalar(S0);F.position.set(-OX*S0,0,-OZ*S0);s.add(F);this.gt=glowTex();
  // 하늘과 달
  this.sky=new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.MeshBasicMaterial({map:skyTex(),side:THREE.BackSide,depthWrite:false}));this.sky.renderOrder=-9;s.add(this.sky);
  this.noon=new THREE.Mesh(new THREE.SphereGeometry(59.5,32,20),new THREE.MeshBasicMaterial({map:dayTex(),side:THREE.BackSide,depthWrite:false,transparent:true,opacity:0}));this.noon.renderOrder=-8.5;s.add(this.noon);
  const mt=canvas(256,256,g=>{g.fillStyle=C.moon;g.beginPath();g.arc(128,128,124,0,7);g.fill();g.fillStyle='rgba(222,200,152,.6)';for(const [a,b,r] of [[-.4,-.2,.2],[.35,.3,.15],[.1,-.5,.11],[-.15,.45,.22],[.55,-.15,.09],[.2,-.05,.07]]){g.beginPath();g.arc(128+a*124,128+b*124,r*124,0,7);g.fill();}});
  this.moon=new THREE.Mesh(new THREE.CircleGeometry(5.2,48),new THREE.MeshBasicMaterial({map:mt,transparent:true}));this.moon.position.set(33,11,-16);this.moon.lookAt(-6,3,2);s.add(this.moon);this.halo=this.glow(s,33.5,11,-16.2,26,'#ffe9b8',.5);
  // 땅과 절벽
  this.floor=new THREE.Mesh(new THREE.PlaneGeometry(24,12),flat(floorTex()));this.floor.rotation.x=-Math.PI/2;this.floor.position.set(12,0,6);F.add(this.floor);
  const rock=CK.rand(6);piece(F,g=>{put(g,box(24.6,.7,12.6),'#56707a',M4(12,-.37,6));for(let i=0;i<46;i++){const e=rock(),x=e<.5?rock()*24:(rock()<.5?-.1:24.1),z=e<.5?(rock()<.75?12.1:-.1):rock()*12,h=1+rock()*2.6;put(g,new T.DodecahedronGeometry(1,0),['#4a656f','#405a66','#5a7680'][(rock()*3)|0],M4(x,-.75-h*.42,z,rock()*3,rock()*3,0,.7+rock()*.7,h*.6,.7+rock()*.6));}put(g,cone(9,7,9),'#38525e',M4(12,-4.6,6,Math.PI,0,0,1.25,1,.62));},{shade:[.55,.62,.8]});
  // 벽. 높이는 낮게 해서 안이 들여다보입니다
  const W=piece(F,g=>{const wall=(x,z,w,d,h,c)=>{put(g,box(w,h,d),c||C.stone,M4(x,h/2,z));const n=Math.max(1,Math.round(Math.max(w,d)/.62)),lx=w>=d;for(let i=0;i<n;i+=1){if(i%2)continue;const q=(i+.5)/n-.5;put(g,box(lx?w/n:d*1.12*(w/d),.24,lx?d*1.1:d/n),C.stoneD,M4(x+(lx?q*w:0),h+.12,z+(lx?0:q*d)));}};
   for(const z of [4,8])wall(11.5,z,8,.72,.95);
   wall(15.75,-.18,16.5,.5,3.6);wall(24.25,1.2,.5,3.2,3.9);wall(24.25,10.8,.5,3.2,3.9);put(g,box(.5,1.5,6.6),C.stone,M4(24.25,.75,6));
   wall(15.75,12.2,16.5,.42,.55);wall(3.6,-.15,7.6,.4,.9);wall(3.6,12.15,7.6,.4,.42);
   // 성문 기둥과 앞면 기둥
   for(const z of [0,4,8,12]){put(g,cyl(.42,.5,z===0?3.9:z===12?1.1:1.35,8),C.stone,M4(7.5,(z===0?3.9:z===12?1.1:1.35)/2,z));}
   // 둥근 달창
   put(g,tor(2.55,.24,Math.PI,28),C.stoneD,M4(24.2,1.6,6,0,Math.PI/2,0));put(g,box(.5,.3,5.5),C.stoneD,M4(24.2,1.5,6));
  },{});
  this.gate=piece(F,g=>{for(const z of [3.9,8.1]){put(g,cyl(.5,.6,2.5,10),C.stone,M4(-.1,1.25,z));put(g,cone(.72,1.1,10),C.navy,M4(-.1,3.05,z));}},{});
  // 탑
  piece(F,g=>{const tw=(x,z,r,h,c)=>{put(g,cyl(r,r*1.08,h,14),C.stone,M4(x,h/2-.6,z));put(g,cyl(r*1.18,r*1.05,.4,14),C.stoneD,M4(x,h-.6,z));put(g,cone(r*1.35,r*2.4,14),c||C.navy,M4(x,h-.4+r*1.2,z));put(g,ball(.13),C.gold,M4(x,h-.4+r*2.45,z));};tw(24.6,-.3,1.25,6.6);tw(7.5,-.6,1,4.9,C.wine);tw(16,-.9,.8,5.2);tw(24.8,12.4,1.05,5.2,C.wine);},{});
  // 창의 불빛과 창틀
  piece(F,g=>{for(const x of [9.4,11.5,13.6,18,20.5])put(g,cap(.24,.6),'#ffd98a',M4(x,2.2,.09,0,0,0,1,1,.12),.8,1);for(const [x,y,z] of [[24.2,4.4,.95],[7.4,3,.42],[24.5,3.2,11.35]])put(g,cap(.2,.4),'#ffd98a',M4(x,y,z,0,0,0,1,1,.2),.8,1);for(const [a] of [[0],[.52],[-.52],[1.04],[-1.04]])put(g,cyl(.045,.045,2.5,6),C.gold,M4(24.2,1.6+Math.cos(a)*1.25,6+Math.sin(a)*1.25,a,0,0),.6);},{shade:[.95,.9,.85]});
  // 휘장
  const ban=(x,y,z,ry,c)=>piece(F,g=>{put(g,box(.95,1.9,.05),c,M4(0,-.95,0));put(g,cone(.67,.5,4),c,M4(0,-2.1,0,Math.PI,Math.PI/4,0,1,1,.05));put(g,cyl(.05,.05,1.2,6),C.gold,M4(0,.02,.03,0,0,Math.PI/2));put(g,tor(.24,.055,4.4,16),C.gold,M4(0,-.9,.05,0,0,.95));},{line:'#2a1526'}).position.set(x,y,z)&&0;
  ban(17,3.2,.16,0,C.wine);ban(22.4,3.2,.16,0,C.wine);ban(10.45,3.1,.16,0,C.navy);ban(12.55,3.1,.16,0,C.navy);
  const b2=(z,c)=>{const p=piece(F,g=>{put(g,box(1.1,2.3,.05),c,M4(0,-1.15,0));put(g,tor(.28,.06,4.4,16),C.gold,M4(0,-1.1,.05,0,0,.95));put(g,cyl(.05,.05,1.4,6),C.gold,M4(0,.02,.03,0,0,Math.PI/2));},{line:'#2a1526'});p.position.set(23.95,3.5,z);p.rotation.y=-Math.PI/2;};b2(2.3,C.wine);b2(9.8,C.wine);
  // 왕좌 단과 왕좌, 왕관 받침
  this.stand=piece(F,g=>{put(g,cyl(1.15,1.25,.16,28),'#b9c4c2',M4(21.5,.08,6));put(g,cyl(.32,.42,.62,12),C.navy,M4(21.5,.45,6));put(g,cyl(.44,.36,.14,14),C.gold,M4(21.5,.8,6));},{});
  this.throne=piece(F,g=>{const x=23.55,z=7.5;put(g,box(1.0,.6,1.5),C.navy,M4(x,.3,z));put(g,box(.95,.2,1.3),C.wine,M4(x-.03,.68,z));put(g,box(.24,2.5,1.5),C.navy,M4(x+.42,1.4,z));put(g,box(.1,2.0,1.1),C.wine,M4(x+.28,1.5,z));put(g,tor(.42,.09,4.4,18),C.gold,M4(x+.42,2.95,z,0,-Math.PI/2,.95));for(const d of [-.75,.75]){put(g,box(.95,.18,.2),C.gold,M4(x-.02,1.05,z+d));put(g,box(.2,.5,.2),C.navy,M4(x-.38,.8,z+d));put(g,ball(.16),C.gold,M4(x-.48,1.12,z+d));put(g,ball(.16),C.gold,M4(x+.42,2.72,z+d));}},{});
  // 왕관(지켜야 하는 것)
  this.crown=piece(F,g=>{put(g,cyl(.34,.3,.2,16,true),C.gold,M4(0,.1,0));put(g,cyl(.33,.29,.2,16,true),'#a97634',M4(0,.1,0,0,0,0,.94,1,.94));for(let i=0;i<7;i++){const a=i/7*TAU;put(g,cone(.085,.3,5),C.gold,M4(Math.cos(a)*.33,.32,Math.sin(a)*.33));put(g,ball(.05,8,6),i%2?'#fff3d0':'#c0334f',M4(Math.cos(a)*.34,.49,Math.sin(a)*.34));}},{shade:[.75,.6,.55],line:'#5a3517'});this.crown.position.set(21.5,.9,6);this.crownGlow=this.glow(F,21.5,1.15,6,2.2,'#ffd98a',.35);
  // 몬스터 침대
  piece(F,g=>{put(g,cyl(1.25,1.3,.28,20),'#5a4a7a',M4(22.6,.14,1.35,0,0,0,1,1,.8));put(g,ball(1.12,18,10),'#e6dccb',M4(22.6,.28,1.35,0,0,0,1,.26,.78));for(const [x,z,c] of [[23.3,.9,'#b85a72'],[22.2,.8,'#5f93a0'],[22.9,.72,'#e2b768']])put(g,ball(.42),c,M4(x,.5,z,0,0,0,1,.55,.6));},{});
  // 책 더미, 촛대
  piece(F,g=>{let y=0;for(const [c,r] of [['#8c2f45',.2],['#2f6068',-.3],['#d9ab55',.1],['#4a4a78',.5]]){put(g,box(.7,.16,.5),c,M4(20.2,y+.08,11.2,0,r,0));y+=.16;}for(const [x,z] of [[16.4,.7],[16.4,11.3],[23.5,4.3]]){put(g,cyl(.06,.2,1.5,8),C.gold,M4(x,.75,z));put(g,cyl(.24,.1,.12,10),C.gold,M4(x,1.52,z));put(g,cyl(.09,.09,.34,8),'#f7efdd',M4(x,1.74,z));}},{});
  this.candles=[[16.4,.7],[16.4,11.3],[23.5,4.3]].map(([x,z])=>[this.flame(F,x,1.98,z,.5),this.glow(F,x,2.05,z,1.9,'#ffc46a',.5)]);
  // 등불 셋(복도)
  this.lamps=B.LY.map((z,i)=>{const g0=new THREE.Group();g0.position.set(B.LX,0,z-(i===0?1.35:1.1));F.add(g0);piece(g0,g=>{put(g,cyl(.05,.08,1.25,8),C.navy,M4(0,.62,0));put(g,box(.36,.06,.36),C.navy,M4(0,1.27,0));put(g,box(.3,.4,.3),'#e8e0c6',M4(0,1.5,0),.7);put(g,cone(.34,.26,4),C.navy,M4(0,1.83,0,0,Math.PI/4,0));},{});const f=this.flame(g0,0,1.5,.17,.6),q=this.glow(g0,0,1.5,.1,3.4,'#ffbe5e',0);return[f,q];});
  // 모닥불
  piece(F,g=>{for(let i=0;i<5;i++){const a=i*TAU/5;put(g,cyl(.09,.09,1,7),C.wood,M4(3.2+Math.cos(a)*.18,.22,9.2+Math.sin(a)*.18,Math.sin(a)*1.1,0,-Math.cos(a)*1.1));}for(let i=0;i<9;i++){const a=i*TAU/9;put(g,ball(.16,8,6),'#8fa3a8',M4(3.2+Math.cos(a)*.66,.08,9.2+Math.sin(a)*.66));}},{});this.fire=[this.flame(F,3.2,.5,9.2,1.35),this.glow(F,3.2,.7,9.2,5,'#ff9d4a',.55)];this.fire[1].material.depthTest=false; /* 땅에 잘려 줄이 생기지 않게 */
  // 나무와 덤불
  piece(F,g=>{for(const [x,z,q] of [[1.6,.9,1],[4.6,.7,.8]]){put(g,cyl(.13,.2,1.1*q,7),C.wood,M4(x,.5*q,z));put(g,ball(.85*q),'#3e6f68',M4(x,1.5*q,z,0,0,0,1,1.05,1));put(g,ball(.55*q),'#4d8478',M4(x+.4*q,1.15*q,z+.3*q));put(g,ball(.5*q),'#356059',M4(x-.45*q,1.2*q,z+.2*q));}for(const [x,z] of [[6.6,.6],[.8,2.6],[.7,9.9],[5.2,11.6],[6.5,11.5],[1.3,11.5]])put(g,ball(.42),'#457a6c',M4(x,.2,z,0,0,0,1.2,.8,1));},{});
 }
 flame(p,x,y,z,s){const h=piece(p,g=>{put(g,new T.LatheGeometry([[0,-.22],[.13,-.16],[.17,-.02],[.12,.12],[.05,.26],[0,.36]].map(a=>new T.Vector2(a[0],a[1])),10),'#ff9a3c',null,.7,1);put(g,new T.LatheGeometry([[0,-.18],[.08,-.13],[.1,-.02],[.05,.1],[0,.18]].map(a=>new T.Vector2(a[0],a[1])),8),'#fff0b0',M4(0,-.01,.09),0,1);},{line:'#a03a1e',shade:[1,1,1],rim:0});h.position.set(x,y,z);h.scale.setScalar(s);h.s=s;h.ph=x*3+z;return h;}
 // day 0 밤, 1 낮. lamps 0~1 셋
 update(dt,o){this.t+=dt;const t=this.t,d=this.day+=((o.day||0)-this.day)*(1-Math.exp(-dt*2.2));
  const wob=(f,k)=>{f.scale.set(f.s*k*(1+.06*Math.sin(t*9+f.ph)),f.s*k*(1+.16*Math.sin(t*12+f.ph)+.07*Math.sin(t*19+f.ph)),f.s*k);f.rotation.z=.09*Math.sin(t*6+f.ph);f.visible=k>.03;};
  for(let i=0;i<3;i++){const v=this.lamp[i]+=((o.lamp?o.lamp[i]:0)-this.lamp[i])*(1-Math.exp(-dt*7));wob(this.lamps[i][0],v);this.lamps[i][1].material.opacity=.75*v*(1-.6*d);}
  this.floor.material.uniforms.lamp.value.set(...this.lamp);this.floor.material.uniforms.day.value=d;this.floor.material.uniforms.fire.value=.92+.08*Math.sin(t*8)+.05*Math.sin(t*13);
  wob(this.fire[0],1);this.fire[1].material.opacity=(.5+.08*Math.sin(t*10))*(1-.6*d);for(const c of this.candles){wob(c[0],1);c[1].material.opacity=.42*(1-.6*d);}
  this.crown.position.y=.92+.05*Math.sin(t*1.6);this.crown.rotation.y=t*.5;this.crown.visible=!o.crownOff;this.stand.visible=!o.standOff;this.crownGlow.material.opacity=o.crownOff?0:.32+.1*Math.sin(t*2);
  const a=CK.light.amb.value;a.setRGB(.78+.22*d,.86+.14*d,1.01-.02*d);const w=this.dreamy=(this.dreamy||0)+((o.dream||0)-(this.dreamy||0))*(1-Math.exp(-dt*3));a.lerp(new THREE.Color(.98,.80,1.12),.55*w);unitAmb.value.setRGB(1.02,1.03,1.10-.10*d).lerp(new THREE.Color(1.08,.94,1.2),.6*w);CK.light.rim.value.setRGB(.8+.2*d,.95,1.1-.2*d);
  this.noon.material.opacity=d;this.noon.visible=d>.01;this.moon.material.opacity=1-.86*d;this.halo.material.opacity=.5*(1-.8*d);}
}
G.Castle={unitAmb,floorCanvas:()=>floorPaint(raw),Castle,piece,put,M4,ball,box,cyl,cone,cap,tor,mat,X,Z,S0,OX,OZ,C,canvas};
})(typeof globalThis!=='undefined'?globalThis:self);
