// 무거운 계산(실제 밤 되짚기, 꿈 연습, 용사들의 연습)을 화면과 따로 돌립니다.
// 전투는 씨앗이 같으면 똑같이 흘러가므로, 화면이 밤을 보여 주는 동안 여기서 같은 밤을 먼저 치러 보고 이유를 찾아 둡니다.
(function(G){'use strict';
const M=G.Mind,N=G.Nights,Rz=G.Raise;
const pause=()=>new Promise(r=>setTimeout(r,0));
let mem=null; // 마지막 밤의 기록
async function drive(run,post,tag,kind){let r,last=0;do{r=run.step();const now=Date.now();if(now-last>60){last=now;post({tag,progress:r.games,win:r.win,kind});}await pause();}while(!r.done);return r;}
const nets=m=>({ord:m.ord,spell:m.spell,val:m.val});
const J={
 // 낮 수업: 오늘 배운 것을 바로 몸에 익힘
 async day(m,post){const g=m.g;await drive(N.rehearse(g,null,null,{games:m.games||96,epochs:4,seed:g.seed+g.night*7+3}),post,m.id,'day');return{q:nets(g.q),ease:g.ease};},
 // 밤: 같은 밤을 치러 기록을 만들고, 왜 무너졌는지 찾음. 화면이 싸움을 보여 주는 사이에 끝납니다.
 async night(m,post){const g=m.g,rec=N.battle(g).run();mem={rec,night:g.night,E:null,before:0};post({tag:m.id,progress:0,win:rec.S.win,kind:'result'});await pause();mem.before=N.exam(g,g.q,g.h,rec.party,rec.star,m.exam||100);await pause();const E=N.explain(g,rec,{rolls:m.rolls||12});mem.E=E;return{win:rec.S.win,t:rec.S.t,E,before:mem.before,use:rec.use,spells:rec.spells};},
 // 대화를 마친 뒤의 밤: 깨달음을 새기고 꿈 연습, 그동안 용사들도 연습
 async rest(m,post){const g=m.g;if(!mem||mem.night!==g.night){const rec=N.battle(g).run();mem={rec,night:g.night,E:N.explain(g,rec,{rolls:m.rolls||12}),before:N.exam(g,g.q,g.h,rec.party,rec.star,m.exam||100)};}
  const {rec,E,before}=mem,old=M.cloneMind(g.q);const w=Rz.night(g,rec,rec.S.win?null:E,{games:m.games||240});await drive(w.run,post,m.id,'dream');post({tag:m.id,progress:m.games||240,win:null,kind:'try'});await pause();const learnt=w.learn();await pause();const after=N.exam(g,g.q,g.h,rec.party,rec.star,m.exam||100);
  mem.old=old;return{q:nets(g.q),ease:g.ease,before,after,T:learnt.T,gone:learnt.gone,rules:g.rules||[]};},
 // 용사들도 모닥불 옆에서 어젯밤의 마왕을 떠올리며 연습. 낮 동안 뒤에서 돕니다.
 async heroes(m,post){const g=m.g,r=m.last,a=N.exam(g,g.q,g.h,r.party,r.star,m.exam||100);await pause();if(a<.3)return{h:nets(g.h),before:a,after:a,rested:1}; // 이미 크게 이기고 있으면 용사들은 쉽니다
  await drive(N.heroTrain(g,g.q,{games:a<.45?96:m.games||192}),post,m.id,'hero');return{h:nets(g.h),before:a,after:N.exam(g,g.q,g.h,r.party,r.star,m.exam||100)};}};
async function handle(m,post){try{const r=await J[m.job](m,post);post({tag:m.id,done:r});}catch(e){post({tag:m.id,error:String(e&&e.stack||e)});}}
G.Brain={handle,J};
})(typeof globalThis!=='undefined'?globalThis:self);
