// 하루의 흐름: 수업 → 친구 → 귀띔 → 밤 → 이유 → 너의 한마디 → 꿈 연습 → 다음 날
(function(G){'use strict';
const B=G.Battle,M=G.Mind,N=G.Nights,Rz=G.Raise,X=G.Lines,L=X.L,Snd=G.Sound,$=id=>document.getElementById(id),KEY='demon-queen-1';
const quiet=G.matchMedia&&G.matchMedia('(prefers-reduced-motion:reduce)').matches;
let show=null,g=null,speed=1,phase='boot',fast=false,skip=false,timer=0;
const sleep=ms=>new Promise(r=>setTimeout(r,G.TEST?0:ms)),pick=a=>a[(Math.random()*a.length)|0];
// ---- 저장 ----
const b64=f=>{const b=new Uint8Array(f.buffer,f.byteOffset,f.byteLength);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s);},un=s=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return new Float32Array(b.buffer);};
const pack=m=>({ord:b64(m.ord.w),spell:b64(m.spell.w),val:b64(m.val.w)}),unpack=o=>{const m=M.nets(null);for(const k of ['ord','spell','val'])m[k].w.set(un(o[k]));return m;};
function save(){try{const o=Object.assign({},g,{q:pack(g.q),h:pack(g.h),snaps:[]});delete o.opt;localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(!o||o.v!==1)return null;o.q=unpack(o.q);o.h=unpack(o.h);return o;}catch(e){return null;}}
// ---- 계산 일꾼 ----
let wk=null,seq=0;const wait=new Map();
function got(m){const w=wait.get(m.tag);if(!w)return;if(m.progress!=null&&!('done' in m)){w.on&&w.on(m);return;}wait.delete(m.tag);m.error?w.no(new Error(m.error)):w.ok(m.done);}
function work(job,o,on){const id=++seq,msg=Object.assign({job,id,g:Object.assign({},g,{opt:null})},o);return new Promise((ok,no)=>{wait.set(id,{ok,no,on});if(wk)wk.postMessage(msg);else{msg.g.q=M.cloneMind(g.q);msg.g.h=M.cloneMind(g.h);G.Brain.handle(msg,got);}});}
function hire(){try{if(location.protocol==='file:'||!G.Worker)return;wk=new Worker('src/worker.js');wk.onmessage=e=>got(e.data);wk.onerror=()=>{const w=[...wait.values()];wk=null;wait.clear();for(const x of w)x.no(new Error('worker'));};}catch(e){wk=null;}}
const sure=async(job,o,on)=>{try{return await work(job,o,on);}catch(e){wk=null;return work(job,o,on);}};
// ---- 말하기 ----
const talk=$('talk'),line=$('line'),next=$('next'),picks=$('pick'),extra=$('extra'),sayBox=$('say');
let typing=null;
function face(x){if(!x)return;const m=show.m;if(x.p)m.pose=x.p;if(x.m)m.mood=x.m;if(show.P.hide)show.P.hide(!!x.h);if(x.a)try{m.play(x.a);}catch(e){}}
function type(t){return new Promise(ok=>{clearInterval(typing&&typing.id);if(quiet||G.TEST){line.textContent=t;ok();return;}let i=0;const end=()=>{clearInterval(typing.id);line.textContent=t;show.m.talk=0;typing=null;ok();};typing={id:setInterval(()=>{i+=1;line.textContent=t.slice(0,i);if(i%3===0)show.m.talk=.16;if(i>=t.length)end();},26),end};});}
// 한마디. choices가 있으면 고를 때까지, 없으면 '다음'을 누를 때까지 기다림
async function say(x,o){o=o||{};talk.hidden=false;$('who').textContent=o.who||'그믐';sayBox.classList.toggle('plain',!!o.plain);picks.textContent='';picks.className=o.two?'two':'';next.hidden=true;face(x);layout();const p=type(x.t);if(!o.choices){next.textContent=o.next||'다음';await p;if(o.hold)return;next.hidden=false;layout();await new Promise(ok=>{G._next=()=>{G._next=null;next.hidden=true;Snd.play('tap');ok();};});return;}
 const c=choose(o.choices);await p;return c;}
