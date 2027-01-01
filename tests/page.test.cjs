// FINALE=1 을 붙이면 별 열 개를 막은 날의 이야기까지 봅니다.
// 페이지를 통째로 열어(jsdom, 평면 화면) 여러 밤을 눌러 가며 끝까지 가 봅니다.
//   npm i --no-save jsdom && node tests/page.test.cjs [밤수]
const {JSDOM,VirtualConsole}=require('jsdom'),path=require('path'),assert=require('assert');const R=path.join(__dirname,'..'),want=+process.argv[2]||2;
const errs=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))errs.push(e.message);});vc.on('error',(...a)=>errs.push(a.map(x=>x&&x.stack||x).join(' ')));
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):()=>{},set:(t,k,v)=>{t[k]=v;return true;}});
let store={};
async function open(){const d=await JSDOM.fromFile(R+'/index.html',{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.TEST=1;w.FORCE_FLAT=1;w.HTMLCanvasElement.prototype.getContext=k=>k==='2d'?ctx():null;w.matchMedia=()=>({matches:true});w.HTMLDialogElement&&(w.HTMLDialogElement.prototype.showModal=function(){this.open=true;},w.HTMLDialogElement.prototype.close=function(){this.open=false;});w.Image=class{set src(v){assert(require('fs').existsSync(R+'/'+v),'그림 없음 '+v);setTimeout(()=>this.onload&&this.onload(),0);}get width(){return 520;}get height(){return 520;}};w.innerWidth=390;w.innerHeight=844;Object.defineProperty(w,'localStorage',{configurable:true,value:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}});}});
 await new Promise(r=>d.window.addEventListener('load',r));return d;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const d=await open(),w=d.window,$=s=>w.document.querySelector(s),said=[];for(let i=0;i<100&&!w.Game.show;i++)await wait(50);await wait(100);assert(!w.document.body.classList.contains('boot'),'시작 화면이 안 열림');
 // 곁에 있기: 평면 화면에서도 놀고 선물할 수 있고, 나가면 첫 화면으로 돌아옴
 {const b=(k,v)=>[...w.document.querySelectorAll('.bd button')].find(x=>x.dataset.bd===k&&(v==null||x.dataset.v===v)),go=s=>{for(let i=0;i<s*20;i++)w.Game.loop(.05);},hit=(k,v)=>{const x=b(k,v);assert(x&&!x.disabled,'누를 수 없음 '+k+' '+v);x.click();go(k==='do'?1.5:4);},pts=()=>w.Game.bond.data.who.geumeum.pts;go(1);$('.bd-knob').click();go(4);assert(/[가-힣]/.test($('.bd-line').textContent));assert(b('do','chu').disabled);hit('do','talk');go(3);hit('do','high');hit('hit');go(5);hit('do','rps');hit('hand','2');go(5);if(b('quit'))hit('quit');go(3);const was=pts();assert(was>3,'정이 오르지 않음');hit('tab','gift');hit('gift','star');assert.equal(pts(),was+14);hit('close');assert.equal(w.Game.show.view.k,'title');assert.equal(w.document.body.dataset.bond,undefined);assert(!$('.bd-knob').hidden);assert.deepEqual(errs,[]);console.log('곁에 있기 통과');}
 $('#start').click();
 let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n;const t0=Date.now();let nights=0,lastN=1;
 while(Date.now()-t0<170000){await wait(2);assert.deepEqual(errs,[]);const G=w.Game,s=G.state;if(!s)continue;if(s.night!==lastN){lastN=s.night;nights++;const r=s.log[s.log.length-1];console.log(`밤 ${r.n} ${r.win?'이김':'짐'} ${r.t}초, 별 ${r.star}, 같은 용사 ${r.before}→${r.after}${r.why?' 이유 있음':''}`);assert(r.before>=0&&r.after>=0&&r.use,'기록이 빠짐');if(!r.win)assert(r.why,'진 이유가 없음');}
  if(process.env.FINALE&&G.phase==='day'){Object.assign(s,{star:10,best:Math.min(s.best,9),bond:[40,40,40,40,40,40]});s.h.ord.w.fill(0);if(said.some(t=>/찻잔/.test(t))){console.log('마지막 이야기 통과');break;}}
  else if(nights>=want&&G.phase==='day')break;
  if(G.phase==='fight'){for(let i=0;i<20;i++)G.loop(.05);continue;}
  const b=[...w.document.querySelectorAll('#pick button:not(:disabled)')];if(b.length){said.push($('#line').textContent);b[rnd(b.length)].click();}else if(!$('#next').hidden){said.push($('#line').textContent);$('#next').click();}}
 assert(process.env.FINALE||nights>=want,'시간 안에 '+want+'밤을 못 넘김: '+nights);for(const t of said){assert(t&&!/undefined|NaN|\{|null/.test(t),'이상한 말: '+t);}
 console.log(said.slice(0,60).join('\n'));w.Game.book();assert(/그믐 수첩/.test($('#book').textContent)&&!/undefined|NaN/.test($('#book').innerHTML));
 store.k=store['demon-queen-1'];assert(store.k&&store.k.length<200000,'저장이 안 됨');console.log('저장 크기',store.k.length);const n0=JSON.parse(store.k).night;w.close();
 const e=await open();for(let i=0;i<100&&!e.window.Game.show;i++)await wait(50);await wait(80);const c=e.window.document.querySelector('#cont');assert(!c.hidden,'이어하기가 없음');c.click();await wait(50);assert.equal(e.window.Game.state.night,n0);assert.deepEqual(errs,[]);console.log('이어하기 통과');process.exit(0);})().catch(e=>{console.error(errs.join('\n'));console.error(e);process.exit(1);});
