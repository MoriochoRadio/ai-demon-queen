// 흉내 낸 플레이어가 여러 밤을 키워 봅니다. node tools/campaign.cjs 폴더 스타일 씨앗 밤수
// 스타일: brave(담력) careful(조심) cunning(꾀) kind(정) random(아무거나) lazy(수업 없이 매번 같은 말) mean(지면 늘 혼냄)
const {Battle:B,Mind:M,Nights:N,Raise:R,Brain:X,mind}=require('./load.cjs'),fs=require('fs');
const [d,style,sd,nn]=process.argv.slice(2);const has=fs.existsSync(d+'/novice.json');
const h0=mind(has?d+'/heroes.json':d+'/h14.json'),g=N.newGame(has?mind(d+'/novice.json'):N.novice(mind(d+'/q.json')),h0,+sd||1),r=B.rng((+sd||1)*77);
const plan={brave:{l:[0],f:[0,1],h:[1],w:0,x:3},careful:{l:[1],f:[0,5],h:[3],w:2,x:1},cunning:{l:[2,2,4],f:[2,4],h:[5,4],w:3,x:2},kind:{l:[3],f:[3,5,1],h:[2],w:1,x:0},lazy:{l:[4],f:[0],h:[0],w:0,x:0},mean:{l:[1],f:[0],h:[0],w:2,x:1}}[style];
const pick=a=>a[(r.next()*a.length)|0],out={style,seed:+sd,win:[],star:[],before:[],after:[],ans:[],use:[],taste:null,lost:[],t:[],exp:[]};
(async()=>{for(let n=0;n<(+nn||10);n++){const p=plan||{l:[0,1,2,3,4],f:[0,1,2,3,4,5],h:[0,1,2,3,4,5,6],w:(r.next()*4)|0,x:(r.next()*4)|0};
 if(n){R.lesson(g,pick(p.l));R.friend(g,pick(p.f));await X.J.day({g,id:1},()=>{});}else R.friend(g,pick(p.f));
 R.hint(g,pick(p.h));const star=g.star,a=await X.J.night({g,id:1,rolls:8,exam:80},()=>{});const rec=N.battle(g).run();
 out.win.push(rec.S.win);out.star.push(star);out.t.push(Math.round(rec.S.t));out.lost.push(rec.S.U.slice(0,4).filter(u=>!u.alive).length);const s=rec.use.reduce((x,y)=>x+y);out.use.push([rec.use[0],rec.use[1]+rec.use[2]+rec.use[3],rec.use[4],rec.use[5]+rec.use[6]+rec.use[7]+rec.use[8],rec.use[9]].map(x=>Math.round(100*x/s)));
 R.talk(g,rec.S.win,rec.S.win?p.w:p.x);const b=await X.J.rest({g,id:1,exam:80},()=>{});const c=await X.J.heroes({g,id:1,exam:80,last:{party:rec.party,star}},()=>{});b.answer=c.after;out.before.push(+b.before.toFixed(2));out.after.push(+b.after.toFixed(2));out.ans.push(+b.answer.toFixed(2));if(!rec.S.win)out.exp.push([+a.E.drop.toFixed(2),a.E.best?+(a.E.best.p-a.E.base).toFixed(2):0,b.T&&b.T.rule?1:0]);
 N.settle(g,rec);R.calm(g);}
 out.taste=g.taste;out.rules=g.rules.length;out.trust=+g.trust.toFixed(2);console.log(JSON.stringify(out));})();
