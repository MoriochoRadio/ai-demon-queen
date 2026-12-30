// 하룻밤 전투의 규칙. 화면, 연습, 측정이 모두 이 파일 하나를 씁니다.
// 자리: x 0(성문) ~ 24(성 안쪽), y 0 ~ 12. 가운데에 벽 둘이 있어 복도가 셋입니다.
(function(G){'use strict';
const W=24,H=12,DT=0.1,NIGHT=70,CROWN=4,CX=21.5,CY=6,BEDX=22.6,BEDY=1.3;
const WX0=7.5,WX1=15.5,LANE=[[0,3.5],[4.5,7.5],[8.5,12]],LY=[1.75,6,10.25];
// 몬스터 여섯, 용사 여섯. 숫자는 체력, 한 방, 쉬는 시간, 닿는 거리, 빠르기, 몸 크기, 무게
const KIND=[
 {k:'mungchi',n:'뭉치',side:0,hp:247,dmg:15,cd:1.6,range:1.5,speed:1.35,r:.75,m:6},
 {k:'dalgrak',n:'달그락',side:0,hp:124,dmg:12,cd:.9,range:1.2,speed:2.0,r:.45,m:2},
 {k:'kkambak',n:'깜빡',side:0,hp:81,dmg:9,cd:.6,range:1.0,speed:3.3,r:.4,m:1,fly:1},
 {k:'mallang',n:'말랑',side:0,hp:162,dmg:7,cd:1.0,range:1.2,speed:1.7,r:.55,m:3},
 {k:'horong',n:'호롱',side:0,hp:86,dmg:14,cd:1.4,range:5.5,speed:2.0,r:.4,m:1},
 {k:'pogeun',n:'포근',side:0,hp:117,dmg:5,cd:1.3,range:4.5,speed:1.7,r:.5,m:2,heal:9},
 {k:'knight',n:'기사',side:1,hp:195,dmg:11,cd:1.0,range:1.2,speed:1.75,r:.55,m:5,armor:.27},
 {k:'rogue',n:'도적',side:1,hp:108,dmg:13,cd:.7,range:1.1,speed:2.8,r:.4,m:1},
 {k:'priest',n:'사제',side:1,hp:107,dmg:5,cd:1.25,range:4.5,speed:1.8,r:.45,m:1,heal:8.5},
 {k:'mage',n:'마법사',side:1,hp:101,dmg:19,cd:2.6,range:6,speed:1.7,r:.45,m:1,splash:1.6},
 {k:'archer',n:'궁수',side:1,hp:104,dmg:13,cd:1.3,range:7,speed:2.0,r:.45,m:1},
 {k:'monk',n:'권사',side:1,hp:146,dmg:9,cd:.55,range:1.1,speed:2.2,r:.45,m:2}];
const SPELL=[{k:'hand',n:'그림자 손',cd:9},{k:'star',n:'별똥별',cd:13},{k:'veil',n:'장막',cd:11},{k:'call',n:'부르기',cd:12}];
function rng(a){return {s:a>>>0,next(){let t=this.s=(this.s+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}};}
const region=(x,y)=>x<WX0?0:x>WX1?4:y<4?1:y<8?2:3;
function unit(kind,x,y,mul){const K=KIND[kind],hp=K.hp*(mul?mul.hp:1);return{kind,side:K.side,x,y,vx:0,vy:0,hp,max:hp,dmg:K.dmg*(mul?mul.dmg:1),heal:(K.heal||0)*(mul?mul.dmg:1),cd:0,ab:0,root:0,stun:0,slow:0,veil:0,hide:0,down:0,used:0,alive:true,order:0,tgt:-1,face:K.side?1:-1,flash:0,hurtBy:-1,spree:0};}
// monsters:[kind x4], heroes:[kind x3~4], star: 용사 세기 배율, bond: 몬스터별 배율
function create(o){const R=rng(o.seed||1),S={R,t:0,k:0,crown:0,over:0,win:0,U:[],nh:o.heroes.length,sp:[2,4,3,5],haste:o.haste||1,gcd:0,stars:[],ev:o.rec?[]:null,rec:!!o.rec,
  // 배우는 데 쓰는 집계: 이번 1초 동안 일어난 일
  A:{},holder:-1,shots:[],lamp:[0,0,0]};
 const start=[[9,3],[9.5,6],[17,6],[18,9]];
 for(let i=0;i<4;i++){const kd=o.monsters[i];if(kd==null||kd<0){const u=unit(0,30,6);u.alive=false;u.hp=0;u.kind=-1;S.U.push(u);continue;}const b=1+.04*((o.bond&&o.bond[i])||0);S.U.push(unit(kd,start[i][0]+1.5,[1.75,6,8,10.25][i]*.6+6*.4,{hp:b,dmg:b}));}
 const st=o.star||1,m={hp:st,dmg:1+(st-1)*.7};
 for(let i=0;i<4;i++){const kd=o.heroes[i];if(kd==null){const u=unit(6,-9,6);u.alive=false;u.hp=0;u.kind=-1;S.U.push(u);continue;}S.U.push(unit(kd,.6+.5*R.next(),2.4+i*2.4+R.next()-.5,m));}
 clearA(S);return S;}
function clearA(S){const A=S.A;A.dmgH=0;A.dmgM=0;A.koH=0;A.koM=0;A.front=0;A.trick=0;A.save=0;A.crown=0;A.deep=0;A.guard=0;}
function copy(S){const T=Object.assign({},S);T.R=rng(0);T.R.s=S.R.s;T.U=S.U.map(u=>Object.assign({},u));T.sp=S.sp.slice();T.lamp=S.lamp.slice();T.stars=S.stars.map(s=>Object.assign({},s));T.A=Object.assign({},S.A);T.ev=null;T.rec=false;T.shots=[];return T;}
const d2=(a,b)=>{const x=a.x-b.x,y=a.y-b.y;return x*x+y*y},dist=(a,b)=>Math.sqrt(d2(a,b));
function hitsWall(x0,y0,x1,y1){ // 벽 둘(y 3.5~4.5, 7.5~8.5)과 선분
 if((x0<WX0&&x1<WX0)||(x0>WX1&&x1>WX1))return false;
 for(let w=0;w<2;w++){const a=w?7.5:3.5,b=w?8.5:4.5;let t0=0,t1=1;const dx=x1-x0,dy=y1-y0;
  if(Math.abs(dx)<1e-9){if(x0<WX0||x0>WX1)continue;}else{let p=(WX0-x0)/dx,q=(WX1-x0)/dx;if(p>q){const z=p;p=q;q=z;}t0=Math.max(t0,p);t1=Math.min(t1,q);}
  if(Math.abs(dy)<1e-9){if(y0<a||y0>b)continue;}else{let p=(a-y0)/dy,q=(b-y0)/dy;if(p>q){const z=p;p=q;q=z;}t0=Math.max(t0,p);t1=Math.min(t1,q);}
  if(t0<t1)return true;}
 return false;}
let NX=0,NY=0; // 다음에 디딜 곳
function route(u,tx,ty,lane){const K=KIND[u.kind];NX=tx;NY=ty;if(K.fly)return;const a=region(u.x,u.y),b=region(tx,ty);if(a===b)return;
 const into=k=>{const l=LANE[k-1];return Math.min(l[1]-.6,Math.max(l[0]+.6,u.y));};
 if(a===0||a===4){let k=(b===0||b===4)?lane:b;if(!k){let best=1e9;for(let i=1;i<4;i++){const y=LY[i-1],c=Math.abs(u.y-y)+Math.abs(ty-y);if(c<best){best=c;k=i;}}}
  NY=into(k);NX=a===0?WX0+.25:WX1-.25;const l=LANE[k-1];if(u.y>l[0]+.3&&u.y<l[1]-.3){NX=a===0?WX1+.25:WX0-.25;}return;}
 // 복도 안
 let left;if(b===0)left=true;else if(b===4)left=false;else left=(u.x-WX0)+(tx-WX0)<(WX1-u.x)+(WX1-tx);
 NX=left?WX0-.3:WX1+.3;NY=u.y;}
function say(S,k,a,b,v){if(S.rec)S.ev.push({t:+S.t.toFixed(1),k,a,b,v});}
// 몬스터는 어두울수록 셉니다. 앞뜰은 모닥불이 밝고, 막는 이 없이 복도를 지나간 용사는 등불을 켜서 성 안을 밝힙니다.
const FIRE=1.8,LX=11.5;
function dark(S,x,y){const r=region(x,y);if(r===0)return .88;if(r===4)return 1.24-.15*((S.lamp[0]>=1)+(S.lamp[1]>=1)+(S.lamp[2]>=1));return S.lamp[r-1]>=1?.85:1.06;}
function hurt(S,i,j,d,how){ // i가 j를 때림. i<0이면 마왕
 const u=S.U[j],K=KIND[u.kind];if(!u.alive||u.down>0)return 0;if(K.armor)d*=1-K.armor;if(i>=0&&i<4)d*=dark(S,S.U[i].x,S.U[i].y);
 if(u.side===1&&u.kind!==6)for(let q=4;q<8;q++){const g=S.U[q];if(g.alive&&g.kind===6&&d2(g,u)<3.2){d*=.85;break;}}
 if(u.veil>0){const s=Math.min(u.veil,d);u.veil-=s;d-=s;if(u.side===0)S.A.save+=s/100;}
 if(d<=0)return 0;d=Math.min(d,u.hp);u.hp-=d;u.flash=.18;u.hide=0;u.hurtBy=i;
 if(u.side===1){S.A.dmgH+=d/100;if(u.x<WX0)S.A.front+=d/100;else if(u.x>WX1)S.A.guard+=d/100;S.A.trick+=(u.kind===8||u.kind===9||u.kind===10?1:u.kind===7?0:-.8)*d/100;}else S.A.dmgM+=d/100;
 if(S.rec){say(S,'hit',i,j,+d.toFixed(1));}
 if(u.hp<=0){
  if(u.kind===1&&!u.used){u.used=1;u.down=6;u.hp=0;say(S,'crumble',i,j);return d;}
  u.alive=false;if(u.side===1)S.A.koH++;else S.A.koM++;say(S,'ko',i,j);}
 return d;}
const seen=(e,u)=>e.alive&&e.down<=0&&(e.hide<=0||d2(e,u)<1.5);
function nearest(S,u,max,x,y,maxP){let b=-1,bd=max*max;const s=u.side?0:4;for(let j=s;j<s+4;j++){const e=S.U[j];if(!seen(e,u))continue;const d=d2(e,u);if(d<bd){if(maxP){const dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy>maxP*maxP)continue;}bd=d;b=j;}}return b;}
// 명령. 몬스터: 0 앞뜰, 1~3 복도, 4 왕좌, 5~8 용사 하나 쫓기, 9 물러나 쉬기
//       용사:   0~2 복도로 나아가기, 3 왕관으로 돌진, 4~7 몬스터 하나 노리기, 8 뭉치기, 9 물러서기
const POST=[[4.8,6],[11.5,1.75],[11.5,6],[11.5,10.25],[19.4,6]];
function think(S,i){const u=S.U[i];let tx=u.x,ty=u.y,lane=0,foe=-1;const o=u.order,K=KIND[u.kind];
 if(u.side===0){
  if(o<5){const p=POST[o];tx=p[0];ty=p[1];foe=nearest(S,u,o===4?5:6,tx,ty,o===0?4.6:4.2);if(foe<0)foe=nearest(S,u,1.8);}
  else if(o<9){const e=S.U[o-1];if(e.alive&&(e.hide<=0||d2(e,u)<1.5))foe=o-1;else{tx=e.alive?e.x:19;ty=e.alive?e.y:6;}}
  else{tx=BEDX;ty=BEDY;if(d2(u,{x:BEDX,y:BEDY})<2)foe=nearest(S,u,2);}
 }else{
  if(o<3){lane=o+1;tx=CX;ty=CY;if(u.x<WX0&&Math.abs(u.y-LY[o])>1.2){tx=WX0+.4;ty=LY[o];}foe=nearest(S,u,Math.max(2.2,K.range*.9));}
  else if(o===3){tx=CX-.4;ty=CY;const f=nearest(S,u,K.range);if(f>=0&&u.x<CX-3&&K.range>3)foe=f;else if(f>=0)u.tgt=f;if(dist(u,{x:CX,y:CY})<1.4)foe=f;}
  else if(o<8){const e=S.U[o-4];if(e.alive&&e.down<=0)foe=o-4;else{tx=CX;ty=CY;foe=nearest(S,u,3);}}
  else if(o===8){let n=0,x=0,y=0,lead=0;for(let j=4;j<8;j++){const e=S.U[j];if(e.alive){n++;x+=e.x;y+=e.y;if(e.kind===6)lead=j;}}if(lead&&lead!==i){tx=S.U[lead].x-.8;ty=S.U[lead].y;}else{tx=x/n+.5;ty=y/n;}if(tx>WX0&&tx<WX1){lane=region(tx,ty);}foe=nearest(S,u,K.range);}
  else{let e=nearest(S,u,5);if(e>=0){tx=Math.max(.5,u.x-(S.U[e].x-u.x>0?3:-1));ty=u.y+(u.y>S.U[e].y?1:-1);}else{tx=Math.max(.5,u.x-2);}foe=K.range>3?nearest(S,u,K.range):-1;if(foe>=0&&dist(u,S.U[foe])<2.5)foe=-1;}
 }
 u.foe=foe;u.gx=tx;u.gy=ty;u.lane=lane;}
function tick(S){const U=S.U;S.t+=DT;S.k++;
 for(let s=0;s<4;s++)if(S.sp[s]>0)S.sp[s]-=DT;if(S.gcd>0)S.gcd-=DT;
 for(let i=0;i<8;i++){const u=U[i];if(!u.alive)continue;
  if(u.down>0){u.down-=DT;if(u.down<=0){u.hp=u.max*.45;u.down=0;say(S,'rebuild',i,i);}continue;}
  if(u.cd>0)u.cd-=DT;if(u.ab>0)u.ab-=DT;if(u.root>0)u.root-=DT;if(u.slow>0)u.slow-=DT;if(u.hide>0)u.hide-=DT;if(u.flash>0)u.flash-=DT;if(u.veil>0)u.veil=Math.max(0,u.veil-5*DT);
  if(u.side===1&&u.x<WX0&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+FIRE*DT);
  if(u.stun>0){u.stun-=DT;continue;}
  const K=KIND[u.kind];if(S.k%3===i%3||u.foe===undefined)think(S,i);
  let foe=u.foe;if(foe>=0&&!U[foe].alive)foe=-1;
  // 치유
  if(K.heal&&u.cd<=0){let b=-1,bv=.93;const s=u.side?4:0;for(let j=s;j<s+4;j++){const f=U[j];if(!f.alive||f.down>0)continue;const v=f.hp/f.max;if(v<bv&&d2(f,u)<K.range*K.range){bv=v;b=j;}}
   if(b>=0){const f=U[b],h=Math.min(u.heal,f.max-f.hp);f.hp+=h;u.cd=K.cd;say(S,'heal',i,b,+h.toFixed(1));}}
  // 재주
  if(u.ab<=0){
   if(u.kind===0){let n=0;for(let j=4;j<8;j++)if(U[j].alive&&d2(U[j],u)<3.6)n++;if(n){u.ab=7;say(S,'slam',i,-1);for(let j=4;j<8;j++)if(U[j].alive&&d2(U[j],u)<3.6){U[j].stun=Math.max(U[j].stun,.8);hurt(S,i,j,12,1);}}}
   else if(u.kind===6&&foe>=0&&d2(U[foe],u)<2){const e=U[foe];u.ab=8;const d=dist(e,u)||1,k=1.3/Math.sqrt(KIND[e.kind].m);e.x+=(e.x-u.x)/d*k;e.y+=(e.y-u.y)/d*k;e.stun=.7;fix(e);say(S,'bash',i,foe);hurt(S,i,foe,8);}
   else if(u.kind===7&&u.order<4&&nearest(S,u,2.6)<0&&u.x<19){u.ab=14;u.hide=4.5;say(S,'hide',i,-1);}
   else if(u.kind===11&&foe>=0){const e=U[foe],d=dist(e,u);if(d>2.4&&d<5.5&&!hitsWall(u.x,u.y,e.x,e.y)&&u.root<=0){u.ab=9;u.x=e.x-(e.x-u.x)/d*.9;u.y=e.y-(e.y-u.y)/d*.9;fix(u);say(S,'leap',i,foe);hurt(S,i,foe,10);}}
  }
  // 때리기
  let moving=true;
  if(foe>=0){const e=U[foe],d=dist(e,u),rr=K.range+(K.range<2?KIND[e.kind].r*.5:0);
   if(d<=rr&&(K.range<2||!hitsWall(u.x,u.y,e.x,e.y))){moving=false;u.face=e.x>u.x?1:-1;
    if(u.cd<=0){u.cd=K.cd;u.swing=.2;let dm=u.dmg;if(K.range>2&&S.rec)S.shots.push({x:u.x,y:u.y,j:foe,t:S.t,kind:u.kind});
     if(u.kind===2&&(e.kind===8||e.kind===9||e.kind===10)){dm*=1.6;e.cd+=.3;}
     if(u.kind===7&&e.foe!==i)dm*=1.35; // 도적은 자기를 안 보는 상대에게 강함
     if(K.splash){for(let j=0;j<4;j++){const f=U[j];if(f.alive&&d2(f,e)<K.splash*K.splash)hurt(S,i,j,j===foe?dm:dm*.75);}}
     else hurt(S,i,foe,dm);
     if(u.kind===3&&e.alive)e.slow=1.2;}
    if(K.range>3&&d<2.2&&u.side===1&&u.order===9)moving=true;}
   else{u.gx=e.x;u.gy=e.y;}}
  else if(u.tgt>=0){const e=U[u.tgt];if(e.alive&&u.cd<=0&&dist(e,u)<K.range+.3&&!hitsWall(u.x,u.y,e.x,e.y)){u.cd=K.cd;hurt(S,i,u.tgt,u.dmg*.7);}u.tgt=-1;}
  // 침대에서 쉬기
  if(u.side===0&&u.order===9&&foe<0&&Math.abs(u.x-BEDX)<1.4&&Math.abs(u.y-BEDY)<1.4){u.hp=Math.min(u.max,u.hp+5*DT);}
  // 걷기
  if(moving&&u.root<=0){route(u,u.gx,u.gy,u.lane);let dx=NX-u.x,dy=NY-u.y,d=Math.sqrt(dx*dx+dy*dy);
   if(d>.12){let v=K.speed;if(u.slow>0)v*=.55;if(!K.fly&&u.hide<=0){const s=u.side?0:4;for(let j=s;j<s+4;j++){const e=U[j];if(e.alive&&e.down<=0&&e.stun<=0&&e.root<=0&&j!==foe&&KIND[e.kind].range<2&&KIND[e.kind].m>1&&d2(e,u)<1.9){v*=.45;break;}}}
    const st=Math.min(d,v*DT);u.x+=dx/d*st;u.y+=dy/d*st;if(Math.abs(dx)>.2)u.face=dx>0?1:-1;}}
 }
 // 몸 부딪힘
 for(let i=0;i<8;i++){const a=U[i];if(!a.alive||a.down>0||KIND[a.kind].fly)continue;for(let j=i+1;j<8;j++){const b=U[j];if(!b.alive||b.down>0||KIND[b.kind].fly)continue;const r=KIND[a.kind].r+KIND[b.kind].r,dd=d2(a,b);if(dd<r*r){const d=Math.sqrt(dd)||.01,ma=KIND[a.kind].m,mb=KIND[b.kind].m,p=(r-d)*.6;const nx=(b.x-a.x)/d||.1,ny=(b.y-a.y)/d||.1;a.x-=nx*p*mb/(ma+mb);a.y-=ny*p*mb/(ma+mb);b.x+=nx*p*ma/(ma+mb);b.y+=ny*p*ma/(ma+mb);}}}
 for(let i=0;i<8;i++)if(U[i].alive)fix(U[i]);
 // 별똥별 떨어지기
 for(let q=S.stars.length-1;q>=0;q--){const s=S.stars[q];s.t-=DT;if(s.t<=0){let n=0;for(let j=4;j<8;j++){const u=U[j];if(u.alive&&(u.x-s.x)**2+(u.y-s.y)**2<3.6){n++;hurt(S,-1,j,36,1);}}say(S,'boom',-1,-1,n);S.stars.splice(q,1);}}
 // 등불
 for(let l=0;l<3;l++){let h=0,m=0;for(let j=0;j<8;j++){const u=U[j];if(!u.alive||u.down>0)continue;const q=(u.x-LX)**2+(u.y-LY[l])**2;if(j<4){if(q<5)m=1;}else if(q<3)h=1;}
  const v=S.lamp[l];if(h&&!m&&v<1){S.lamp[l]=Math.min(1,v+DT);if(S.lamp[l]>=1)say(S,'light',-1,-1,l);}else if(m&&!h&&v>0){S.lamp[l]=Math.max(0,v-DT*.6);if(v>=1)S.lamp[l]=.99;if(S.lamp[l]<=0)say(S,'dark',-1,-1,l);}}
 // 왕관
 let grab=0,who=-1;for(let j=4;j<8;j++){const u=U[j];if(u.alive&&u.stun<=0&&u.root<=0&&(u.x-CX)**2+(u.y-CY)**2<2.6){const g=u.kind===7?1.4:1;if(g>grab||who<0)who=j;grab+=g;u.hide=0;}}
 if(grab>0){if(S.holder!==who){S.holder=who;say(S,'grab',who,-1);}S.crown+=Math.min(2,grab)*DT;S.A.crown+=Math.min(2,grab)*DT/CROWN;
  if(S.k%12===0){hurt(S,-1,who,8);say(S,'bonk',-1,who);}}else{S.holder=-1;S.crown=Math.max(0,S.crown-.1*DT);}
 let hs=0;for(let j=4;j<8;j++)if(U[j].alive){hs++;S.A.deep+=U[j].x/W*DT*.02;}
 if(S.crown>=CROWN){S.over=1;S.win=0;say(S,'lost',who,-1);}else if(!hs){S.over=1;S.win=1;say(S,'won',-1,-1,'ko');}else if(S.t>=NIGHT){S.over=1;S.win=1;say(S,'won',-1,-1,'dawn');}}
function fix(u){if(u.x<.3)u.x=.3;if(u.x>W-.3)u.x=W-.3;if(u.y<.4)u.y=.4;if(u.y>H-.4)u.y=H-.4;if(KIND[u.kind].fly)return;
 if(u.x>WX0&&u.x<WX1){for(let w=0;w<2;w++){const a=w?7.5:3.5,b=w?8.5:4.5;if(u.y>a-.25&&u.y<b+.25){const up=u.y-(a-.25),dn=b+.25-u.y,l=u.x-WX0,r=WX1-u.x,m=Math.min(up,dn,l,r);if(m===l)u.x=WX0-.01;else if(m===r)u.x=WX1+.01;else if(m===up)u.y=a-.25;else u.y=b+.25;}}}}
// 마왕의 마법. s: 0 그림자 손(용사), 1 별똥별(용사), 2 장막(몬스터), 3 부르기(몬스터)
function cast(S,s,t){if(S.sp[s]>0||S.gcd>0)return false;const u=S.U[t];if(!u||!u.alive||u.down>0)return false;S.sp[s]=SPELL[s].cd*S.haste;S.gcd=2;say(S,'cast',s,t);
 if(s===0){u.root=2.4;u.hide=0;}else if(s===1)S.stars.push({x:u.x,y:u.y,t:1.1});else if(s===2)u.veil=50;else{u.x=CX-1.6;u.y=CY+(S.R.next()-.5)*2;fix(u);}return true;}
G.Battle={W,H,DT,NIGHT,CROWN,CX,CY,BEDX,BEDY,WX0,WX1,LANE,LY,KIND,SPELL,POST,rng,create,copy,tick,cast,dark,LX,FIRE,region,dist,hitsWall,clearA};
})(typeof globalThis!=='undefined'?globalThis:self);
