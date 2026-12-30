// 키우기 규칙: 플레이어의 말과 선택이 성격(담력 b, 꾀 c, 정 m), 믿음, 우정, 연습 내용을 바꿉니다.
(function(G){'use strict';
const B=G.Battle,M=G.Mind,N=G.Nights,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// 전투가 끝난 뒤 건네는 말
const LOSS=[
 {k:'comfort',n:'잘 버텼다고 달래 준다',d:{trust:.08,m:.08}},
 {k:'scold',n:'무너진 곳을 따끔하게 짚는다',d:{trust:-.03,b:-.12},replay:.8},
 {k:'review',n:'옆에 앉아 같이 되짚어 본다',d:{trust:.05,c:.10},teach:1},
 {k:'push',n:'기죽지 말고 더 세게 가자고 한다',d:{trust:.03,b:.14}}];
const WIN=[
 {k:'praise',n:'크게 칭찬한다',d:{trust:.07,b:.06}},
 {k:'thank',n:'몬스터들에게 먼저 고맙다고 하게 한다',d:{trust:.03,m:.12},all:.25},
 {k:'careful',n:'방심하지 말라고 이른다',d:{trust:-.01,b:-.12}},
 {k:'plot',n:'다음 수를 같이 궁리한다',d:{trust:.04,c:.12}}];
// 낮 수업
const LESSON=[
 {k:'charge',n:'돌격 훈련',t:'앞으로 나가 먼저 치는 연습',d:{b:.22}},
 {k:'hold',n:'버티기 훈련',t:'물러서지 않고 자리를 지키는 연습',d:{b:-.22}},
 {k:'trick',n:'속임수 놀이',t:'묶고, 뒤를 치고, 약한 쪽을 노리는 연습',d:{c:.24}},
 {k:'care',n:'몬스터 돌보기',t:'다친 친구를 먼저 살피는 연습',d:{m:.24},all:.15},
 {k:'spell',n:'마법 공부',t:'마법을 더 빨리 다시 쓰게 됨',d:{},spell:1}];
function shift(g,d){const t=g.taste;for(const k of ['b','c','m'])if(d[k])t[k]=clamp(t[k]+d[k],-1,1);if(d.trust)g.trust=clamp(g.trust+d.trust,0,1);}
function talk(g,win,i){const o=(win?WIN:LOSS)[i];shift(g,o.d);if(o.all)g.bond=g.bond.map(x=>Math.min(5,x+o.all));g.talk=o.k;g.replay=o.replay||.5;g.teach=!!o.teach;return o;}
function lesson(g,i){const o=LESSON[i];shift(g,o.d);g.lesson=i;if(o.spell)g.spell=Math.min(6,(g.spell||0)+1);if(o.all)g.bond=g.bond.map(x=>Math.min(5,x+o.all));return o;}
function friend(g,k){g.bond[k]=Math.min(5,g.bond[k]+1);g.trust=clamp(g.trust+.01,0,1);if(k>2)g.guest=k;}
function hint(g,i){g.hint=i;const R=B.rng((g.seed^g.night*40503)>>>0);g.obey=i===0||R.next()<.4+.6*g.trust;return g.obey;}
const calm=g=>{for(const k of ['b','c','m'])g.taste[k]*=.97;}; // 성격은 아주 천천히 가운데로 돌아옴
// 하루치 배움. 깨달음(바꿔 봤더니 나았던 명령)을 먼저 익히고, 꿈 연습을 돌립니다.
function night(g,rec,E,o){o=o||{};const before=M.cloneMind(g.q);let insight=null;
 if(E&&E.best&&E.best.o!=null&&(g.teach||g.talk==='scold'||g.talk==='comfort'||g.talk==='push')){const S=rec.snaps[E.back],f=E.best,p0=M.probs(S,g.q,f.i)[f.o];M.nudge(g.q,S,f.i,f.o,g.teach?.55:.30);insight={i:f.i,o:f.o,kind:f.kind,target:f.target,p0,back:E.back};}
 const run=N.rehearse(g,rec,E,Object.assign({replay:g.replay||.5},o));return{before,insight,run,done(){if(insight)insight.p1=M.probs(rec.snaps[insight.back],g.q,insight.i)[insight.o];return insight;}};}
G.Raise={LOSS,WIN,LESSON,talk,lesson,friend,hint,calm,night,shift};
})(typeof globalThis!=='undefined'?globalThis:self);