function choose(list){return new Promise(ok=>{picks.textContent='';list.forEach((c,i)=>{const b=document.createElement('button');b.type='button';const h=document.createElement('b');h.textContent=c.n;b.append(h);if(c.t){const s=document.createElement('span');s.textContent=c.t;b.append(s);}b.onclick=()=>{if(typing)typing.end();[...picks.children].forEach(q=>q.disabled=true);Snd.play('pick');picks.textContent='';ok(i);};picks.append(b);});layout();});}
sayBox.onclick=e=>{if(typing)typing.end();else if(G._next)G._next();};next.onclick=e=>{e.stopPropagation();if(typing)typing.end();else if(G._next)G._next();};
addEventListener('keydown',e=>{if($('book').open)return;if((e.key===' '||e.key==='Enter')&&e.target===document.body){e.preventDefault();if(typing)typing.end();else if(G._next)G._next();}else if(/^[1-9]$/.test(e.key)){const b=picks.children[+e.key-1];if(b)b.click();}});
const more=h=>{extra.innerHTML=h||'';layout();};
function deltas(a,b){const o=[],nm={b:['담력','조심성'],c:['꾀','꾀'],m:['정','정']};for(const k of ['b','c','m']){const d=b.taste[k]-a.taste[k];if(Math.abs(d)<.015)continue;o.push(k==='b'?(d>0?'담력이 자랐어요':'조심성이 자랐어요'):`${nm[k][0]}${X.j(nm[k][0],'이').slice(nm[k][0].length)} 자랐어요`);}const t=b.trust-a.trust;if(Math.abs(t)>.004)o.push(t>0?'믿음이 깊어졌어요':'믿음이 조금 줄었어요');return o;}
const copyFeel=()=>({taste:Object.assign({},g.taste),trust:g.trust});
// ---- 자리 잡기 ----
function layout(){if(!show)return;const w=innerWidth,h=innerHeight,land=w>760&&w>=h,r=talk.hidden?null:talk.getBoundingClientRect(),top=52;let f;
 if(phase==='title')f=land?{x:w*.30,y:24,w:w*.68,h:h-48}:{x:0,y:h*.10,w,h:h*.52};
 else if(phase==='fight')f=land?{x:0,y:44,w,h:h-52}:{x:0,y:46,w,h:h-46-150};
 else if(r)f=land?{x:0,y:top,w:r.left,h:h-top}:{x:0,y:top,w,h:Math.max(h*.30,r.top-top)};else f={x:0,y:top,w,h:h-top};
 show.free=f;const c=$('cam');if(!c.hidden&&show.insetOK){const q=c.getBoundingClientRect();show.inset={x:q.left+2,y:q.top+2,w:q.width-4,h:q.height-4};}else show.inset=null;}
