// 따로 재는 것들. node tools/measure.cjs adapt|fixed|scene 씨앗
const {Battle:B,Mind:M,Nights:N,Raise:R,mind}=require('./load.cjs'),D=__dirname+'/../data/';
const [mode,sd]=[process.argv[2],+process.argv[3]||1],q0=mind(D+'novice.json'),h0=mind(D+'heroes.json'),f2=x=>x.toFixed(2);
const P=[[6,8,9,10],[6,7,8,11],[7,9,10,11],[6,7,10,11],[7,8,9,11]],test=(g,q,h,star,n)=>P.reduce((s,p,i)=>s+N.exam(g,q,h,p,star,n,900+i),0)/P.length;
if(mode==='adapt'){ // 마왕을 얼려 두고 용사만 여러 밤 연습, 그다음 거꾸로
 const g=N.newGame(q0,h0,sd);g.star=3;for(let i=0;i<4;i++){N.rehearse(g,null,null,{games:240,seed:sd*50+i}).run();g.night++;}const frozen=M.cloneMind(g.q),row=[test(g,frozen,g.h,3,60)];
 for(let i=0;i<8;i++){N.heroTrain(g,frozen,{games:192,seed:sd*90+i,lr:+process.env.LR||undefined,epochs:+process.env.EP||undefined}).run();g.night++;row.push(test(g,frozen,g.h,3,60));}
 const back=[row[row.length-1]];for(let i=0;i<4;i++){N.rehearse(g,null,null,{games:240,seed:sd*70+i}).run();g.night++;back.push(test(g,g.q,g.h,3,60));}
 console.log(`씨앗${sd} 마왕을 얼려 두고 용사만 8밤 연습, 마왕이 이기는 비율:`,row.map(f2).join(' '),'| 그 용사들에게 맞춰 마왕이 다시 4밤:',back.map(f2).join(' '));}
if(mode==='fixed'){ // 늘 같은 자리만 지키는 꼼수들
 const g=N.newGame(q0,h0,sd);const FX={'모두 앞뜰':[0,0,0,0],'모두 왕좌':[4,4,4,4],'복도 하나씩+왕좌':[1,2,3,4],'가운데 복도에 모두':[2,2,2,2],'왕좌 셋+가운데':[4,4,2,4]};
 for(const [n,o] of Object.entries(FX)){const out=[];for(const star of [1,3,5]){let w=0,c=0;for(const p of P)for(let k=0;k<30;k++){const S=B.create({seed:k*31+p[1]+sd*999,monsters:[0,1,2,3],heroes:p,star:N.mulOf(star)+N.handi(p)}),r=B.rng(k+sd*77);while(!S.over){M.decide(S,q0,0,r,.6);for(let i=0;i<4;i++)if(S.U[i].alive)S.U[i].order=o[i];M.decide(S,h0,1,r,.6);for(let z=0;z<M.STEP&&!S.over;z++)B.tick(S);}w+=S.win;c++;}out.push(f2(w/c));}console.log(`씨앗${sd} ${n.padEnd(10)} 별1·3·5:`,out.join(' '));}}
if(mode==='scene'){ // 진 장면을 다시 겪는 연습이 정말 도움이 되나: 같은 용사들과 다시 붙었을 때
 const S={'어젯밤 장면+해 보기':[],'어젯밤 장면만':[],'아무 밤이나':[]},b0=[],b1=[],T={'어젯밤 장면+해 보기':[],'어젯밤 장면만':[],'아무 밤이나':[]};for(let s=0;s<6;s++){const g=N.newGame(q0,h0,sd*1000+s);g.star=2;for(let i=0;i<2;i++){N.rehearse(g,null,null,{games:240,seed:sd*31+s*7+i}).run();g.night++;}let rec=null;for(let k=0;k<12;k++){g.night++;rec=N.battle(g).run();if(!rec.S.win)break;}if(rec.S.win)continue;const E=N.explain(g,rec,{rolls:10});b0.push(N.exam(g,g.q,g.h,rec.party,2,160));b1.push(N.roll(rec.snaps[E.back],g.q,g.h,160,777));
  for(const [k,[r,e,t]] of Object.entries({'어젯밤 장면+해 보기':[rec,E,.6],'어젯밤 장면만':[rec,E,0],'아무 밤이나':[null,null,0]})){const c=Object.assign({},g,{q:M.cloneMind(g.q)});if(r)R.night(c,r,e,{games:240,seed:s*17+3,tryout:t}).run.run();else{const same=rec.party;N.rehearse(c,null,null,{games:240,seed:s*17+3}).run();}S[k].push(N.exam(c,c.q,c.h,rec.party,2,160));T[k].push(N.roll(rec.snaps[E.back],c.q,c.h,160,777));}}
 console.log(`씨앗${sd} 연습 전 ${f2(b0.reduce((a,b)=>a+b,0)/b0.length)} (${b0.length}밤)`,Object.entries(S).map(([k,v])=>k+' '+f2(v.reduce((a,b)=>a+b,0)/v.length)).join(' | '),'\n   무너지기 직전부터 다시: 전',f2(b1.reduce((a,b)=>a+b,0)/b1.length),Object.entries(T).map(([k,v])=>k+' '+f2(v.reduce((a,b)=>a+b,0)/v.length)).join(' | '));}

if(mode==='tactic'){ // 전술 수첩이 정말 도움이 되나. 고를 때와 다른 씨앗으로 다시 잼
 const o=[];let tried=0;for(let s=0;s<10;s++){const g=N.newGame(q0,h0,sd*2000+s);g.star=2+s%3;for(let i=0;i<1+s%4;i++){N.rehearse(g,null,null,{games:240,seed:sd*31+s*7+i}).run();g.night++;}let rec=null;for(let k=0;k<12;k++){g.night++;rec=N.battle(g).run();if(!rec.S.win)break;}if(rec.S.win)continue;tried++;const E=N.explain(g,rec,{rolls:10}),T=N.tactic(g,rec,E);if(!T||!T.rule)continue;const b=N.ruleBias([T.rule]),S=rec.snaps[E.back];
  const r=[N.roll(S,g.q,g.h,200,5555),N.roll(S,g.q,g.h,200,5555,null,b),N.exam(g,g.q,g.h,rec.party,rec.star,300,8181),N.exam(g,g.q,g.h,rec.party,rec.star,300,8181,b)];let a=0,c=0;for(const p of P){a+=N.exam(g,g.q,g.h,p,rec.star,60,91);c+=N.exam(g,g.q,g.h,p,rec.star,60,91,b);}r.push(a/5,c/5);o.push(r);}
 const m=k=>f2(o.reduce((a,r)=>a+r[k],0)/o.length);console.log(`씨앗${sd} 진 ${tried}밤 중 전술 ${o.length}개 적음. 없을 때→있을 때: 그 순간부터 ${m(0)}→${m(1)}, 같은 용사 ${m(2)}→${m(3)}, 다른 용사들 ${m(4)}→${m(5)}`);}
