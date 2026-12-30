// 마왕과 용사의 머리. 아는 것(특징)을 숫자로 바꾸고, 작은 신경망으로 고르고, PPO로 배웁니다.
(function(G){'use strict';
const B=G.Battle,F=43,FS=30,FV=49,HID=24,HS=16,HV=32,STEP=15;
const NO=10,NSP=17; // 명령 10가지, 마법 후보 17가지(아끼기 + 마법 4 x 대상 4)
// ---- 신경망: 입력 -> tanh 층 -> 점수 하나. 후보마다 한 번씩 돌립니다. ----
function net(nin,nh,rnd,small){const n=nin*nh+nh+nh+1,w=new Float32Array(n);if(rnd){for(let i=0;i<nin*nh;i++)w[i]=(rnd()*2-1)*.35;for(let i=0;i<nh;i++)w[nin*nh+nh+i]=(rnd()*2-1)*(small||.05);}return{nin,nh,w};}
const nets=(rnd)=>({ord:net(F,HID,rnd),spell:net(FS,HS,rnd),val:net(FV,HV,rnd)});
const cloneNet=a=>({nin:a.nin,nh:a.nh,w:a.w.slice()});
const cloneMind=m=>({ord:cloneNet(m.ord),spell:cloneNet(m.spell),val:cloneNet(m.val)});
function fwd(N,x,xo,h,ho){const{nin,nh,w}=N,bo=nin*nh,vo=bo+nh;for(let j=0;j<nh;j++)h[ho+j]=w[bo+j];
 for(let i=0;i<nin;i++){const v=x[xo+i];if(v===0)continue;const r=i*nh;for(let j=0;j<nh;j++)h[ho+j]+=v*w[r+j];}
 let s=w[vo+nh];for(let j=0;j<nh;j++){const t=Math.tanh(h[ho+j]);h[ho+j]=t;s+=t*w[vo+j];}return s;}
function bwd(N,x,xo,h,ho,g,gr){const{nin,nh,w}=N,bo=nin*nh,vo=bo+nh;gr[vo+nh]+=g;const d=TMP;for(let j=0;j<nh;j++){const t=h[ho+j];gr[vo+j]+=g*t;d[j]=g*w[vo+j]*(1-t*t);gr[bo+j]+=d[j];}
 for(let i=0;i<nin;i++){const v=x[xo+i];if(v===0)continue;const r=i*nh;for(let j=0;j<nh;j++)gr[r+j]+=v*d[j];}}
const TMP=new Float32Array(64);
// ---- 아는 것 ----
const near=(S,s,x,y,r)=>{let n=0;for(let j=s;j<s+4;j++){const u=S.U[j];if(u.alive&&u.down<=0&&(u.x-x)**2+(u.y-y)**2<r*r)n++;}return n;};
function counts(S,c){c.fill(0);for(let j=0;j<8;j++){const u=S.U[j];if(u.alive&&u.down<=0)c[(j>3?5:0)+B.region(u.x,u.y)]++;}return c;}
const CN=new Float64Array(10);
let G0={};
function common(S){const c=counts(S,CN);let ha=0,ma=0,mx=0,kn=0,pr=0;for(let j=0;j<4;j++)if(S.U[j].alive)ma++;for(let j=4;j<8;j++){const u=S.U[j];if(u.alive){ha++;if(u.hide<=0&&u.x>mx)mx=u.x;if(u.kind===6)kn=1;if(u.kind===8)pr=1;}}G0.c=c;G0.ha=ha;G0.ma=ma;G0.mx=mx;G0.kn=kn;G0.pr=pr;G0.nt=near(S,0,B.CX,B.CY,4);return G0;}
function minE(S,u){let b=12;const s=u.side?0:4;for(let j=s;j<s+4;j++){const e=S.U[j];if(e.alive&&e.down<=0&&(e.hide<=0)){const d=B.dist(e,u);if(d<b)b=d;}}return b/12;}
// 몬스터 i의 명령 후보 10개. X에 특징을, M에 할 수 있는지를 적습니다.
function obsM(S,i,X,o0,M,m0){const u=S.U[i],g=common(S),me=minE(S,u),hp=u.hp/u.max;X.fill(0,o0,o0+NO*F);
 for(let o=0;o<NO;o++){const p=o0+o*F;let ok=1,tx,ty;
  if(o<5){tx=B.POST[o][0];ty=B.POST[o][1];}else if(o<9){const e=S.U[o-1];ok=e.alive&&e.hide<=0?1:0;tx=e.x;ty=e.y;}else{tx=B.BEDX;ty=B.BEDY;ok=hp<.8?1:0;}
  M[m0+o]=ok;if(!ok)continue;
  X[p]=1;X[p+1+u.kind]=1;const kd=o===0?0:o<4?1:o===4?2:o<9?3:4;X[p+7+kd]=1;X[p+12]=hp;X[p+13]=Math.hypot(tx-u.x,ty-u.y)/12;X[p+14]=u.order===o?1:0;
  let sm=0;for(let j=0;j<4;j++)if(j!==i&&S.U[j].alive&&S.U[j].order===o)sm++;X[p+15]=sm/2;
  if(kd<3){X[p+16]=near(S,4,tx,ty,4.5)/2;let ps=0;for(let j=4;j<8;j++){const e=S.U[j];if(e.alive&&e.hide<=0&&e.x>tx+2)ps++;}X[p+17]=ps/2;X[p+18]=g.c[5+(kd===0?0:kd===1?o:4)]/2;if(kd===1)X[p+41]=S.lamp[o-1];}X[p+42]=(S.lamp[0]+S.lamp[1]+S.lamp[2])/3;
  X[p+19]=me;
  if(kd===3){const e=S.U[o-1];X[p+20+e.kind-6]=1;X[p+26]=e.hp/150;X[p+27]=Math.hypot(e.x-B.CX,e.y-B.CY)/20;X[p+28]=e.root>0||e.stun>0?1:0;X[p+29]=(near(S,4,e.x,e.y,2.6)-1)/2;X[p+30]=sm/2;X[p+36]=g.kn&&e.kind!==6?1:0;X[p+37]=g.pr&&e.kind!==8?1:0;X[p+40]=S.crown>0&&X[p+27]<.1?1:0;}
  X[p+31]=S.crown/2;X[p+32]=g.ha/4;X[p+33]=g.ma/4;X[p+34]=g.mx/24;X[p+35]=S.t/70;X[p+38]=kd===4&&hp<.35?1:0;X[p+39]=g.nt/3;}}
// 용사 i의 명령 후보
function obsH(S,i,X,o0,M,m0){const u=S.U[i],g=common(S),me=minE(S,u),hp=u.hp/u.max;X.fill(0,o0,o0+NO*F);let ax=0,an=0;for(let j=4;j<8;j++)if(j!==i&&S.U[j].alive){ax+=S.U[j].x;an++;}ax=an?ax/an:u.x;const nr=(near(S,4,u.x,u.y,3)-1)/2,dt=Math.hypot(u.x-B.CX,u.y-B.CY)/20;
 for(let o=0;o<NO;o++){const p=o0+o*F;let ok=1,tx=B.CX,ty=B.CY;const kd=o<3?0:o===3?1:o<8?2:o===8?3:4;
  if(kd===0){ty=B.LY[o];tx=11.5;ok=u.x<15?1:0;}else if(kd===2){const e=S.U[o-4];ok=e.alive&&e.down<=0?1:0;tx=e.x;ty=e.y;}else if(kd===3){ok=an?1:0;tx=ax;ty=u.y;}
  M[m0+o]=ok;if(!ok)continue;
  X[p]=1;X[p+1+u.kind-6]=1;X[p+7+kd]=1;X[p+12]=hp;X[p+13]=Math.hypot(tx-u.x,ty-u.y)/12;X[p+14]=u.order===o?1:0;let sm=0;for(let j=4;j<8;j++)if(j!==i&&S.U[j].alive&&S.U[j].order===o)sm++;X[p+15]=sm/2;
  if(kd===0){X[p+16]=g.c[1+o]/2;let w=0;for(let j=0;j<4;j++){const e=S.U[j];if(e.alive&&e.down<=0&&Math.abs(e.y-ty)<2.4)w+=e.hp/150;}X[p+17]=w/2;X[p+18]=Math.abs(ty-u.y)/8;X[p+41]=S.lamp[o];}X[p+42]=(S.lamp[0]+S.lamp[1]+S.lamp[2])/3;
  X[p+19]=me;
  if(kd===2){const e=S.U[o-4];X[p+20+e.kind]=1;X[p+26]=e.hp/150;X[p+27]=Math.hypot(e.x-B.CX,e.y-B.CY)/20;X[p+28]=(near(S,0,e.x,e.y,2.6)-1)/2;X[p+29]=sm/2;X[p+30]=e.veil>0?1:0;}
  X[p+31]=S.crown/2;X[p+32]=g.ha/4;X[p+33]=g.ma/4;X[p+34]=u.x/24;X[p+35]=S.t/70;X[p+36]=g.kn;X[p+37]=(ax-u.x)/10;X[p+38]=nr;X[p+39]=dt;X[p+40]=g.nt/3;}}
// 마법 후보: 0 아끼기, 1+4*s+t
function obsS(S,X,o0,M,m0){X.fill(0,o0,o0+NSP*FS);const g=common(S);let any=0;
 for(let c=0;c<NSP;c++){const p=o0+c*FS;if(c===0){M[m0]=1;X[p]=1;X[p+1]=1;}else{const s=(c-1)>>2,t=(c-1)&3,j=s<2?4+t:t,u=S.U[j];const ok=S.sp[s]<=0&&S.gcd<=0&&u.alive&&u.down<=0&&(u.hide<=0||s===2||s===3)?1:0;M[m0+c]=ok;if(!ok)continue;any=1;
   X[p]=1;X[p+2+s]=1;if(s<2)X[p+6+u.kind-6]=1;else X[p+12+u.kind]=1;X[p+18]=u.hp/u.max;X[p+19]=Math.hypot(u.x-B.CX,u.y-B.CY)/20;X[p+20]=near(S,4,u.x,u.y,2)/2;X[p+21]=near(S,0,u.x,u.y,2.5)/2;X[p+22]=minE(S,u);X[p+23]=u.root>0||u.stun>0||u.slow>0?1:0;X[p+24]=S.crown>0&&X[p+19]<.1?1:0;}
  X[p+25]=S.crown/2;X[p+26]=g.mx/24;X[p+27]=g.ha/4;X[p+28]=S.t/70;X[p+29]=g.nt/3;}
 return any;}
function obsV(S,X,o){X.fill(0,o,o+FV);const g=common(S);for(let j=0;j<8;j++){const u=S.U[j];if(!u.alive)continue;const h=u.down>0?.3:u.hp/u.max,k=u.kind;if(j<4){X[o+k]=h;X[o+6+k]=u.x/24;}else{X[o+12+k-6]=h*u.max/KINDHP[k];X[o+18+k-6]=u.x/24;}}
 for(let r=0;r<5;r++){X[o+24+r]=g.c[r]/2;X[o+29+r]=g.c[5+r]/2;}X[o+34]=S.crown/2;X[o+35]=S.t/70;for(let s=0;s<4;s++)X[o+36+s]=S.sp[s]<=0?1:0;X[o+40]=g.ha/4;X[o+41]=g.ma/4;X[o+42]=1;X[o+43]=g.mx/24;X[o+44]=S.crown>2?1:0;X[o+45]=S.U[4].alive?S.U[4].max/KINDHP[S.U[4].kind]-1:0;for(let l=0;l<3;l++)X[o+46+l]=S.lamp[l];}
const KINDHP=B.KIND.map(k=>k.hp);
// ---- 고르기 ----
const L=new Float64Array(32),P=new Float64Array(32);
function soft(N,n,nin,X,x0,M,m0,temp,bias,h){let mx=-1e9;for(let o=0;o<n;o++){if(!M[m0+o]){L[o]=-1e9;continue;}let v=fwd(N,X,x0+o*nin,h,0);if(bias)v+=bias[o]||0;v/=temp;L[o]=v;if(v>mx)mx=v;}let s=0;for(let o=0;o<n;o++){P[o]=L[o]<-1e8?0:Math.exp(L[o]-mx);s+=P[o];}for(let o=0;o<n;o++)P[o]/=s;return P;}
function pick(n,r){let c=0,last=0;for(let o=0;o<n;o++){if(P[o]<=0)continue;c+=P[o];last=o;if(r<c)return o;}return last;}
const HB=new Float32Array(64),X1=new Float32Array(NO*F),M1=new Uint8Array(NO),X2=new Float32Array(NSP*FS),M2=new Uint8Array(NSP),XV=new Float32Array(FV);
// 한쪽이 한 번 생각하기(연습이 아닌 실제 전투용). hint(i,o)는 플레이어의 귀띔
function decide(S,mind,side,R,temp,hint){const out={o:[],sp:0};for(let i=side?4:0;i<(side?8:4);i++){const u=S.U[i];if(!u.alive||u.down>0){out.o.push(-1);continue;}(side?obsH:obsM)(S,i,X1,0,M1,0);let b=null;if(hint){b=[];for(let o=0;o<NO;o++)b.push(hint.order(S,i,o));}soft(mind.ord,NO,F,X1,0,M1,0,temp,b,HB);u.order=pick(NO,R.next());out.o.push(u.order);}
 if(!side&&obsS(S,X2,0,M2,0)){let b=null;if(hint&&hint.spell){b=[];for(let c=0;c<NSP;c++)b.push(hint.spell(S,c));}soft(mind.spell,NSP,FS,X2,0,M2,0,temp,b,HB);const c=pick(NSP,R.next());if(c)B.cast(S,(c-1)>>2,((c-1)>>2)<2?4+((c-1)&3):(c-1)&3);out.sp=c;}return out;}
function value(S,mind){obsV(S,XV,0);return fwd(mind.val,XV,0,HB,0);}
function probs(S,mind,i){obsM(S,i,X1,0,M1,0);return Array.from(soft(mind.ord,NO,F,X1,0,M1,0,1,null,HB).slice(0,NO));}
// ---- 점수표. 성격(담력 b, 꾀 c, 정 m, 각 -1~1)이 마왕이 좋아하는 결과를 바꿉니다. ----
const TASTE0={b:0,c:0,m:0};
function reward(A,t){return .3*A.dmgH+.2*A.koH-.5*A.crown-(.12+.22*t.m-.06*t.b)*A.dmgM-(.2+.6*t.m-.12*t.b)*A.koM+(.28*t.b)*A.front+((t.c>0?2:.6)*t.c)*A.trick+(.1+.5*t.m)*A.save;}
// ---- 배우기(PPO) ----
function adam(n){return{m:new Float32Array(n),v:new Float32Array(n),t:0};}
function optim(mind){return{ord:adam(mind.ord.w.length),spell:adam(mind.spell.w.length),val:adam(mind.val.w.length)};}
function apply(N,g,a,lr,n,clip){let s=0;for(let i=0;i<g.length;i++){g[i]/=n;s+=g[i]*g[i];}s=Math.sqrt(s);const k=s>clip?clip/s:1;a.t++;const b1=1-Math.pow(.9,a.t),b2=1-Math.pow(.999,a.t);for(let i=0;i<g.length;i++){const q=g[i]*k;a.m[i]=.9*a.m[i]+.1*q;a.v[i]=.999*a.v[i]+.001*q*q;N.w[i]-=lr*(a.m[i]/b1)/(Math.sqrt(a.v[i]/b2)+1e-6);}g.fill(0);}
class Pool{constructor(cap,n,nin){this.cap=cap;this.n=n;this.nin=nin;this.X=new Float32Array(cap*n*nin);this.M=new Uint8Array(cap*n);this.a=new Uint8Array(cap);this.lp=new Float32Array(cap);this.adv=new Float32Array(cap);this.st=new Int32Array(cap);this.k=0;}}
// 연습장. learn: 0 마왕, 1 용사, 2 둘 다. make(R)이 판(상태)을 만들어 줍니다.
class Trainer{constructor(q,h,o){this.o=Object.assign({batch:48,epochs:2,lr:1.2e-3,ent:.012,gamma:.985,lam:.94,clip:.2,learn:0,taste:TASTE0,seed:1},o);this.m=[q,h];this.opt=[optim(q),optim(h)];this.R=B.rng(this.o.seed);this.games=0;const c=this.o.batch*52;this.po=[new Pool(c*4,NO,F),new Pool(c*4,NO,F)];this.ps=new Pool(c,NSP,FS);this.VX=new Float32Array(c*FV);this.V=[new Float32Array(c),new Float32Array(c)];this.r=[new Float32Array(c),new Float32Array(c)];this.ret=[new Float32Array(c),new Float32Array(c)];this.end=new Uint8Array(c);
  this.g=[0,1].map(s=>({ord:new Float32Array(this.m[s].ord.w.length),spell:new Float32Array(this.m[s].spell.w.length),val:new Float32Array(this.m[s].val.w.length)}));this.H=new Float32Array(NSP*HID);}
 batch(make){const o=this.o,R=this.R,po=this.po,ps=this.ps;po[0].k=po[1].k=ps.k=0;let k=0,wins=0,sum={frontT:0};const L0=o.learn!==1,L1=o.learn!==0;
  for(let g=0;g<o.batch;g++){const S=make(R),opp=S.opp;const hm=opp||this.m[1];
   while(!S.over){B.clearA(S);if(L0||L1){obsV(S,this.VX,k*FV);for(let s=0;s<2;s++)if(s?L1:L0)this.V[s][k]=fwd(this.m[s].val,this.VX,k*FV,HB,0);}
    for(let s=0;s<2;s++){const Ls=s?L1&&!opp:L0,p=po[s],N=(s?hm:S.oppQ||this.m[0]).ord;for(let i=s*4;i<s*4+4;i++){const u=S.U[i];if(!u.alive||u.down>0)continue;const X=Ls?p.X:X1,x0=Ls?p.k*NO*F:0,M=Ls?p.M:M1,m0=Ls?p.k*NO:0;(s?obsH:obsM)(S,i,X,x0,M,m0);soft(N,NO,F,X,x0,M,m0,1,null,HB);const a=pick(NO,R.next());u.order=a;if(Ls){p.a[p.k]=a;p.lp[p.k]=Math.log(P[a]);p.st[p.k]=k;p.k++;}}}
    {const X=L0?ps.X:X2,x0=L0?ps.k*NSP*FS:0,M=L0?ps.M:M2,m0=L0?ps.k*NSP:0;if(obsS(S,X,x0,M,m0)){soft((S.oppQ||this.m[0]).spell,NSP,FS,X,x0,M,m0,1,null,HB);const c=pick(NSP,R.next());if(L0){ps.a[ps.k]=c;ps.lp[ps.k]=Math.log(P[c]);ps.st[ps.k]=k;ps.k++;}if(c)B.cast(S,(c-1)>>2,((c-1)>>2)<2?4+((c-1)&3):(c-1)&3);}}
    for(let q=0;q<STEP&&!S.over;q++)B.tick(S);
    const e=S.over?(S.win?1:-1):0;this.r[0][k]=reward(S.A,o.taste)+e;this.r[1][k]=-reward(S.A,TASTE0)-e;this.end[k]=S.over;k++;}
   wins+=S.win;}
  this.games+=o.batch;
  for(let s=0;s<2;s++){if(!(s?L1:L0))continue;const V=this.V[s],r=this.r[s],ret=this.ret[s],ad=this.ret[s];let a=0;const A=this.adv||(this.adv=new Float32Array(V.length));for(let i=k-1;i>=0;i--){const nv=this.end[i]?0:V[i+1];if(this.end[i])a=0;const d=r[i]+o.gamma*nv-V[i];a=d+o.gamma*o.lam*a;A[i]=a;}
   let m=0,q=0;for(let i=0;i<k;i++)m+=A[i];m/=k;for(let i=0;i<k;i++)q+=(A[i]-m)**2;q=Math.sqrt(q/k)+1e-6;for(let i=0;i<k;i++)ret[i]=A[i]+V[i];
   const fill=p=>{for(let i=0;i<p.k;i++)p.adv[i]=(A[p.st[i]]-m)/q;};fill(po[s]);if(!s)fill(ps);
   for(let ep=0;ep<o.epochs;ep++){this.fit(this.m[s].ord,po[s],this.g[s].ord,this.opt[s].ord,NO,F,HID);if(!s)this.fit(this.m[0].spell,ps,this.g[0].spell,this.opt[0].spell,NSP,FS,HS);
    const N=this.m[s].val,gv=this.g[s].val,mb=512;let c=0;for(let z=0;z<k;z++){const i=(R.next()*k)|0,v=fwd(N,this.VX,i*FV,HB,0);bwd(N,this.VX,i*FV,HB,0,v-ret[i],gv);if(++c===mb){apply(N,gv,this.opt[s].val,o.lr*1.5,c,1);c=0;}}gv.fill(0);}}
  return{win:wins/o.batch,steps:k};}
 fit(N,p,g,a,n,nin,nh){const o=this.o,R=this.R,mb=768,H=this.H;let c=0;for(let z=0;z<p.k;z++){const i=(R.next()*p.k)|0,x0=i*n*nin,m0=i*n;let mx=-1e9;for(let q=0;q<n;q++){if(!p.M[m0+q]){L[q]=-1e9;continue;}const v=fwd(N,p.X,x0+q*nin,H,q*nh);L[q]=v;if(v>mx)mx=v;}
   let s=0;for(let q=0;q<n;q++){P[q]=p.M[m0+q]?Math.exp(L[q]-mx):0;s+=P[q];}let ent=0;for(let q=0;q<n;q++){P[q]/=s;if(P[q]>1e-9)ent-=P[q]*Math.log(P[q]);}
   const A=p.adv[i],t=p.a[i],ra=Math.exp(Math.log(P[t]+1e-9)-p.lp[i]);let co=0;if(!((ra>1+o.clip&&A>0)||(ra<1-o.clip&&A<0)))co=-A*ra;
   for(let q=0;q<n;q++){if(!p.M[m0+q])continue;const gl=co*((q===t?1:0)-P[q])+o.ent*P[q]*(Math.log(P[q]+1e-9)+ent);bwd(N,p.X,x0+q*nin,H,q*nh,gl,g);}
   if(++c===mb){apply(N,g,a,o.lr,c,.5);c=0;}}
  if(c>mb/3)apply(N,g,a,o.lr,c,.5);else g.fill(0);}}
// 깨달음 하나 새기기: 상황 S에서 몬스터 i가 명령 o를 고를 확률을 target까지 올림
function nudge(q,S,i,o,target){const N=q.ord,H=new Float32Array(NO*HID),g=new Float32Array(N.w.length);obsM(S,i,X1,0,M1,0);if(!M1[o])return 0;let p=0;for(let k=0;k<60;k++){soft(N,NO,F,X1,0,M1,0,1,null,HB);p=P[o];if(p>=target)break;const pr=Array.from(P.slice(0,NO));g.fill(0);let n=0;for(let a=0;a<NO;a++)if(M1[a]){fwd(N,X1,a*F,H,a*HID);bwd(N,X1,a*F,H,a*HID,pr[a]-(a===o?1:0),g);}for(let j=0;j<g.length;j++)n+=g[j]*g[j];n=Math.sqrt(n)+1e-6;for(let j=0;j<g.length;j++)N.w[j]-=.05*g[j]/n;}return p;}
// 배우지 않고 겨루기만. 이긴 비율
function duel(q,h,make,n,seed,temp,watch){const R=B.rng(seed);let w=0;for(let g=0;g<n;g++){const S=make(R);while(!S.over){decide(S,S.oppQ||q,0,R,temp||1);decide(S,S.opp||h,1,R,temp||1);for(let k=0;k<STEP&&!S.over;k++)B.tick(S);if(watch)watch(S);}w+=S.win;}return w/n;}
G.Mind={F,FS,FV,HID,HS,HV,STEP,NO,NSP,nets,net,fwd,cloneMind,obsM,obsH,obsS,obsV,decide,value,probs,reward,Trainer,duel,nudge,soft,TASTE0,optim};
})(typeof globalThis!=='undefined'?globalThis:self);