let W0=0,H0=0;function resize(){const w=innerWidth,h=innerHeight;W0=w;H0=h;const cap=Math.min(w,h)<520?2:1.75;show.size(w,h,Math.min(cap,G.devicePixelRatio||1)*(show.q||1));layout();}
function head(){$('nightNo').textContent=X.nightName(g.night);$('stars').textContent='★'.repeat(Math.min(12,g.star));$('stars').setAttribute('aria-label','용사 세기 '+g.star);}
function moonArc(t){const a=Math.PI*(1-t),x=100-90*Math.cos(Math.PI-a),k=(1-(x-100)**2/8100),y=38-26*Math.max(0,k);$('arcMoon').setAttribute('transform',`translate(${(10+180*t).toFixed(1)} ${(38-26*(1-(2*t-1)**2)).toFixed(1)})`);}
// ---- 그림 셈 ----
const curveSVG=(E,t1)=>{const W=360,H=92,x=t=>8+t/Math.max(t1,1)*(W-16),y=p=>8+(1-p)*(H-24),p=E.curve.map(c=>`${x(c[0]).toFixed(1)},${y(c[1]).toFixed(1)}`).join(' ');return`<h3>이길 가능성이 무너진 때</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="밤 동안 이길 가능성. ${E.t.toFixed(0)}초에 크게 떨어짐"><line x1="8" x2="${W-8}" y1="${y(.5)}" y2="${y(.5)}" stroke="rgba(249,237,205,.25)" stroke-dasharray="3 5"/><rect x="${x(E.t).toFixed(1)}" y="4" width="${Math.max(4,x(Math.min(t1,E.t+4.6))-x(E.t)).toFixed(1)}" height="${H-20}" fill="#ff9aa5" opacity=".28"/><polyline points="${p}" fill="none" stroke="#f9edcd" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(E.t).toFixed(1)}" cy="${y(E.curve.find(c=>c[0]>=E.t-.05)[1]).toFixed(1)}" r="5" fill="#ff9aa5"/><text x="8" y="${H-2}" fill="#f9edcd" font-size="12">0초</text><text x="${W-8}" y="${H-2}" fill="#f9edcd" font-size="12" text-anchor="end">${t1.toFixed(0)}초</text></svg>`;};
function dreamSVG(a,n){const W=360,H=100,x=i=>8+i/n*(W-16),y=p=>8+(1-p)*(H-24);return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="꿈 연습에서 이긴 비율"><line x1="8" x2="${W-8}" y1="${y(.5)}" y2="${y(.5)}" stroke="rgba(249,237,205,.25)" stroke-dasharray="3 5"/>${a.length>1?`<polyline points="${a.map(q=>x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="#d9ab55" stroke-width="2.5" stroke-linejoin="round"/>`:''}${a.map(q=>`<circle cx="${x(q[0]).toFixed(1)}" cy="${y(q[1]).toFixed(1)}" r="4" fill="#f9edcd"/>`).join('')}<text x="${W-8}" y="${H-2}" fill="#f9edcd" font-size="12" text-anchor="end">${n}판</text><text x="8" y="${H-2}" fill="#f9edcd" font-size="12">0판</text></svg>`;}
// ---- 낮 ----
const dign=()=>Math.min(1,Math.max(0,(g.best-1)/7));
async function day(){phase='day';document.body.classList.remove('fight');head();$('cam').hidden=true;show.day=1;show.mark=null;show.focus=null;Snd.mode('day');show.idle([...new Set([0,1,2,g.guest])]);show.go({k:'her',h:1.0});more('');
 const y=g.log[g.log.length-1];if(y)await say(pick(y.win?L.dayWin:L.dayLose));
 if(y){const a=copyFeel(),i=await say(pick(L.askLesson),{choices:Rz.LESSON.map(l=>({n:l.n,t:l.t}))}),l=Rz.lesson(g,i);const run=sure('day',{games:96},p=>{});face(pick(L.learn[l.k]));const x=pick(L.learn[l.k]);more(`<div class="delta">${deltas(a,g).concat(l.spell?['마법을 더 빨리 다시 써요']:[],l.all?['모두와 조금 더 친해졌어요']:[]).map(t=>`<b>${t}</b>`).join('')}</div>`);await say(x);const r=await run;take(g.q,r.q);more('');}
 // 친구
 const c=B.KIND.slice(0,6).map((k,i)=>({n:k.n,t:[ '느리지만 튼튼한 돌 골렘','무너져도 한 번 일어나는 해골','치유사와 마법사를 괴롭히는 박쥐','닿으면 느려지는 슬라임','멀리서 불꽃을 던지는 도깨비불','친구를 치료하는 버섯'][i]+(i>2?', 고르면 오늘 밤 함께 싸움':'')}));
 const k=await say(y?pick(L.askFriend):L.dayDebut[0],{choices:c,two:innerWidth>=innerHeight});Rz.friend(g,k);show.idle([...new Set([0,1,2,g.guest,k])]);show.go({k:'pet',kind:k});await sleep(350);show.heart(k);Snd.play('heart');more(`<div class="delta"><b>${X.j(X.n(k),'과')}의 우정 ${'♥'.repeat(Math.round(g.bond[k]))}</b><b>체력과 힘 +${Math.round(g.bond[k]*4)}%</b></div>`);await say(pick(L.friend[k]));if(k>2)await say(L.guest(k));more('');return dusk();}
const TRAIT={6:'갑옷, 동료를 감쌈',7:'숨어서 빈틈을 노림',8:'동료를 치유함',9:'한 번에 여럿을 침',10:'멀리서 쏨',11:'훌쩍 뛰어듦'};
async function dusk(){phase='dusk';const p=N.party(g);show.day=.12;Snd.mode('night');show.party(p);show.go({k:'party'});more(`<h3>오늘 밤의 용사들</h3><div class="four">${p.map(k=>`<div><b>${X.n(k)}</b>${TRAIT[k]}</div>`).join('')}</div>`);
 const i=await say(pick(L.askHint),{choices:N.HINTS.map(h=>({n:h.n}))}),ok=Rz.hint(g,i);show.go({k:'her',h:.95});more('');await say(i===0?pick(L.freeHint):pick(ok?L.obey:L.refuse),{next:'밤을 맞이한다'});return night();}
const take=(m,s)=>{for(const k of ['ord','spell','val'])m[k].w.set(s[k].w);};
// ---- 밤 ----
let rec=null,job=null,done=null;
async function night(){talk.hidden=true;phase='fight';document.body.classList.add('fight');show.day=0;Snd.mode('fight');rec=N.battle(g);job=sure('night',{rolls:M.phone?10:14,exam:100});job.catch(()=>{});show.battle(rec);$('cam').hidden=false;$('fast').hidden=false;speed=1;$('fast').textContent='빠르게';show.go({k:'battle'});face({m:'bark',p:'command'});bubble(pick(L.b.start),2.4);layout();
 lastSay=0;seen={};told={};await new Promise(ok=>{done=ok;});$('fast').hidden=true;speed=1;await sleep(900);return morning();}
let lastSay=0,seen={},told={},bubT=0;
function bubble(t,s){const b=$('bub');b.textContent=t;b.classList.add('on');bubT=s||2.2;show.m.talk=.5;}
function cry(k,o){const now=show.t;if((seen[k]||-9)>now-7||lastSay>now-(o&&o.hi?.8:2.4))return;seen[k]=lastSay=now;let t=pick(L.b[k]);if(o&&o.b)t=t.replace(/\{b\}/g,o.b);bubble(t);if(o&&o.f)face(o.f);}
function react(ev){const S=rec.S;for(const e of ev){const U=S.U;
 if(e.k==='cast'){Snd.play(['hand','star','veil','call'][e.a]);cry(['hand','star','veil','call'][e.a],{f:{m:'bark',p:'command'}});}
 else if(e.k==='hit')Snd.play('hit');else if(e.k==='slam'){Snd.play('slam');cry('slam',{f:{m:'laugh',p:'cheer'}});}else if(e.k==='boom')Snd.play('boom');else if(e.k==='heal')Snd.play('heal');
 else if(e.k==='ko'){Snd.play('ko');if(e.b>=4){const left=U.slice(4).filter(u=>u.alive).length;left===1?cry('last',{hi:1,f:{m:'triumph',p:'ohoho'}}):cry('koH',{hi:1,f:{m:'triumph',p:'hips'}});}else cry('koM',{hi:1,b:X.nn(X.n(U[e.b].kind)),f:{m:'shock',p:'startle'}});show.focus=[U[e.b].x,U[e.b].y];}
 else if(e.k==='crumble')cry('crumble',{f:{m:'shock',p:'startle'}});else if(e.k==='grab'){Snd.play('grab');cry('grab',{hi:1,f:{m:'fume',p:'flail'}});show.focus=[B.CX,B.CY];}else if(e.k==='light'){Snd.play('light');cry('light',{f:{m:'shock',p:'startle'}});}
 else if(e.k==='think'){const I=g.lesson1;if(I&&I.o!=null)for(let i=0;i<4;i++){const u=U[i];if(u.kind===I.kind&&u.order===I.o&&!told.learn&&(I.target<0||U[I.o-1]&&U[I.o-1].kind===I.target)){told.learn=1;Snd.play('aha');cry('learned',{hi:1,f:{m:'smug',p:'command'}});show.pop(i,'배운 대로!','#ffe08a',1);}}
  if(S.t>62)cry('dawn',{f:{m:'focus',p:'fists'}});for(let i=0;i<4;i++){const u=U[i];if(u.alive&&show.order[i]!==u.order){show.order[i]=u.order;show.orderT=show.orderT||[];show.orderT[i]=show.t;}}}}}
function label(i,u){const T0=show.t;if(!rec||show.still)return{t:X.n(u.kind),c:i>=4?'#ffcf9a':null};if(rec.S.t<5)return{t:X.n(u.kind),c:i>=4?'#ffcf9a':null};if(i<4&&show.orderT&&T0-show.orderT[i]<1.7){const o=u.order;return{t:o<5?['앞뜰로','위 복도로','가운데로','아래 복도로','왕좌로'][o]:o<9?X.n(rec.S.U[o-1].kind)+' 쫓기':'쉬러',c:'#bfe9da'};}return null;}
// ---- 이유와 이야기 ----
async function morning(){phase='talk';document.body.classList.remove('fight');const S=rec.S,win=!!S.win,d=dign();$('bub').classList.remove('on');$('cam').hidden=true;show.focus=null;const R={n:g.night,star:g.star,win,t:+S.t.toFixed(1),party:rec.party};
 Snd.mode('night');Snd.play(win?'win':'lose');show.go({k:'her',h:.95});let E=null;
 if(win){await say(pick(d>.7&&Math.random()<.6?L.winDignified:L.win));const dm=[0,0,0,0];for(const e of S.ev)if(e.k==='hit'&&e.a>=0&&e.a<4)dm[e.a]+=e.v;const i=dm.indexOf(Math.max(...dm)),lost=S.U.slice(0,4).filter(u=>!u.alive).length;await say({m:'proud',p:'hips',t:`오늘의 으뜸은 ${X.j(X.n(S.U[i].kind),'이라')}. 혼자서 ${Math.round(dm[i])}만큼이나 때렸더구나.${lost?` 다만 ${lost}명이나 침대로 실려 갔느니라.`:' 게다가 아무도 쓰러지지 않았느니라!'}`});job.then(r=>{R.before=r.before;}).catch(()=>{});}
 else{await say(pick(d>.7&&Math.random()<.6?L.loseDignified:L.lose));let r;const w=job;let ready=false;w.then(()=>ready=true);if(!ready)await Promise.race([w,sleep(60)]);if(!ready){say({m:'ponder',p:'think',t:'기다리거라. 어디서 무너졌는지 처음부터 되짚는 중이니라…'},{hold:1});}r=await w;E=r.E;R.before=r.before;
  const Z=rec.snaps[E.at];show.freeze(B.copy(Z));show.label=label;const u=E.grab>=0&&E.koKind<0?{x:B.CX,y:B.CY}:Z.U[E.who]||Z.U[4];show.mark=[u.x,u.y];show.go({k:'moment',at:[u.x,u.y]});more(curveSVG(E,S.t));await say(L.why(E,S)[0]);
  if(E.best){const b=E.best,back=rec.snaps[E.back];show.freeze(B.copy(back));const bu=b.i!=null?back.U[b.i]:back.U[b.t];show.mark=[bu.x,bu.y];show.go({k:'moment',at:[bu.x,bu.y]});await say(L.best(E));}else await say(L.noBest);
  show.mark=null;R.why={t:E.t,w:E.where,who:E.whoKind,ko:E.koKind,o:E.best&&E.best.o!=null?[E.best.kind,E.best.o,E.best.target]:null};}
 const a=copyFeel(),list=win?Rz.WIN:Rz.LOSS;show.idle([...new Set([0,1,2,g.guest])]);show.go({k:'her',h:.80});more('');const i=await say({m:win?'dere':'teary',p:win?'behind':'hem',t:win?'…그래서? 짐에게 할 말이 있지 않느냐?':'…뭐라고 할 테냐. 어서 말하거라.'},{choices:list.map(x=>({n:x.n}))}),o=Rz.talk(g,win,i);
 more(`<div class="delta">${deltas(a,g).concat(o.all?['모두와 조금 더 친해졌어요']:[],o.replay===.8?['무너진 곳만 집중해서 연습해요']:[],o.teach?['깨달은 것을 더 깊이 새겨요']:[]).map(t=>`<b>${t}</b>`).join('')}</div>`);await say(L.after[o.k]);return dream(R,win,E);}
// ---- 꿈 연습 ----
async function dream(R,win,E){phase='dream';Snd.mode('night');show.m.pose='clasp';show.m.mood='asleep';show.P.hide&&show.P.hide(false);show.day=0;show.go({k:'her',h:.74});const pts=[],bar=t=>more(`<h3>${t}</h3>${dreamSVG(pts,240)}<p>오늘 싸운 용사들을 꿈에서 다시 만나 싸웁니다. 점 하나가 48판의 이긴 비율이에요.</p>`);bar('꿈에서 0판');talk.hidden=false;$('who').textContent='그믐';line.textContent='쿨… 쿠울… 거기… 막으란 말이다…';next.hidden=true;picks.textContent='';layout();
 const r=await sure('rest',{games:240,hero:192,rolls:12,exam:100},p=>{if(p.kind==='dream'){pts.push([p.progress,p.win]);bar(`꿈에서 ${p.progress}판`);}else if(p.kind==='hero'){line.textContent='(그 시각, 용사들도 모닥불 옆에서 마왕을 이길 방법을 연습하고 있습니다)';}});
 take(g.q,r.q);take(g.h,r.h);R.before=r.before;R.after=r.after;R.answer=r.answer;const s=rec.use.reduce((x,y)=>x+y,0)||1;R.use=[rec.use[0],rec.use[1]+rec.use[2]+rec.use[3],rec.use[4],rec.use[5]+rec.use[6]+rec.use[7]+rec.use[8],rec.use[9]].map(x=>x/s);R.taste=Object.assign({},g.taste);
 const best0=g.best;N.settle(g,rec);Object.assign(g.log[g.log.length-1],R);if(g.log.length>60)g.log.shift();Rz.calm(g);g.lesson1=r.insight&&r.insight.p1>r.insight.p0+.04&&r.insight.p1>.2?r.insight:null;
 show.day=1;show.go({k:'her',h:.95});const p0=X.pct(r.before),p1=X.pct(r.after),p2=X.pct(r.answer);more(`<h3>어젯밤 그 용사들이 똑같이 다시 온다면</h3><div class="versus"><span>${p0}%</span><i>잠들기 전</i><em>${p1}%</em><i>연습한 뒤</i></div><p>100번씩 싸워 본 결과예요. 용사들도 밤새 연습해서, 그 뒤로는 ${p2}%입니다.</p>`);await say(L.grew(r.before,r.after));
 if(g.lesson1){const I=g.lesson1;more(`<h3>몸에 새긴 것</h3><p>같은 자리에서 ${X.j(X.n(I.kind),'이')} ${X.act(I.o,I.target)} 할 마음이 ${X.pct(I.p0)}%에서 ${X.pct(I.p1)}%로 바뀌었어요.</p>`);await say(L.vow(I));}
 if(g.best>best0&&[3,5,8].includes(g.best)){const t={3:'견습 마왕',5:'어엿한 마왕',8:'밤을 다스리는 마왕'}[g.best];Snd.play('win');more(`<h3>별 ${g.best}개짜리 용사들을 막아 냈어요</h3><p>이제 그믐은 ${t}입니다.</p>`);await say(g.best===8?{m:'regal',p:'regal',a:'bow',t:'처음 온 날을 기억하느냐. 그때 짐은 망토 속에 숨어 있었지. …이제는 숨지 않느니라. 네 덕분이다.'}:g.best===5?{m:'dere',p:'cheeks',t:'왕관이 이제 안 흘러내리는구나. 머리가 커진 게 아니니라. 마왕이 된 것이니라!'}:{m:'triumph',p:'ohoho',t:'호호! 견습이라는 말이 붙었지만 상관없다! 초보보다는 낫지 않느냐!'});}
 more('');save();return day();}
// ---- 수첩 ----
function book(){const l=g?g.log:[],W=600,H=150,n=Math.max(8,l.length),x=i=>30+(i+.5)*(W-40)/n,y=p=>10+(1-p)*(H-34);let s='';
 if(l.length){s+=`<h3>밤마다 얼마나 늘었나</h3><p class="small">같은 용사들과 다시 싸웠을 때 이기는 비율. 흐린 점은 잠들기 전, 진한 점은 연습한 뒤, 세모는 진 밤이에요.</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="밤마다 연습 전후 이기는 비율">${[0,.5,1].map(p=>`<line x1="26" x2="${W}" y1="${y(p)}" y2="${y(p)}" stroke="rgba(39,50,79,.18)"/><text x="0" y="${y(p)+4}" font-size="12" fill="#27324f">${p*100}</text>`).join('')}${l.map((r,i)=>r.after==null?'':`<line x1="${x(i)}" x2="${x(i)}" y1="${y(r.before)}" y2="${y(r.after)}" stroke="#8c2f45" stroke-width="3" opacity=".45"/><circle cx="${x(i)}" cy="${y(r.before)}" r="5" fill="#27324f" opacity=".35"/><circle cx="${x(i)}" cy="${y(r.after)}" r="6" fill="#8c2f45"/>${r.win?'':`<path d="M${x(i)-5} ${H-14}h10l-5-8z" fill="#27324f"/>`}<text x="${x(i)}" y="${H-1}" font-size="11" text-anchor="middle" fill="#27324f">${r.n}</text>`).join('')}</svg>`;
  s+=`<h3>싸우는 버릇</h3><p class="small">그날 밤 몬스터들에게 내린 명령의 비율이에요. 가르친 대로 바뀌는지 보세요.</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="밤마다 명령의 비율">${l.map((r,i)=>{if(!r.use)return'';let q=0;const w=Math.min(34,(W-40)/n*.74);return r.use.slice(0,4).map((u,k)=>{const h=u*(H-24),o=`<rect x="${x(i)-w/2}" y="${(H-18-q-h).toFixed(1)}" width="${w}" height="${Math.max(0,h-1).toFixed(1)}" fill="${['#d08a3c','#2f6068','#8c2f45','#7a6bab'][k]}"/>`;q+=h;return o;}).join('')+`<text x="${x(i)}" y="${H-3}" font-size="11" text-anchor="middle" fill="#27324f">${r.n}</text>`;}).join('')}</svg><p class="small"><span style="color:#a8641c">■</span> 앞뜰 <span style="color:#2f6068">■</span> 복도 <span style="color:#8c2f45">■</span> 왕좌 앞 <span style="color:#6a5b9b">■</span> 용사 쫓기</p>`;
  const w=l.filter(r=>r.why).slice(-6).reverse();if(w.length)s+=`<h3>진 밤에서 찾은 이유</h3><table><tr><th>밤</th><th>무너진 곳</th><th>다르게 했다면</th></tr>${w.map(r=>`<tr><td>${r.n}</td><td>${X.ZONE[r.why.w]}, ${X.n(r.why.who)}${r.why.ko>=0?' → '+X.n(r.why.ko):''} (${r.why.t.toFixed(0)}초)</td><td>${r.why.o?X.j(X.n(r.why.o[0]),'이')+' '+X.act(r.why.o[1],r.why.o[2]):'마법이나 처음부터 다시'}</td></tr>`).join('')}</table>`;}
 const T=(a,b,v)=>`<span>${a}</span><div><i style="left:${50+v*50}%"></i></div><span>${b}</span>`;
 $('bookIn').innerHTML=`<button class="x" type="button" id="bx">닫기</button><h2>그믐 수첩</h2><p>${g?`${X.nightName(g.night)}, 막아 낸 가장 센 용사 별 ${g.best}개. 이긴 밤 ${l.filter(r=>r.win).length}, 진 밤 ${l.filter(r=>!r.win).length}.`:''}</p>${g?`<h3>성격</h3><div class="temper">${T('조심성','담력',g.taste.b)}${T('우직함','꾀',g.taste.c)}${T('냉정함','정',g.taste.m)}${T('서먹함','믿음',g.trust*2-1)}</div>`:''}${s}<h3>무엇을 여기서 배우나</h3><p class="small">그믐은 싸움을 보는 눈만 미리 훈련하고 왔고, 무엇을 할지 고르는 부분은 텅 빈 채로 첫 밤을 맞습니다. 그 뒤로 늘어난 솜씨는 모두 이 브라우저에서, 어젯밤 기록과 꿈 연습으로 새로 배운 것이에요. 말은 미리 써 둔 문장이지만 이름, 자리, 숫자는 실제 기록에서 가져옵니다.</p><button class="reset" type="button" id="breset">모두 지우고 처음부터</button>`;
 const d=$('book');d.showModal();$('bx').onclick=()=>d.close();let sureT=0;$('breset').onclick=e=>{if(!sureT){sureT=1;e.target.textContent='정말 지울까요? 한 번 더 누르면 지워집니다';return;}try{localStorage.removeItem(KEY);}catch(x){}location.reload();};}
// ---- 시작 ----
function fresh(){const D=G.BRAINS;return N.newGame(unpack(D.q),unpack(D.h),(Math.random()*4e9)>>>0);}
async function begin(cont){Snd.play('pick');$('title').hidden=true;if(cont){g=load();}else{g=fresh();}head();phase='talk';if(!cont){show.day=0;show.idle([0,1,2,3]);show.go({k:'her',h:1.0});for(const x of L.intro)await say(x);save();}day().catch(oops);}
function oops(e){console.error(e);talk.hidden=false;$('who').textContent='알림';line.textContent='계산이 멈췄어요. 새로 고치면 마지막으로 저장된 아침부터 이어집니다.';next.hidden=true;picks.textContent='';}
let last=0,slowN=0;function frame(now){requestAnimationFrame(frame);if(document.hidden)return;const dt=Math.min(.05,(now-last)/1000||.016);const raw=now-last;last=now;if(innerWidth!==W0||innerHeight!==H0)resize();
 // 느린 기기에서는 화면을 조금 거칠게
 if(raw>40&&raw<400)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>50&&(show.q||1)>.6){show.q=(show.q||1)*.8;slowN=0;resize();}
 loop(dt);show.render();}
function loop(dt){if(phase==='fight'&&rec&&done){const n=speed;for(let k=0;k<n;k++)react(show.play(dt));moonArc(Math.min(1,rec.S.t/B.NIGHT));if(rec.S.over){const f=done;done=null;f();}}if(bubT>0&&(bubT-=dt)<=0)$('bub').classList.remove('on');show.update(dt);}
async function boot(){hire();const D=G.BRAINS;moonArc(0);try{if(G.FORCE_FLAT||/[?&]flat/.test(location.search))throw new Error('flat');await G.CK.load();show=new G.Show($('gl'),$('ov'));show.insetOK=true;}catch(e){if(G.TEST&&!G.FORCE_FLAT)console.error(e);show=new G.Flat($('gl'),$('ov'));await show.ready;document.body.classList.add('flat');}
 show.calm=quiet;show.label=label;G.FONT="Dodum,sans-serif";G.FONT_D="Hahmlet,serif";phase='title';show.idle([0,1,2,3,4,5]);show.go({k:'title'},true);resize();const s=load();if(s){$('cont').hidden=false;$('cont').textContent=`${X.nightName(s.night)}부터 이어서`;document.body.classList.add('has-save');}$('load').textContent='';document.body.classList.remove('boot');
 $('start').onclick=()=>begin(false).catch(oops);$('cont').onclick=()=>begin(true).catch(oops);$('note').onclick=book;$('snd').onclick=()=>{Snd.set(!Snd.on);$('snd').setAttribute('aria-pressed',Snd.on);};$('fast').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('fast').textContent=speed===1?'빠르게':speed===2?'더 빠르게':'보통으로';};
 requestAnimationFrame(t=>{last=t;frame(t);});}
G.Game={get state(){return g;},get phase(){return phase;},get show(){return show;},loop,book,set speed(v){speed=v;},boot};
if(!G.NOBOOT)boot().catch(e=>{console.error(e);$('load').textContent='열지 못했어요. 새로 고쳐 주세요.';});
})(typeof globalThis!=='undefined'?globalThis:self);
