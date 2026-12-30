// 밤과 낮: 용사 파티 고르기, 실제 전투 기록, 왜 졌는지 찾기, 꿈 연습, 용사들의 연습
(function(G){'use strict';
const B=G.Battle,M=G.Mind,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const mulOf=L=>.76+.06*(L-1);           // 별 하나에 체력 6%씩
// 조합마다 세기가 달라서(기사가 있으면 훨씬 어려움) 재 본 이길 비율로 맞춘 보정
const HANDI={'6789':0.008,'678a':0.045,'678b':-0.045,'679a':-0.056,'679b':-0.08,'67ab':-0.08,'689a':0.071,'689b':-0.048,'68ab':-0.03,'69ab':-0.049,'789a':0.16,'789b':-0.02,'78ab':0.011,'79ab':0.011,'89ab':0.068};
const handi=p=>HANDI[p.slice().sort((a,b)=>a-b).map(k=>k.toString(16)).join('')]||0;
const PLAY=.6;                          // 실제 밤에는 연습 때보다 덜 헤맴(고르기 온도)
function newGame(q,h,seed){return{v:1,seed:seed>>>0,night:1,star:1,streak:0,best:0,q:q?M.cloneMind(q):blank(seed),h:M.cloneMind(h),taste:{b:0,c:0,m:0},trust:.35,spell:0,replay:.5,teach:false,talk:'',obey:true,bond:[0,0,0,0,0,0],guest:3,log:[],hint:0,lesson:0,snaps:[],rules:[]};}
// 처음 만나는 마왕의 두뇌: 완전한 백지. 씨앗에서 뽑은 아무 숫자로 채워져 있어 아무 명령이나 내리고, 사람마다 조금씩 다른 그믐이 됩니다.
function blank(seed){const r=B.rng((seed^0x9e3779b9)>>>0);return M.nets(()=>r.next());}
function party(g){const R=B.rng(g.seed+g.night*7919),hs=[6,7,8,9,10,11];for(let i=5;i>0;i--){const j=(R.next()*(i+1))|0,t=hs[i];hs[i]=hs[j];hs[j]=t;}return hs.slice(0,4).sort((a,b)=>a-b);}
const squad=g=>[0,1,2,g.guest];
function open(g,p,seed,star,rec){const ms=squad(g);return B.create({seed,monsters:ms,heroes:p,star:star+handi(p),bond:ms.map(k=>g.bond[k]),rec,haste:1-.05*(g.spell||0)});}
// 귀띔: 플레이어가 밤이 오기 전에 해 주는 한마디. 명령 점수에 더해집니다(믿음만큼).
const HINTS=[
 {k:'free',n:'네 뜻대로 해 봐'},
 {k:'front',n:'앞뜰에서 먼저 맞받아쳐'},
 {k:'lanes',n:'복도를 비워 두지 마'},
 {k:'throne',n:'왕좌 앞에 모여 있어'},
 {k:'healer',n:'치유하는 사제부터 노려'},
 {k:'caster',n:'멀리서 쏘는 녀석부터 노려'},
 {k:'save',n:'마법은 급할 때까지 아껴'}];
function hintBias(g){const k=HINTS[g.hint].k;if(k==='free')return null;const w=.8+1.8*g.trust;return{order(S,i,o){if(k==='front')return o===0?w:0;if(k==='lanes')return o>0&&o<4?w*(S.U.some((u,j)=>j<4&&j!==i&&u.alive&&u.order===o)?.2:1):0;if(k==='throne')return o===4?w:0;if(k==='healer'||k==='caster'){if(o<5||o>8)return 0;const r=S.U[o-1].kind;return(k==='healer'?r===8:r===9||r===10)?w*1.3:0;}return 0;},spell:k==='save'?(S,c)=>c===0&&S.crown<.5?w:0:null};}
// ---- 전술 수첩 ----  '누가 어디에 들어오면, 누가 무엇을 한다'. 진 밤에서 찾아 꿈에서 시험해 본 뒤 통한 것만 적습니다.
const PUSH=3;
const seenAt=(S,r)=>{for(let j=4;j<8;j++){const u=S.U[j];if(u.alive&&u.kind===r.who&&u.hide<=0&&B.region(u.x,u.y)===r.zone)return true;}return false;};
const slotOf=(S,k)=>{for(let j=0;j<8;j++)if(S.U[j].alive&&S.U[j].kind===k)return j;return -1;};
const orderOf=(S,r)=>r.o>4&&r.o<9?slotOf(S,r.tk)+1:r.o; // 못 찾으면 0이 되므로 부르는 쪽에서 거름
function ruleBias(rules){if(!rules||!rules.length)return null;const ok=(S,r)=>seenAt(S,r)&&!((r.sp!=null||r.o>4&&r.o<9)&&slotOf(S,r.tk)<0);
 return{order(S,i,o){let v=0;for(const r of rules)if(r.sp==null&&S.U[i].kind===r.kind&&ok(S,r)&&orderOf(S,r)===o)v+=PUSH;return Math.min(v,PUSH*1.5);},
  spell(S,c){if(!c)return 0;let v=0;for(const r of rules)if(r.sp!=null&&ok(S,r)){const j=slotOf(S,r.tk);if(c===1+r.sp*4+(j&3))v+=PUSH;}return Math.min(v,PUSH*1.5);}};}
// 지금 이 장면에서 어떤 전술이 켜져 있고 몬스터가 그대로 따르고 있나
function following(S,rules){for(let k=0;k<rules.length;k++){const r=rules[k];if(r.sp!=null||!seenAt(S,r))continue;const o=orderOf(S,r);if(r.o>4&&r.o<9&&o===0)continue;for(let i=0;i<4;i++)if(S.U[i].alive&&S.U[i].kind===r.kind&&S.U[i].order===o)return{k,i};}return null;}
const same=(a,b)=>a.who===b.who&&a.zone===b.zone&&(a.sp==null)===(b.sp==null)&&(a.sp==null?a.kind===b.kind:a.sp===b.sp);
function tactic(g,N,E,o){o=Object.assign({n:48,m:80,seed:31},o);const S=N.snaps[E.back],w=S.U[E.who];if(!w||!w.alive||!E.tops||!E.tops.length)return null;const zone=B.region(w.x,w.y),R0=g.rules||[],bias=x=>ruleBias(R0.filter(r=>!same(r,x)).concat([x]));
 const base=roll(S,g.q,g.h,o.n,o.seed,null,ruleBias(R0)),c=[];for(const f of E.tops.slice(0,5)){const r=f.sp!=null?{who:w.kind,zone,sp:f.sp,tk:S.U[f.t].kind}:{who:w.kind,zone,kind:S.U[f.i].kind,o:f.o,tk:f.o>4&&f.o<9?S.U[f.o-1].kind:-1};if(c.some(q=>same(q.r,r)&&q.r.o===r.o&&q.r.tk===r.tk))continue;c.push({r,s:roll(S,g.q,g.h,o.n,o.seed,null,bias(r))});}
 c.sort((a,b)=>b.s-a.s);const f0=exam(g,g.q,g.h,N.party,N.star,o.m,o.seed+1);let best=null;for(const q of c.slice(0,4)){if(q.s<base+.07)continue;q.f=exam(g,g.q,g.h,N.party,N.star,o.m,o.seed+1,bias(q.r));if(q.f>=f0-.03){best=q;break;}}
 // 보여 줄 숫자는 고를 때와 다른 씨앗으로 다시 잼(고른 것이 운 좋게 부풀려 보이지 않게)
 const re=b=>roll(S,g.q,g.h,72,o.seed+70000,null,b),v0=re(ruleBias(R0)),v1=best?re(bias(best.r)):0;if(v1<=v0)best=null;
 return best?{rule:Object.assign({n:g.night},best.r),scene:[v0,v1],again:[f0,best.f]}:{rule:null,scene:[base,c.length?c[0].s:base],tried:c.length?c[0].r:null};}
function keep(g,r){g.rules=(g.rules||[]).filter(q=>!same(q,r)).concat([r]).slice(-5);}
// 오래된 전술은 가끔 다시 시험해 보고, 없는 편이 나으면 지움
function prune(g,n){const L=g.rules||[];if(!L.length||g.night%3)return null;const k=(g.night/3|0)%L.length,W=L.filter((_,i)=>i!==k);let a=0,b=0;for(const [i,p] of [[6,8,9,10],[6,7,8,11],[7,9,10,11]].entries()){a+=exam(g,g.q,g.h,p,g.star,n||30,70+i);b+=exam(g,g.q,g.h,p,g.star,n||30,70+i,ruleBias(W)||0);}if(b/3>a/3+.04){const r=L[k];g.rules=W;return r;}return null;}
// 실제 전투를 한 걸음(1.5초)씩. 화면은 step 사이의 tick을 그립니다.
function battle(g,opts){const o=opts||{},p=party(g),star=g.star+(g.night===1?1.4:0) /* 첫 밤은 조금 벅차게 */,seed=(g.seed*31+g.night*104729)>>>0,S=open(g,p,seed,mulOf(star),true),R=B.rng(seed^0x5bd1e995);S.bias=ruleBias(g.rules);
 const N={S,R,party:p,star,snaps:[],val:[],acts:[],use:new Array(10).fill(0),spells:new Array(4).fill(0),q:0,hint:g.obey?hintBias(g):null};
 N.step=()=>{if(S.over)return false;N.snaps.push(B.copy(S));N.val.push(winP(S,g.q));B.clearA(S);const a=M.decide(S,g.q,0,R,PLAY,N.hint);const e=M.decide(S,g.h,1,R,PLAY);N.acts.push({t:S.t,o:a.o,sp:a.sp,e:e.o});a.o.forEach(x=>{if(x>=0)N.use[x]++;});if(a.sp)N.spells[(a.sp-1)>>2]++;return true;};
 N.run=()=>{while(N.step())for(let k=0;k<M.STEP&&!S.over;k++)B.tick(S);return N;};return N;}
const winP=(S,q)=>1/(1+Math.exp(-2.2*M.value(S,q)));
// n번 이어서 싸워 보며 이길 비율 재기. force: {i,o,steps} 처음 몇 걸음 동안 몬스터 i에게 o를 시킴
function roll(S0,q,h,n,seed,force,bias){let w=0;for(let k=0;k<n;k++){const S=B.copy(S0),R=B.rng(seed+k*977);if(bias!==undefined)S.bias=bias;S.R.s=(seed+k*131)>>>0;let c=0;while(!S.over){M.decide(S,q,0,R,PLAY);M.decide(S,h,1,R,PLAY);if(force&&c<force.steps){if(force.sp!=null&&c===0)B.cast(S,force.sp,force.t);if(force.o!=null){const u=S.U[force.i];if(u.alive&&!(force.o>4&&force.o<9&&!S.U[force.o-1].alive))u.order=force.o;}}c++;for(let z=0;z<M.STEP&&!S.over;z++)B.tick(S);}w+=S.win;}return w/n;}
// ---- 왜 졌나. 기록에서 무너진 때를 찾고, 그 앞에서 다르게 해 본 결과를 실제로 재서 고릅니다. ----
function explain(g,N,o){o=Object.assign({rolls:16,seed:77},o);const S=N.S,n=N.snaps.length,ps=[];
 // 1) 기록된 순간마다 몇 번씩 이어 싸워 이길 비율을 재고, 가장 크게 떨어진 구간을 찾음
 const idx=[];for(let i=0;i<n;i+=2)idx.push(i);for(const i of idx)ps.push(roll(N.snaps[i],g.q,g.h,o.rolls,o.seed+i));
 let at=0,drop=-1;for(let k=0;k+1<ps.length;k++){const nx=ps[Math.min(ps.length-1,k+2)],d=ps[k]-nx;if(d>drop+.02){drop=d;at=k;}}if(ps.length<2){drop=0;at=0;}
 const i0=idx[at],t0=N.snaps[i0].t,t1=t0+4.6;
 // 2) 그때 무슨 일이 있었나(기록에서)
 const seg=S.ev.filter(e=>e.t>=t0&&e.t<=t1),dmg=new Array(8).fill(0);for(const e of seg)if(e.k==='hit'&&e.a>=4)dmg[e.a]+=e.v;const ko=seg.filter(e=>e.k==='ko'&&e.b<4&&e.b>=0),light=seg.find(e=>e.k==='light'),grab=S.ev.find(e=>e.k==='grab'&&e.t>=t0-1&&e.t<=t1+1);
 let who=-1;if(ko.length)who=ko[0].a;if(who<4){who=4;for(let j=5;j<8;j++)if(dmg[j]>dmg[who])who=j;}if(grab&&!ko.length)who=grab.a;
 const A=N.snaps[i0],near=A.U[who]&&A.U[who].alive?B.region(A.U[who].x,A.U[who].y):4;
 // 3) 다르게 했다면: 한 몬스터의 명령 하나, 또는 마법 하나를 바꿔 끝까지 여러 번 싸워 봄
 let bi=Math.max(0,i0-1),base=0,top=[],best=null;
 for(const b0 of [bi,Math.min(n-1,i0+1),Math.min(n-1,i0+2)]){const back=N.snaps[b0],bs=roll(back,g.q,g.h,o.rolls*3,o.seed+5000),c=[];if(b0!==bi&&bs<.08)break;
  for(let i=0;i<4;i++){const u=back.U[i];if(!u.alive||u.down>0)continue;for(let a=0;a<10;a++){if(a>4&&a<9&&!back.U[a-1].alive)continue;if(a===9&&u.hp>u.max*.8)continue;if(a===N.acts[b0].o[i])continue;c.push({i,o:a,steps:4});}}
  for(let s=0;s<4;s++)if(back.sp[s]<=1&&back.gcd<=0)for(let t=0;t<4;t++){const j=s<2?4+t:t;if(back.U[j].alive)c.push({sp:s,t:j,steps:1});}
  for(const f of c)f.p=roll(back,g.q,g.h,Math.max(6,o.rolls>>1),o.seed+9000,f);c.sort((x,y)=>y.p-x.p);const t5=c.slice(0,5);for(const f of t5)f.p=roll(back,g.q,g.h,o.rolls*3,o.seed+20000,f);t5.sort((x,y)=>y.p-x.p);
  if(!best||t5[0]&&t5[0].p-bs>best.p-base+.05){bi=b0;base=bs;top=t5;best=t5[0]||null;}if(best&&best.p-base>.12)break;}
 const back=N.snaps[bi];if(best){const m=Math.max(60,o.rolls*4);base=roll(back,g.q,g.h,m,o.seed+60000);best=Object.assign({},best,{p:roll(back,g.q,g.h,m,o.seed+60000,best)});}
 return{tops:top.map(f=>({i:f.i,o:f.o,sp:f.sp,t:f.t,p:f.p})),curve:idx.map((i,k)=>[+N.snaps[i].t.toFixed(1),ps[k]]),at:i0,t:t0,drop,who,whoKind:who>=4?S.U[who].kind:-1,where:near,ko:ko.length?ko[0].b:-1,koKind:ko.length?S.U[ko[0].b].kind:-1,light:light?light.v:-1,grab:grab?grab.a:-1,base,best:best&&best.p-base>.08?Object.assign({kind:best.i!=null?back.U[best.i].kind:-1,target:best.o>4&&best.o<9?back.U[best.o-1].kind:best.sp!=null?back.U[best.t].kind:-1},best):null,back:bi};}
// ---- 꿈 연습: 지난밤 장면과 새 밤을 섞어 다시 싸워 보며 배움 ----
// 계속 지기만 하면 무엇이 통했는지 배울 수 없어서, 꿈속 용사들은 셋에 하나도 못 이기면 조금씩 약해지고 절반 넘게 이기면 다시 강해집니다(g.ease).
function rehearse(g,N,E,o){o=Object.assign({games:240,epochs:6,lr:5e-3,ent:.01,replay:.5,tryout:.5,seed:g.seed+g.night*13},o);const hero=M.cloneMind(g.h),p0=N?N.party:party(g),ms=squad(g),bond=ms.map(k=>g.bond[k]),mul=mulOf(N?N.star:g.star),q=g.q;
 const T=new M.Trainer(q,hero,{learn:0,batch:48,epochs:o.epochs,lr:o.lr,ent:o.ent,seed:o.seed,taste:o.taste||g.taste});let k=0;if(g.opt)T.opt[0]=g.opt;
 const make=R=>{let S;if(N&&N.snaps.length&&R.next()<o.replay){let i,f=null;const b=E&&E.best;if(E&&R.next()<.7){i=clamp(E.back-2+((R.next()*5)|0),0,N.snaps.length-1);if(b&&b.o!=null&&R.next()<o.tryout){i=E.back;f={i:b.i,o:b.o,steps:4};}}else i=(R.next()*N.snaps.length*.8)|0;S=B.copy(N.snaps[i]);S.R.s=(R.next()*4e9)>>>0;S.force=f;S.bias=null;}
  else{let p=p0;if(R.next()<.5){const hs=[6,7,8,9,10,11];for(let i=5;i>0;i--){const j=(R.next()*(i+1))|0,t=hs[i];hs[i]=hs[j];hs[j]=t;}p=hs.slice(0,4);}S=B.create({seed:(R.next()*4e9)>>>0,monsters:ms,heroes:p,star:mul-(g.ease||0)+handi(p)+(R.next()-.3)*.12,bond,haste:1-.05*(g.spell||0)});if(o.focus)o.focus(S,R);}return S;};
 return{T,step(){const r=T.batch(make);k+=48;g.ease=clamp((g.ease||0)+(r.win<.32?.05:r.win>.5?-.05:0),0,.4);return{done:k>=o.games,games:k,win:r.win};},run(){while(!this.step().done);}};}
// 용사들도 지난밤의 마왕을 떠올리며 연습
function heroTrain(g,qOld,o){o=Object.assign({games:240,lr:5e-3,epochs:5,seed:g.seed+g.night*17},Object.fromEntries(Object.entries(o||{}).filter(e=>e[1]!=null)));const ms=squad(g),bond=ms.map(k=>g.bond[k]);const T=new M.Trainer(qOld,g.h,{learn:1,batch:48,epochs:o.epochs,lr:o.lr,ent:.012,seed:o.seed});let k=0;
 const make=R=>{const hs=[6,7,8,9,10,11];for(let i=5;i>0;i--){const j=(R.next()*(i+1))|0,t=hs[i];hs[i]=hs[j];hs[j]=t;}return B.create({seed:(R.next()*4e9)>>>0,monsters:ms,heroes:hs.slice(0,4),star:mulOf(g.star)+handi(hs.slice(0,4))+(R.next()-.5)*.1,bond,haste:1-.05*(g.spell||0)});};
 return{T,step(){T.batch(make);k+=48;return{done:k>=o.games,games:k};},run(){while(!this.step().done);}};}
// 같은 용사들이 또 온다면 이길 비율
function exam(g,q,h,p,star,n,seed,bias){if(bias===undefined)bias=ruleBias(g.rules);return M.duel(q,h,R=>{const ms=squad(g);const S=B.create({seed:(R.next()*4e9)>>>0,monsters:ms,heroes:p,star:mulOf(star)+handi(p),bond:ms.map(k=>g.bond[k]),haste:1-.05*(g.spell||0)});S.bias=bias||null;return S;},n,seed||4242,PLAY);}
function settle(g,N){const w=N.S.win;g.log.push({n:g.night,star:g.star,win:w,t:+N.S.t.toFixed(1),party:N.party});if(w){if(g.star>g.best)g.best=g.star;g.star=Math.min(12,g.star+1);g.streak=0;}else{g.streak++;if(g.streak>=2&&g.star>1)g.star--; /* 두 번째 연패부터는 질 때마다 별 하나씩 약해집니다 */}g.night++;return w;}
G.Nights={ruleBias,following,tactic,keep,prune,seenAt,HANDI,handi,mulOf,PLAY,newGame,party,squad,open,HINTS,hintBias,battle,winP,roll,explain,rehearse,heroTrain,exam,settle,blank};
})(typeof globalThis!=='undefined'?globalThis:self);
