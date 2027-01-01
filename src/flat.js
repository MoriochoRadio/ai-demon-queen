// 3D(WebGL)를 쓸 수 없는 기기를 위한 평면 화면. show.js와 같은 이름의 일을 합니다.
(function(G){'use strict';
const B=G.Battle,CK=G.CK,{clamp,mix}=CK;
// 그림은 3D 장면을 tools/portraits.cjs로 미리 찍어 둔 것
const PIC={sad:'sad',teary:'sad',tearup:'sad',triumph:'joy',laugh:'joy',smile:'smile',proud:'joy',tsun:'tsun',pout:'tsun',shy:'shy',dere:'dere',bark:'bark',fume:'bark',shock:'shock',asleep:'sleep',haughty:'haughty',smug:'haughty',regal:'regal',ponder:'think',focus:'focus',curious:'think',calm:'haughty',
 wink:'smile',sparkle:'joy',giggle:'joy',bashful:'shy',melt:'dere',fluster:'shy',plead:'sad',jito:'tsun',yawn:'think',drowsy:'think',dazed:'shock',touched:'dere',determined:'focus',mischief:'haughty',surprise:'shock',squeeze:'shock',sleepy:'think'};
const TOP=[.62,.52,.62,.42,.45,.44,.55,.48,.58,.66,.55,.50]; // 그림에서 발부터 머리 끝까지
const IW=1600,IH=900,IX=536; // 그림 크기와 그믐이 선 자리
class Flat{
 constructor(cv,ov){this.cv=ov;this.g=ov.getContext('2d');cv.style.display='none';this.m={pose:'',mood:'haughty',talk:0,flashT:0,play(){},flash(k,s){this.flashMood=k;this.flashT=s;}};this.P={hide:v=>{this.hid=v;}};this.view={k:'title'};this.cr=[];this.t=0;this.pops=[];this.order=[];this.day=0;this.img={};this.floor=G.Castle?G.Castle.floorCanvas():null;this.insetOK=true;
  this.busy={};const get=k=>this.get(k);this.ready=Promise.all([innerWidth>760&&innerWidth>=innerHeight?'title-wide':'title-tall','haughty','cast'].map(get)).then(()=>{const L=[];for(const k of new Set([...Object.values(PIC),'cape']))L.push(k+'-day',k);(async()=>{for(const k of L)if(k!=='sleep-day')await get(k);for(let i=0;i<6;i++)await get('pet'+i);})();});}
 get(k){return this.busy[k]=this.busy[k]||new Promise(ok=>{const i=new Image();i.onload=()=>{this.img[k]=i;ok();};i.onerror=()=>ok();i.src='img/'+k+'.webp';});}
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
 update(dt){this.t+=dt;this.m.flashT=Math.max(0,this.m.flashT-dt);this.m.talk=Math.max(0,this.m.talk-dt);for(let i=this.pops.length-1;i>=0;i--){const p=this.pops[i];p.t+=dt;if(p.t>1)this.pops.splice(i,1);}}
 now(){const n=this.hid?'cape':PIC[this.m.flashT>0?this.m.flashMood:this.m.mood]||'haughty',d=this.day>.5?'-day':'',I=this.img;this.get(n+(n==='sleep'?'':d));return I[n+d]||I[n]||I['haughty'+d]||I.haughty;}
 // 작은 얼굴 창
 face(g,x,y,w,h){const i=this.now();if(!i)return;const sh=330,sw=sh*w/h;g.drawImage(i,IX-sw/2,66,sw,sh,x,y,w,h);}
 // 넓은 그림을 화면에 꽉 차게, 그믐이 빈자리 한가운데 오도록
 wide(g,i){const f=this.free||{x:0,y:0,w:this.w,h:this.h},cx=f.x+f.w/2,s=Math.max((f.y+f.h)/IH,cx/IX,(this.w-cx)/(IW-IX)),to=[s,cx-IX*s],u=this.at;if(!u||this.calm||this.w!==this.atW||to[0]>u[0])this.at=to;/* 커질 때는 바로 채워 빈틈이 없게 */else for(const j of [0,1])u[j]+=(to[j]-u[j])*.16;this.atW=this.w;const[z,x]=this.at;g.drawImage(i,x,0,IW*z,IH*z);}
 render(){const g=this.g,f=Object.assign({},this.free||{x:0,y:0,w:this.w,h:this.h}),v=this.view.k;if(this.inset&&this.w>760&&this.w>=this.h){const c=this.inset.x+this.inset.w+14;f.w-=c-f.x;f.x=c;}g.setTransform(this.d,0,0,this.d,0,0);const q=g.createLinearGradient(0,0,0,this.h);q.addColorStop(0,this.day>.5?'#5fa3b0':'#12303c');q.addColorStop(.6,this.day>.5?'#cfe0cf':'#2f6068');q.addColorStop(1,'#12303c');g.fillStyle=q;g.fillRect(0,0,this.w,this.h);
  if(v==='title'){const wide=this.w>760&&this.w>=this.h,n=wide?'title-wide':'title-tall',i=this.img[n];if(!i){this.get(n);return;}const z=Math.max(this.w/i.width,this.h/i.height);g.drawImage(i,(this.w-i.width*z)*(wide?1:.5),0,i.width*z,i.height*z);return;}
  if(v==='her'||v==='pet'){const i=v==='pet'?this.img['pet'+this.view.kind]:this.now();if(v==='pet')this.get('pet'+this.view.kind);if(i){this.wide(g,i);return;}}else this.at=null;
  const land=f.w>f.h*1.12,near=v==='party'||v==='moment',/* 가까이 볼 때는 앞뜰이나 그 자리만 크게 */len=v==='party'?10:near?13.5:24.6,mx=v==='party'?4.8:near&&this.view.at?clamp(this.view.at[0],6.6,17.4):12,k=land?Math.min(f.w/len,f.h/12.6):Math.min(f.w/12.6,f.h/len),cx=f.x+f.w/2-(land?(mx-12)*k:0),cy=f.y+f.h/2+(land?0:(mx-12)*k),P=(x,y)=>land?[cx+(x-12)*k,cy+(y-6)*k]:[cx+(y-6)*k,cy-(x-12)*k];this.pt=P;
  g.save();g.translate(cx,cy);if(!land)g.rotate(-Math.PI/2);if(this.floor)g.drawImage(this.floor,-12*k,-6*k,24*k,12*k);g.fillStyle='#a9b7bd';for(const y of [3.6,7.6])g.fillRect(-4.5*k,(y-6)*k,8*k,.8*k);g.fillStyle='#d9ab55';g.beginPath();g.arc(9.5*k,0,.5*k,0,7);g.fill();if(this.S)for(let l=0;l<3;l++)if(this.S.lamp[l]>=1){g.fillStyle='rgba(255,190,90,.3)';g.fillRect(-4.5*k,([0,4.5,8.5][l]-6)*k,8*k,3.4*k);}g.restore();
  const S=this.S,a=S&&!this.still?clamp(this.acc/B.DT,0,1):1,L=S?S.U.map((u,i)=>({kind:u.kind,u,i,x:mix(this.prev[i][0],u.x,a),y:mix(this.prev[i][1],u.y,a)})).filter(c=>c.kind>=0&&c.u.alive):this.cr,fs=this.w<620?11:13;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const A=this.img.cast;L.sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1]);
  for(const c of L){const K=B.KIND[c.kind],p=P(c.x,c.y),z=Math.max(k*2.75,this.w<620?72:92),r=z*TOP[c.kind];if(A){g.globalAlpha=c.u&&c.u.hide>0?.4:1;g.drawImage(A,(c.kind%6)*200,(c.kind/6|0)*200,200,200,p[0]-z/2,p[1]-z*.74,z,z);g.globalAlpha=1;}
   const txt=(t,x,y,cl)=>{g.font=`${fs}px ${G.FONT||'sans-serif'}`;g.lineWidth=3;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText(t,x,y);g.fillStyle=cl||'#f9edcd';g.fillText(t,x,y);};
   if(c.u){const w=this.w<620?26:38;g.fillStyle='rgba(12,32,44,.8)';g.fillRect(p[0]-w/2,p[1]-r-7,w,5);g.fillStyle=K.side?'#f0a04b':'#7fd3bd';g.fillRect(p[0]-w/2+1,p[1]-r-6,(w-2)*clamp(c.u.hp/c.u.max,0,1),3);const nm=this.label&&this.label(c.i,c.u);if(nm)txt(nm.t,p[0],p[1]-r-16,nm.c);}else txt(K.n,p[0],p[1]-r-5);}
  for(const q2 of this.pops){const p=P(q2.x,q2.y);g.globalAlpha=1-q2.t*q2.t;g.font=`${q2.big?fs+5:fs+1}px ${G.FONT||'sans-serif'}`;g.lineWidth=3;g.strokeStyle='rgba(12,32,44,.85)';g.strokeText(q2.txt,p[0],p[1]-6-30*q2.t);g.fillStyle=q2.c;g.fillText(q2.txt,p[0],p[1]-6-30*q2.t);}g.globalAlpha=1;
  if(S&&S.crown>.05&&!S.over){const p=P(B.CX,B.CY);g.strokeStyle='#ff6f7d';g.lineWidth=5;g.beginPath();g.arc(p[0],p[1],k*.95,-Math.PI/2,-Math.PI/2+6.283*Math.min(1,S.crown/B.CROWN));g.stroke();}
  if(this.mark){const c=this.mark[2]==null?null:L.find(c=>c.i===this.mark[2]&&c.u),p=P(c?this.mark[0]=c.x:this.mark[0],c?this.mark[1]=c.y:this.mark[1]);g.strokeStyle='#ff8f9a';g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],k*1.5*(1+.05*Math.sin(this.t*5)),0,7);g.stroke();}
  if(this.inset)this.face(g,this.inset.x,this.inset.y,this.inset.w,this.inset.h);}
}
G.Flat=Flat;
})(typeof globalThis!=='undefined'?globalThis:self);
