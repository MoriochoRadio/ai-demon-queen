// 3D(WebGL)를 쓸 수 없는 기기를 위한 평면 화면. show.js와 같은 이름의 일을 합니다.
(function(G){'use strict';
const B=G.Battle,CK=G.CK,{clamp,mix}=CK;
const COL=['#a7b1ad','#f6f1e2','#7a6bab','#7fd3bd','#58a9e0','#b8475e','#a9b5c9','#4d7a5c','#f0b7c4','#6b4f97','#d98a3d','#e07b45'];
const PIC={sad:'sad',teary:'sad',tearup:'sad',triumph:'joy',laugh:'joy',smile:'joy',proud:'joy',tsun:'tsun',pout:'tsun',shy:'dere',dere:'dere',bark:'bark',fume:'bark',shock:'shock',asleep:'sleep',haughty:'haughty',smug:'haughty',regal:'haughty',ponder:'haughty',focus:'bark',curious:'haughty',calm:'haughty'};
class Flat{
 constructor(cv,ov){this.cv=ov;this.g=ov.getContext('2d');cv.style.display='none';this.m={pose:'',mood:'haughty',talk:0,play(){}};this.P={hide:v=>{this.hid=v;}};this.view={k:'title'};this.cr=[];this.t=0;this.pops=[];this.order=[];this.day=0;this.img={};this.floor=G.Castle?G.Castle.floorCanvas():null;this.insetOK=true;
  this.ready=Promise.all([...new Set(Object.values(PIC))].map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>{this.img[k]=i;ok();};i.onerror=()=>ok();i.src='img/'+k+'.webp';})));}
 size(w,h,d){this.w=w;this.h=h;this.d=Math.min(2,d);this.cv.width=w*this.d;this.cv.height=h*this.d;}
 go(v){this.view=v;}
 cast(k){this.S=null;this.rec=null;this.cr=k.filter(x=>x>=0).map((kind,i)=>({kind,i,x:0,y:0}));}
 idle(k){this.cast(k);const P=[[18.2,8.6],[17.2,3.4],[20.4,2.8],[20,9.6],[16.8,10],[21.6,1.6]];this.cr.forEach((c,i)=>{[c.x,c.y]=P[i%6];});}
 party(k){this.cast(k);this.cr.forEach((c,i)=>{c.x=[5.6,5,4.5,3.6][i];c.y=[4.2,5.8,7.4,5][i];});}
 battle(r){this.rec=r;this.S=r.S;this.still=false;this.evi=0;this.acc=0;this.prev=r.S.U.map(u=>[u.x,u.y]);this.pops=[];this.order=[];this.orderT=[];}
 freeze(S){this.rec=null;this.S=S;this.still=true;this.acc=0;this.prev=S.U.map(u=>[u.x,u.y]);}
 heart(){}
 pop(i,txt,c,big){const u=this.S.U[i];this.pops.push({x:u.x,y:u.y,t:0,txt,c,big});}
 play(dt){const S=this.S,out=[];if(!S||!this.rec)return out;this.acc+=dt;while(this.acc>=B.DT){this.acc-=B.DT;if(S.over)break;if(S.k%G.Mind.STEP===0){this.rec.step();out.push({k:'think'});}this.prev=S.U.map(u=>[u.x,u.y]);B.tick(S);}
  while(this.evi<S.ev.length){const e=S.ev[this.evi++];out.push(e);if(e.k==='hit'&&e.v>=6)this.pop(e.b,Math.round(e.v),e.b>=4?'#ffe08a':'#ff9aa5');else if(e.k==='ko')this.pop(e.b,e.b>=4?'항복!':'에구…','#fff3d0',1);else if(e.k==='heal')this.pop(e.b,'+'+Math.round(e.v),'#a8f0c0');}return out;}
 update(dt){this.t+=dt;for(let i=this.pops.length-1;i>=0;i--){const p=this.pops[i];p.t+=dt;if(p.t>1)this.pops.splice(i,1);}}
 face(g,x,y,w,h){const i=this.img[PIC[this.m.mood]||'haughty'];if(!i)return;const s=Math.max(w/i.width,h/i.height);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(i,x+(w-i.width*s)/2,y+(h-i.height*s)*.2,i.width*s,i.height*s);g.restore();}
 render(){const g=this.g,f=this.free||{x:0,y:0,w:this.w,h:this.h},v=this.view.k;g.setTransform(this.d,0,0,this.d,0,0);const q=g.createLinearGradient(0,0,0,this.h);q.addColorStop(0,this.day>.5?'#5fa3b0':'#12303c');q.addColorStop(.6,this.day>.5?'#cfe0cf':'#2f6068');q.addColorStop(1,'#12303c');g.fillStyle=q;g.fillRect(0,0,this.w,this.h);
  if(v==='her'){const i=this.img.haughty;const r=i?i.width/i.height:.8,h=Math.min(f.h,f.w/r),w=h*r;this.face(g,f.x+(f.w-w)/2,f.y+f.h-h,w,h);return;}
  const land=f.w>f.h*1.12,k=land?Math.min(f.w/24.6,f.h/12.6):Math.min(f.w/12.6,f.h/24.6),cx=f.x+f.w/2,cy=f.y+f.h/2,P=(x,y)=>land?[cx+(x-12)*k,cy+(y-6)*k]:[cx+(y-6)*k,cy-(x-12)*k];this.pt=P;
  g.save();g.translate(cx,cy);if(!land)g.rotate(-Math.PI/2);if(this.floor)g.drawImage(this.floor,-12*k,-6*k,24*k,12*k);g.fillStyle='#a9b7bd';for(const y of [3.6,7.6])g.fillRect(-4.5*k,(y-6)*k,8*k,.8*k);g.fillStyle='#d9ab55';g.beginPath();g.arc(9.5*k,0,.5*k,0,7);g.fill();if(this.S)for(let l=0;l<3;l++)if(this.S.lamp[l]>=1){g.fillStyle='rgba(255,190,90,.3)';g.fillRect(-4.5*k,([0,4.5,8.5][l]-6)*k,8*k,3.4*k);}g.restore();
  const S=this.S,a=S&&!this.still?clamp(this.acc/B.DT,0,1):1,L=S?S.U.map((u,i)=>({kind:u.kind,u,i,x:mix(this.prev[i][0],u.x,a),y:mix(this.prev[i][1],u.y,a)})).filter(c=>c.kind>=0&&c.u.alive):this.cr,fs=this.w<620?11:13;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const c of L){const K=B.KIND[c.kind],p=P(c.x,c.y),r=Math.max(8,K.r*k*1.15);g.fillStyle=COL[c.kind];g.strokeStyle=K.side?'#7a3a1e':'#12303c';g.lineWidth=2;g.globalAlpha=c.u&&c.u.hide>0?.4:1;g.beginPath();K.side?g.roundRect(p[0]-r,p[1]-r,r*2,r*2,r*.35):g.arc(p[0],p[1],r,0,7);g.fill();g.stroke();g.fillStyle='#1d2238';for(const s of [-1,1]){g.beginPath();g.ellipse(p[0]+s*r*.36,p[1]-r*.05,r*.13,r*.2,0,0,7);g.fill();}g.globalAlpha=1;
   const txt=(t,x,y,cl)=>{g.font=`${fs}px ${G.FONT||'sans-serif'}`;g.lineWidth=3;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText(t,x,y);g.fillStyle=cl||'#f9edcd';g.fillText(t,x,y);};
   if(c.u){const w=r*2.2;g.fillStyle='rgba(12,32,44,.8)';g.fillRect(p[0]-w/2,p[1]-r-8,w,5);g.fillStyle=K.side?'#f0a04b':'#7fd3bd';g.fillRect(p[0]-w/2+1,p[1]-r-7,(w-2)*clamp(c.u.hp/c.u.max,0,1),3);const nm=this.label&&this.label(c.i,c.u);if(nm)txt(nm.t,p[0],p[1]-r-16,nm.c);}else txt(K.n,p[0],p[1]-r-9);}
  for(const q2 of this.pops){const p=P(q2.x,q2.y);g.globalAlpha=1-q2.t*q2.t;g.font=`${q2.big?fs+5:fs+1}px ${G.FONT||'sans-serif'}`;g.lineWidth=3;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText(q2.txt,p[0],p[1]-24-22*q2.t);g.fillStyle=q2.c;g.fillText(q2.txt,p[0],p[1]-24-22*q2.t);}g.globalAlpha=1;
  if(S&&S.crown>.05&&!S.over){const p=P(B.CX,B.CY);g.strokeStyle='#ff6f7d';g.lineWidth=5;g.beginPath();g.arc(p[0],p[1],k*.95,-Math.PI/2,-Math.PI/2+6.283*Math.min(1,S.crown/B.CROWN));g.stroke();}
  if(this.mark){const p=P(...this.mark);g.strokeStyle='#ff8f9a';g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],k*1.5*(1+.05*Math.sin(this.t*5)),0,7);g.stroke();}
  if(this.inset)this.face(g,this.inset.x,this.inset.y,this.inset.w,this.inset.h);else if(v==='title'&&this.w>760){const h=this.h*.5;}}
}
G.Flat=Flat;
})(typeof globalThis!=='undefined'?globalThis:self);
