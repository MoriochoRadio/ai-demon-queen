// 처음 마왕과 용사들을 훈련합니다. node tools/train.cjs out/a 600(초) seed=1
const fs=require('fs');const {Battle:B,Mind:M}=require('./load.cjs');const [,,dir,secs,...rest]=process.argv;const o={seed:1};for(const a of rest){const[k,v]=a.split('=');o[k]=+v;}fs.mkdirSync(dir,{recursive:true});
const R=B.rng(o.seed*7919);const q=M.nets(()=>R.next()),h=M.nets(()=>R.next());
const make=lo=>R=>{const hs=[6,7,8,9,10,11];for(let i=5;i>0;i--){const j=(R.next()*(i+1))|0;[hs[i],hs[j]]=[hs[j],hs[i]]}const ms=[0,1,2,3,4,5];if(R.next()<.4)for(let i=5;i>0;i--){const j=(R.next()*(i+1))|0;[ms[i],ms[j]]=[ms[j],ms[i]]}else ms[3]=3+((R.next()*3)|0);const n=R.next()<.35?3:4;return B.create({seed:(R.next()*4e9)>>>0,monsters:ms.slice(0,4),heroes:hs.slice(0,n),star:n===3?1+R.next()*.5:.7+R.next()*.5})};
const Q=[M.cloneMind(q)],Hs=[M.cloneMind(h)];const pickOpp=(p,cur,R)=>R.next()<.5?cur:p[(R.next()*p.length)|0];
const T0=new M.Trainer(q,h,{learn:0,seed:o.seed}),T1=new M.Trainer(q,h,{learn:1,seed:o.seed+1});
const m0=R=>{const S=make()(R);S.opp=pickOpp(Hs,h,R);return S},m1=R=>{const S=make()(R);S.oppQ=pickOpp(Q,q,R);return S};
const save=(m,f)=>fs.writeFileSync(f,JSON.stringify(Object.fromEntries(Object.entries(m).map(([k,n])=>[k,Buffer.from(n.w.buffer,n.w.byteOffset,n.w.byteLength).toString('base64')]))));
const t0=Date.now();let next=1,it=0;const marks=[.25,.5,1,2,3,5,7,10,14,18,22,26,30];let mk=0;
while((Date.now()-t0)/1000<+secs){const el=(Date.now()-t0)/1000/ +secs;for(const T of [T0,T1]){T.o.lr=1.2e-3*(1-.8*el);T.o.ent=.015*(1-.6*el);}let a=0,b=0;for(let i=0;i<10;i++)a+=T0.batch(m0).win/10;for(let i=0;i<10;i++)b+=(1-T1.batch(m1).win)/10;it++;
 if(it%4===0){Q.push(M.cloneMind(q));Hs.push(M.cloneMind(h));if(Q.length>24){Q.splice(1+((R.next()*12)|0),1);Hs.splice(1+((R.next()*12)|0),1);}}
 if([1,2,3,4,6,8,10,12,14,16,20,24,32,48,64,96,128,192,256].includes(it)){save(q,`${dir}/q${it}.json`);save(h,`${dir}/h${it}.json`);}
 if(it%8===0||it<4)console.log(it,((Date.now()-t0)/1000)|0,'마왕연습 승',a.toFixed(2),'용사연습 승',b.toFixed(2),'서로',M.duel(q,h,make(),100,99).toFixed(2));}
save(q,dir+'/q.json');save(h,dir+'/h.json');
