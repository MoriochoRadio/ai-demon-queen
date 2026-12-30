// 보여 주기: 성 하나, 그믐 하나, 전투 하나. 화면(ui.js)이 시키는 대로 카메라와 배우를 움직입니다.
(function(G){'use strict';
const CK=G.CK,B=G.Battle,K=G.Castle,T=THREE,{clamp,mix}=CK,S0=K.S0,V=(x,y,z)=>new T.Vector3(x,y,z),W=(x,y,h)=>V(K.X(x),(h||0)*S0,K.Z(y));
const PX=18.7,YAW=-Math.PI/3,ORD=['앞뜰','위 복도','가운데 복도','아래 복도','왕좌 앞'];
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
class Show{
 constructor(canvas,over,renderer){this.cv=canvas;this.ov=over;this.g2=over&&over.getContext('2d');
  const r=this.r=renderer||new T.WebGLRenderer({canvas,antialias:true,stencil:true,powerPreference:'high-performance'});r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=false;r.setScissorTest(false);
  this.castle=new K.Castle();this.scene=this.castle.scene;this.P=new CK.Person(CK.GEUMEUM);this.m=new CK.Motion(this.P);this.scene.add(this.P.group);this.m.place(0,0,YAW);this.m.pose='crossed';this.m.mood='haughty';
  this.cam=new T.PerspectiveCamera(30,1,.05,140);this.cam2=new T.PerspectiveCamera(20,1,.05,140);this.cur=null;this.view={k:'title'};this.free=null;this.inset=null;this.day=0;this.cr=[];this.S=null;this.pops=[];this.fx=[];this.bub=[];this.t=0;this.shake=0;this.lampShown=[0,0,0];this.crownOff=false;this.fxg=new T.Group();this.castle.field.add(this.fxg);this.runners=[];this.slow=0;this.low=false;
  this.home=null;}
 size(w,h,dpr){this.w=w;this.h=h;this.dpr=dpr;this.r.setPixelRatio(dpr);this.r.setSize(w,h,false);if(this.ov){this.ov.width=w*dpr;this.ov.height=h*dpr;}CK.light.res.value.set(w*dpr,h*dpr);}
 // ---- 카메라 ----
 // 볼 것들의 점이 자유로운 자리(free)에 꼭 맞게 들어오도록 거리와 화면 밀기를 정함
 aim(view){const f=this.free||{x:0,y:0,w:this.w,h:this.h},asp=this.w/this.h,o={fov:30};const k=view.k;let dir,at,pts,up=V(0,1,0),roll=0;
  if(k==='battle'||k==='title'||k==='moment'){const land=f.w>f.h*1.12;at=W(12,6);dir=land?V(-.10,1.02,.92):V(-1.0,1.12,.0);if(k==='title')dir=land?V(-.62,.52,.92):V(-1,.62,.42);dir.normalize();o.fov=land?28:34;pts=[];const hh=land?1.5:1.2;for(const x of [k==='title'?-.5:.2,24])for(const y of [.2,11.9])pts.push(W(x,y),W(x,y,x>1||k==='title'?hh:0));if(land)pts.push(W(20,.2,3.3),W(8,.2,3.0));else pts.push(W(24,2,3.2),W(24,10,3.2));if(k==='title')pts.push(W(24.6,-.3,8.6),W(7.5,-.6,7));}
  else if(k==='her'){const s=view.h||.92;at=V(0,1.79-s/2,0);const a=YAW+(view.a||.10);dir=V(Math.sin(a),view.up==null?.10:view.up,Math.cos(a)).normalize();o.fov=26;pts=[V(0,at.y+s/2,0),V(0,at.y-s/2,0)];const q=V(Math.cos(a),0,-Math.sin(a));pts.push(at.clone().addScaledVector(q,.30),at.clone().addScaledVector(q,-.30));}
  else if(k==='pet'){const c=this.cr.find(c=>c.kind===view.kind);at=c?W(c.x,c.z,.7):W(20,9,.7);dir=(f.w>f.h?V(-.62,.30,.72):V(.10,.36,.92)).normalize();o.fov=28;pts=[at.clone().add(V(0,.95,0)),at.clone().add(V(0,-.62,0)),at.clone().add(V(.7,0,0)),at.clone().add(V(-.7,0,0))];}
  else if(k==='party'){at=W(4.2,6,.7);dir=V(-.62,.36,.80).normalize();o.fov=28;pts=[W(2,3),W(6.4,9),W(2,3,1.8),W(6.4,9,1.8),W(2,9),W(6.4,3,1.9)];}
  if(k==='moment'){const u=view.at||[12,6];at=W(u[0],u[1],.6);const land=f.w>f.h*1.12;pts=[W(u[0]-3.6,u[1]-2.4),W(u[0]+3.6,u[1]+2.4),W(u[0]+3.6,u[1]-2.4,1.2),W(u[0]-3.6,u[1]+2.4,1.2)];if(!land)dir=V(-1,.95,.25).normalize();}
  const c=this._c||(this._c=new T.PerspectiveCamera());c.fov=o.fov;c.aspect=asp;c.near=.05;c.far=140;c.clearViewOffset();c.updateProjectionMatrix();
  const box=d=>{c.position.copy(at).addScaledVector(dir,d);c.up.copy(up);c.lookAt(at);c.updateMatrixWorld(true);let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const p of pts){const v=p.clone().project(c),x=(v.x+1)/2*this.w,y=(1-v.y)/2*this.h;if(v.z>1)return null;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return[x0,y0,x1,y1];};
  let lo=.6,hi=60;for(let i=0;i<26;i++){const d=(lo+hi)/2,b=box(d);if(!b||b[2]-b[0]>f.w*.97||b[3]-b[1]>f.h*.97)lo=d;else hi=d;}const b=box(hi);
  return{p:c.position.clone(),at:at.clone(),fov:o.fov,ox:(b[0]+b[2])/2-(f.x+f.w/2),oy:(b[1]+b[3])/2-(f.y+f.h/2)};}
 go(view,cut){this.view=view;if(view.k==='pet'){const c=this.cr.find(c=>c.kind===view.kind);if(c){c.x=c.want[0]=PX;c.z=c.want[1]=6;c.next=99;}}if(cut)this.cur=null;}
 camera(dt){const g=this.aim(this.view),c=this.cam;if(!this.cur)this.cur=g;else{const u=this.cur,k=this.view.k==='battle'?3.2:3.6;const e=1-Math.exp(-dt*k);u.p.lerp(g.p,e);u.at.lerp(g.at,e);u.fov+=(g.fov-u.fov)*e;u.ox+=(g.ox-u.ox)*e;u.oy+=(g.oy-u.oy)*e;}
  const u=this.cur;c.fov=u.fov;c.aspect=this.w/this.h;c.position.copy(u.p);const s=this.shake=Math.max(0,this.shake-dt*2.6);if(s&&!this.calm){c.position.x+=Math.sin(this.t*70)*s*.05;c.position.y+=Math.cos(this.t*83)*s*.05;}c.lookAt(u.at);c.setViewOffset(this.w,this.h,u.ox,u.oy,this.w,this.h);c.updateProjectionMatrix();c.updateMatrixWorld(true);}
 proj(x,y,h){const v=W(x,y,h).project(this.cam);return[(v.x+1)/2*this.w,(1-v.y)/2*this.h,v.z];}
 // ---- 배우들 ----
 cast(kinds){this.casted='';for(const c of this.cr)c.dispose();this.cr=kinds.map((k,i)=>{if(k<0)return null;const c=new G.Creature(k,this.castle.field,i);c.scale=1.18;return c;}).filter(Boolean);this.runners=[];}
 // 낮: 몬스터들이 왕좌 방에서 놂
 idle(kinds){this.S=null;this.cast(kinds);const P=[[18.2,8.9],[17.4,3.4],[20.4,2.6],[20.2,9.2],[16.8,9.6],[21.6,2.4]];this.cr.forEach((c,i)=>{c.home=P[i];c.x=P[i][0];c.z=P[i][1];c.want=[...P[i]];c.next=1+i*.7;});}
 party(kinds){this.S=null;this.cast(kinds);this.cr.forEach((c,i)=>{c.x=-.6-i*.8;c.z=6;c.home=[[6.4,7.4],[5.1,6.5],[3.7,5.5],[2.3,4.4]][i];c.want=[...c.home];c.next=99;c.march=1;});}
 // 전투
 battle(rec){this.rec=rec;const S=this.S=rec.S,ks=S.U.map(u=>u.alive?u.kind:-1);if(this.cr.length&&this.casted===ks.join()){for(const c of this.cr){c.out=0;c.run=null;c.scale=1.18;c.jumpT=0;c.sleep=0;c.dn=0;c.hit=c.atk=0;}}else{this.cast(ks);this.casted=ks.join();}this.still=false;for(const q of this.fx)this.kill(q);this.fx=[];for(const c of this.cr){const u=S.U[c.i];c.x=u.x;c.z=u.y;c.yaw=u.side?Math.PI/2:-Math.PI/2;}this.prev=S.U.map(u=>[u.x,u.y]);this.evi=0;this.acc=0;this.pops=[];this.bub=[];this.order=[];this.orderT=[];}
 freeze(S){this.rec=null;this.S=S;this.cast(S.U.map(u=>u.alive?u.kind:-1));for(const c of this.cr){const u=S.U[c.i];c.x=u.x;c.z=u.y;}this.prev=S.U.map(u=>[u.x,u.y]);this.acc=0;this.still=true;}
 // 시간을 dt만큼. 돌려주는 값: 그 사이 생긴 일들
 play(dt){const S=this.S,out=[];if(!S||!this.rec)return out;this.still=false;this.acc+=dt;while(this.acc>=B.DT){this.acc-=B.DT;if(S.over)break;if(S.k%G.Mind.STEP===0){this.rec.step();out.push({k:'think',t:S.t});}this.prev=S.U.map(u=>[u.x,u.y]);B.tick(S);}
  while(this.evi<S.ev.length){const e=S.ev[this.evi++];out.push(e);this.effect(e);}return out;}
 pop(i,txt,c,big){const u=this.S.U[i];this.pops.push({x:u.x,y:u.y,h:(B.KIND[u.kind].fly?2.3:1.9)+Math.random()*.3,t:0,txt,c,big,dx:(Math.random()-.5)*22});if(this.pops.length>40)this.pops.shift();}
 effect(e){const S=this.S,ca=this.cr.find(c=>c.i===e.a),cb=this.cr.find(c=>c.i===e.b),U=S.U;
  if(e.k==='hit'){if(cb){cb.bump();}if(ca)ca.swing();if(e.v>=6)this.pop(e.b,Math.round(e.v),e.b>=4?'#ffe08a':'#ff9aa5',e.v>25);if(ca&&B.KIND[ca.kind].range>2&&e.b>=0)this.bolt(U[e.a],U[e.b],ca.kind);}
  else if(e.k==='heal'){if(ca)ca.swing();if(e.v>=3)this.pop(e.b,'+'+Math.round(e.v),'#a8f0c0');this.spark(U[e.b].x,U[e.b].y,'#a8f0c0',5);}
  else if(e.k==='slam'){this.ring(U[e.a].x,U[e.a].y,2,'#ffd98a');this.shake=1;if(ca)ca.swing();}
  else if(e.k==='bash'){if(ca)ca.swing();this.ring(U[e.b].x,U[e.b].y,.9,'#cfe0ff');}
  else if(e.k==='leap'){if(ca)ca.jumpT=.35;}
  else if(e.k==='ko'){this.poof(U[e.b].x,U[e.b].y);if(cb){cb.out=.01;if(e.b>=4)this.pop(e.b,'항복!','#fff3d0',1);else this.pop(e.b,'에구…','#ffc7cf',1);}}
  else if(e.k==='crumble'){this.pop(e.b,'와르르','#efe9d8',1);this.poof(U[e.b].x,U[e.b].y);}
  else if(e.k==='rebuild')this.pop(e.b,'다시 조립!','#efe9d8',1);
  else if(e.k==='cast'){const u=U[e.b];if(e.a===0)this.hand(e.b);else if(e.a===1)this.fall(u.x,u.y);else if(e.a===2)this.ring(u.x,u.y,1,'#b9a8ff');else{this.poof(u.x,u.y);this.ring(u.x,u.y,1.2,'#ffd98a');}}
  else if(e.k==='boom'){this.shake=1.2;}
  else if(e.k==='light')this.spark(B.LX,B.LY[e.v],'#ffc46a',10);}
 // ---- 효과 ----
 add(o,life,f){this.fxg.add(o);this.fx.push({o,t:0,life,f});if(f)f(0,o);if(this.fx.length>60)this.kill(this.fx.shift());return o;}
 kill(q){this.fxg.remove(q.o);q.o.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.dispose();}});}
 basic(c,a){return new T.MeshBasicMaterial({color:CK.c3(c),transparent:true,opacity:a==null?1:a,depthWrite:false,side:T.DoubleSide});}
 ring(x,y,r,c){const m=new T.Mesh(new T.RingGeometry(.82,1,40),this.basic(c));m.rotation.x=-Math.PI/2;m.position.set(x,.06,y);this.add(m,.55,t=>{m.scale.setScalar(r*(.3+.7*Math.sqrt(t)));m.material.opacity=1-t;});}
 poof(x,y){for(let i=0;i<6;i++){const m=new T.Mesh(new T.SphereGeometry(.3,8,6),this.basic('#f4ead2',.9)),a=i*1.05,q=.5+Math.random()*.5;this.add(m,.6,t=>{m.position.set(x+Math.cos(a)*q*Math.sqrt(t),.5+.6*t,y+Math.sin(a)*q*Math.sqrt(t));m.scale.setScalar(1-t*.8);m.material.opacity=.9*(1-t);});}}
 spark(x,y,c,n){for(let i=0;i<n;i++){const m=new T.Mesh(new T.OctahedronGeometry(.09),this.basic(c)),a=Math.random()*6.3,q=Math.random()*.6;this.add(m,.9,t=>{m.position.set(x+Math.cos(a)*q,.4+1.5*t,y+Math.sin(a)*q);m.scale.setScalar(1-t);m.rotation.y=t*6;});}}
 bolt(a,b,kind){const c={4:'#7cc7f5',5:'#f0c8d0',8:'#ffe9a0',9:'#ff9f5c',10:'#f5f1e6'}[kind]||'#fff',g=kind===10?new T.CylinderGeometry(.03,.03,.7,5).rotateX(Math.PI/2):new T.SphereGeometry(kind===9?.24:.16,8,6),m=new T.Mesh(g,this.basic(c)),x0=a.x,y0=a.y,x1=b.x,y1=b.y;this.add(m,.2,t=>{m.position.set(mix(x0,x1,t),.95+(kind===10?.3:.5)*Math.sin(t*Math.PI),mix(y0,y1,t));m.lookAt(m.parent?m.parent.localToWorld(V(x1,.9,y1)):V(x1,0,y1));});}
 hand(i){const U=this.S.U,g=new T.Group(),mt=this.basic('#3b2a63',.92);for(let k=0;k<5;k++){const a=k*1.257,f=new T.Mesh(new T.ConeGeometry(.13,1.3,6),mt);f.position.set(Math.cos(a)*.62,.5,Math.sin(a)*.62);f.rotation.set(-Math.sin(a)*.5,0,Math.cos(a)*.5);g.add(f);}const d=new T.Mesh(new T.CircleGeometry(.95,24).rotateX(-Math.PI/2),this.basic('#241742',.7));d.position.y=.04;g.add(d);this.add(g,2.4,t=>{const u=U[i];g.position.set(u.x,0,u.y);const s=Math.min(1,t*9)*Math.min(1,(1-t)*7);g.scale.set(s,s,s);});}
 fall(x,y){const g=new T.Group(),s=new T.Mesh(new T.OctahedronGeometry(.34),this.basic('#fff0b0')),tail=new T.Mesh(new T.ConeGeometry(.26,2.6,8),this.basic('#ffd98a',.55)),d=new T.Mesh(new T.RingGeometry(1.7,1.9,40).rotateX(-Math.PI/2),this.basic('#ffd98a',.8));tail.position.y=1.5;s.add(tail);g.add(s,d);d.position.set(x,.05,y);let hit=false;this.add(g,1.5,t=>{const q=Math.min(1,t*1.5/1.1);s.position.set(x-3*(1-q),9*(1-q)+.2,y-2*(1-q));s.rotation.z=.3;s.visible=q<1;d.material.opacity=q<1?.35+.5*Math.abs(Math.sin(t*30)):0;if(q>=1&&!hit){hit=true;this.ring(x,y,2.2,'#fff0b0');this.spark(x,y,'#ffd98a',9);}});}
 heart(kind){const c=this.cr.find(c=>c.kind===kind);if(!c)return;c.jumpT=.35;for(let i=0;i<7;i++){const sh=new T.Shape();sh.moveTo(0,-.16);sh.bezierCurveTo(-.32,.08,-.16,.30,0,.13);sh.bezierCurveTo(.16,.30,.32,.08,0,-.16);const m=new T.Mesh(new T.ShapeGeometry(sh),this.basic('#f28ba0'));const a=(Math.random()-.5)*1.6,q=Math.random()*.3;this.add(m,1.5,t=>{const k=Math.max(0,t-q)/(1-q);m.visible=k>0;m.position.set(c.x+a*k,1.5+1.3*k,c.z+.4);m.scale.setScalar(.85*Math.min(1,k*6)*(1-k*k));m.quaternion.copy(this.cam.quaternion);});}}
 // ---- 한 장면 ----
 update(dt,wind){this.t+=dt;const S=this.S,a=this.S&&!this.still?clamp(this.acc/B.DT,0,1):1;
  this.castle.update(dt,{day:this.day,dream:this.dream?1:0,lamp:S?S.lamp.map(v=>v>=1?1:v*.35):[0,0,0],crownOff:this.crownOff||this.view.k==='her'&&!this.insetOnly,standOff:this.view.k==='her'});
  for(const c of this.cr){if(S){const u=S.U[c.i],p=this.prev[c.i],hr=c.kind>=6;let x=mix(p[0],u.x,a),y=mix(p[1],u.y,a),o={x,y,yaw:null,fight:u.alive&&u.down<=0,stun:u.stun,hide:u.hide,root:u.root,slow:u.slow,down:u.down>0};
    if(Math.hypot(x-c.x,y-c.z)>1.6&&c.kind!==11){c.x=x;c.z=y;}
    const e=u.foe>=0&&S.U[u.foe]&&S.U[u.foe].alive?S.U[u.foe]:null;if(e)o.yaw=Math.atan2(e.x-u.x,e.y-u.y);else{const dx=u.x-p[0],dy=u.y-p[1];if(Math.hypot(dx,dy)>.02)o.yaw=Math.atan2(dx,dy);}
    if(!u.alive){c.out+=dt;if(hr){const t=c.out;if(t<.7){o.lift=Math.sin(t/.7*Math.PI)*1.1;o.stun=1;}else{const r=c.run||(c.run={x:u.x,y:u.y});const r0=B.region(r.x,r.y);let tx=-2.5,ty=6;if(r0===4){const l=r.lane||(r.lane=r.y<4?0:r.y<8?1:2);ty=B.LY[l];tx=Math.abs(r.y-ty)>.5?16.2:15.2;}else if(r0>0){ty=B.LY[r0-1];tx=7;}else if(r.x>7.2)tx=5;const dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,5.2*dt);r.x+=dx/d*v;r.y+=dy/d*v;o.x=r.x;o.y=r.y;o.yaw=Math.atan2(dx,dy);if(r.x<-1.6)c.scale=Math.max(.001,c.scale-dt*3);}}
     else{if(c.out<.45)o.lift=.4*Math.sin(c.out/.45*Math.PI);else{const n=S.U.slice(0,c.i).filter(q=>!q.alive).length;o.x=c.x=22.1+n*.5;o.y=c.z=1.2+(n%2)*.5;o.sleep=1;o.yaw=.2;c.scale=.95;}}
     o.root=o.hide=o.slow=0;}
    if(u.alive&&u.side===0&&u.order===9&&u.foe<0&&Math.hypot(u.x-B.BEDX,u.y-B.BEDY)<1.6)o.sleep=.6;
    if(c.jumpT>0){c.jumpT-=dt;o.lift=Math.sin((1-c.jumpT/.35)*Math.PI)*1.2;}c.update(dt,o);}
   else{ // 낮의 어슬렁거림, 용사들의 행진
    c.next-=dt;if(c.next<0&&!c.march){c.next=2+Math.random()*4;const h=c.home;c.want=[h[0]+(Math.random()-.5)*2.2,h[1]+(Math.random()-.5)*1.6];}const dx=c.want[0]-c.x,dy=c.want[1]-c.z,d=Math.hypot(dx,dy),v=Math.min(d,(c.march?3.4:1.1)*dt),o={x:c.x+(d>.03?dx/d*v:0),y:c.z+(d>.03?dy/d*v:0),yaw:d>.12?Math.atan2(dx,dy):(this.view.k==='pet'&&this.view.kind===c.kind?(this.free&&this.free.w>this.free.h?-.7:.05):c.march?(c.face==null?-.55:c.face):null)};if(c.jumpT>0){c.jumpT-=dt;o.lift=Math.sin((1-c.jumpT/.35)*Math.PI)*.6;}c.update(dt,o);}}
  for(let i=this.fx.length-1;i>=0;i--){const q=this.fx[i];q.t+=dt/q.life;if(q.t>=1){this.kill(q);this.fx.splice(i,1);}else q.f&&q.f(q.t,q.o);}
  for(let i=this.pops.length-1;i>=0;i--){const p=this.pops[i];p.t+=dt;if(p.t>(p.big?1.5:.9))this.pops.splice(i,1);}
  this.camera(dt);
  const hv=this.view.k==='her';this.P.group.visible=this.view.k!=='pet';this.castle.gate.visible=this.view.k==='title'||this.view.k==='battle'&&this.free&&this.free.w>this.free.h*1.12;for(const c of this.cr){let v=true;if(hv){const a=this.cam.position,wx=K.X(c.x),wz=K.Z(c.z),L=a.x*a.x+a.z*a.z,q=clamp((wx*a.x+wz*a.z)/L,0,1.25);v=q<=.02||Math.hypot(wx-a.x*q,wz-a.z*q)>1.0;}else if(this.view.k==='pet')v=c.kind===this.view.kind||c.z<6.5&&Math.hypot(c.x-PX,c.z-6)>2.6;c.g.visible=v;}
  {const mo=this.castle.moon,ha=this.castle.halo,k=this.view.k;if(k==='title'||hv){const f=this.free,nx=((f.x+f.w*(k==='title'?(this.w>this.h?.16:.5):.24))/this.w*2-1),ny=1-(f.y+f.h*(k==='title'?(this.w>this.h?.20:-.10):.22))/this.h*2,v=V(nx,ny,.5).unproject(this.cam).sub(this.cam.position).normalize();mo.position.copy(this.cam.position).addScaledVector(v,46);const s=Math.tan(this.cam.fov*Math.PI/360)*46/5.2*(k==='title'?.30:.62);mo.scale.setScalar(s);ha.scale.setScalar(26*s);}else{mo.position.set(33,11,-16);mo.scale.setScalar(1);ha.scale.setScalar(26);}mo.lookAt(this.cam.position);ha.position.copy(mo.position).addScaledVector(V(0,0,0).copy(mo.position).sub(this.cam.position).normalize(),.5);}
  // 그믐: 전투 때는 위험한 곳을, 이야기할 때는 우리를 봄
  const m=this.m;if(this.view.k==='her'||!this.inset)m.look=this.cam.position;else{m.look=this.cam2.position.clone();if(this.focus){const f=W(this.focus[0],this.focus[1],.6);m.look.addScaledVector(f.sub(m.look),.10);}}{const b=this.P.bones.crown0;if(b){const k=1-(this.dignity||0);b.scale.setScalar(1+.7*(1-k));b.rotation.set(.10*k,0,-.42*k);b.position.y=b.userData.y0==null?(b.userData.y0=b.position.y):b.userData.y0-.004*k;}}m.update(dt,wind||{x:.12*Math.sin(this.t*.7),z:.10*Math.cos(this.t*.5)});}
 render(){const r=this.r,d=this.dpr,L=CK.light;L.dir.value.set(-.5,.74,.55).normalize();L.px.value=(this.view.k==='her'?1.5:1.15)*Math.min(2,d);r.setViewport(0,0,this.w,this.h);r.setScissorTest(false);r.clear();const am=L.amb.value,a0=am.clone();if(this.view.k==='her')am.lerp(new T.Color(1,.97,1.02),.6);const far=this.view.k!=='her';this.rims=this.rims||(()=>{const a=[];this.P.group.traverse(o=>{if(o.isMesh&&o.material.side===T.BackSide)a.push(o);});return a;})(); /* 멀리서는 그믐의 외곽선을 그리지 않아 가볍게 */const was=far?this.rims.filter(o=>o.visible):[];for(const o of was)o.visible=false;r.render(this.scene,this.cam);for(const o of was)o.visible=true;am.copy(a0);
  const q=this.inset;if(q&&q.w>20&&this.view.k!=='her'){const c=this.cam2,a=YAW+.12;c.fov=20;c.aspect=q.w/q.h;const hh=q.half||.33,dist=hh/Math.tan(10*Math.PI/180);c.position.set(Math.sin(a)*dist,1.50+.10,Math.cos(a)*dist);c.lookAt(0,1.485,0);c.updateProjectionMatrix();const y=this.h-q.y-q.h;r.setViewport(q.x,y,q.w,q.h);r.setScissor(q.x,y,q.w,q.h);r.setScissorTest(true);L.px.value=1.1*Math.min(2,d);const cv=this.castle.crown.visible,sv=this.castle.stand.visible;this.castle.crown.visible=this.castle.stand.visible=false;const sh=this.cr.map(k=>k.g.visible);for(const k of this.cr)k.g.visible=false;r.clear();am.lerp(new T.Color(1,.97,1.02),.7);r.render(this.scene,c);am.copy(a0);this.cr.forEach((k,i)=>{k.g.visible=sh[i];});this.castle.crown.visible=cv;this.castle.stand.visible=sv;r.setScissorTest(false);r.setViewport(0,0,this.w,this.h);}
  if(this.g2)this.draw(this.g2);}
 // ---- 글자와 체력 ----
 draw(g){const d=this.dpr,S=this.S;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,this.w,this.h);if(!S)return;const small=this.w<620,fs=small?11:13;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const c of this.cr){const u=S.U[c.i];if(!u.alive)continue;const K0=B.KIND[u.kind],hr=u.side===1,p=this.proj(c.x,c.z,K0.fly?2.15:u.kind===0?2.35:hr?2.05:u.kind===5?1.75:1.65);if(p[2]>1)continue;const w=small?26:38,x=p[0]-w/2,y=p[1];
   g.fillStyle='rgba(12,32,44,.82)';g.beginPath();g.roundRect(x-1.5,y-1.5,w+3,small?6:7,3);g.fill();g.fillStyle=hr?'#f0a04b':'#7fd3bd';const f=clamp(u.down>0?0:u.hp/u.max,0,1);if(f>0){g.beginPath();g.roundRect(x,y,Math.max(3,w*f),small?3:4,2);g.fill();}if(u.veil>0){g.fillStyle='#cbbcff';g.fillRect(x,y+(small?3:4),w*clamp(u.veil/50,0,1),1.5);}
   const nm=this.label?this.label(c.i,u):null;if(nm){g.font=`${fs}px ${G.FONT||'sans-serif'}`;const ty=y-(small?8:10);g.lineWidth=3.5;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText(nm.t,p[0],ty);g.fillStyle=nm.c||'#f9edcd';g.fillText(nm.t,p[0],ty);}
   if(u.stun>0||u.root>0){g.font=`${fs+3}px sans-serif`;g.fillStyle='#ffe08a';g.fillText(u.root>0?'…':'?!',p[0]+w/2+8,y-2);}}
  if(S.crown>.05&&!S.over){const p=this.proj(B.CX,B.CY,2.0),r=small?15:21;g.lineWidth=small?5:7;g.strokeStyle='rgba(12,32,44,.8)';g.beginPath();g.arc(p[0],p[1],r,0,7);g.stroke();g.strokeStyle='#ff6f7d';g.beginPath();g.arc(p[0],p[1],r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,S.crown/B.CROWN));g.stroke();g.font=`${fs}px ${G.FONT||'sans-serif'}`;g.lineWidth=3.5;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText('왕관!',p[0],p[1]);g.fillStyle='#fff';g.fillText('왕관!',p[0],p[1]);}
  for(const q of this.pops){const p=this.proj(q.x,q.y,q.h);const t=q.t/(q.big?1.5:.9);g.globalAlpha=1-t*t;g.font=`${q.big?fs+5:fs+1}px ${G.FONT_D||G.FONT||'sans-serif'}`;g.lineWidth=3.5;g.strokeStyle='rgba(12,32,44,.8)';const y=p[1]-26*Math.sqrt(t);g.strokeText(q.txt,p[0]+q.dx,y);g.fillStyle=q.c;g.fillText(q.txt,p[0]+q.dx,y);}g.globalAlpha=1;
  if(this.mark){const p=this.proj(this.mark[0],this.mark[1],.05),R=(small?30:46)*(1+.06*Math.sin(this.t*5));g.lineWidth=3;g.strokeStyle='#ff8f9a';g.setLineDash([8,6]);g.lineDashOffset=-this.t*18;g.beginPath();g.ellipse(p[0],p[1],R,R*.62,0,0,7);g.stroke();g.setLineDash([]);}}
}
G.Show=Show;Show.YAW=YAW;Show.ORD=ORD;
})(typeof globalThis!=='undefined'?globalThis:self);
