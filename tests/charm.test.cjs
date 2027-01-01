// 표정과 몸짓 이름이 모두 있는지, 손길이 배움을 건드리지 않는지. node tests/charm.test.cjs
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),R=path.join(__dirname,'..');
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='width'||k==='height'?8:el(),apply:()=>el(),construct:()=>el(),set:()=>true});
const c=vm.createContext({console,setTimeout,document:{createElement:()=>el()}});c.self=c;c.globalThis=c;
const html=fs.readFileSync(R+'/index.html','utf8'),L=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of L)if(!/main\.js|sound\.js|brains\.js/.test(f))vm.runInContext(fs.readFileSync(R+'/'+f,'utf8'),c,{filename:f});
const {CK,Lines,Charm}=c,D=Charm.DATA;let n=0;const ok=(name,f)=>{f();n++;console.log('통과',name);};
const mood=(k,w)=>assert(CK.MOODS[k],'표정 없음 '+k+' '+w),pose=(k,w)=>assert(CK.POSES[k],'자세 없음 '+k+' '+w),act=(k,w)=>assert(CK.ACTS[k],'몸짓 없음 '+k+' '+w);
ok('moe.js는 그믐의 몸과 표정 다음에 읽음',()=>{const i=f=>L.indexOf(f);assert(i('kit/moe.js')>i('kit/geumeum.js')&&i('src/charm.js')>i('src/show.js')&&i('src/main.js')>i('src/charm.js'));});
ok('대사와 코드에 적힌 표정, 자세, 몸짓이 모두 있음',()=>{const s=['lines','main'].map(f=>fs.readFileSync(R+'/src/'+f+'.js','utf8')).join('\n');let k=0;for(const m of s.matchAll(/\{m:'(\w+)',p:'(\w+)'(?:,a:'(\w+)')?/g)){k++;mood(m[1],m[0]);pose(m[2],m[0]);if(m[3])act(m[3],m[0]);}assert(k>90,'대사를 못 읽음 '+k);});
ok('고르는 표의 이름이 모두 있음',()=>{for(const k in D.MOVE){mood(k,'MOVE');D.MOVE[k].forEach(a=>act(a,'MOVE '+k));}for(const k in D.CRY){assert(Lines.L.b[k],'전투 말 없음 '+k);for(const f of D.CRY[k]){mood(f.m,k);pose(f.p,k);f.a&&act(f.a,k);}}for(const T of [D.WAIT,D.TOUCH.pat,D.TOUCH.poke,{many:D.TOUCH.many}])for(const k in T)for(const [a,m] of T[k]){act(a,k);m&&mood(m,k);}});
ok('평면 화면에도 표정마다 대신 쓸 그림이 있음',()=>{const s=fs.readFileSync(R+'/src/flat.js','utf8'),PIC=vm.runInNewContext('('+s.match(/const PIC=(\{[\s\S]*?\});/)[1]+')'),used=new Set();for(const T of [D.WAIT,D.TOUCH.pat,D.TOUCH.poke,{m:D.TOUCH.many}])for(const k in T)for(const [,m] of T[k])m&&used.add(m);for(const k in D.CRY)for(const f of D.CRY[k])used.add(f.m);for(const m of fs.readFileSync(R+'/src/lines.js','utf8').matchAll(/\{m:'(\w+)'/g))used.add(m[1]);for(const m of used)assert(PIC[m],'그림 없음 '+m);});
// 가짜 무대로 손길을 여러 번
const M=()=>({mood:'tsun',act:null,talk:0,play(k){act(k,'play');this.act={name:k,t:0,dur:1};},flash(k){mood(k,'flash');}}),stage=()=>({m:M(),P:{},view:{k:'her'},dignity:0});
ok('쓰다듬고 찔러도 믿음과 성격은 그대로, 말은 늘 온전함',()=>{for(const t of [0,.4,1]){const g={trust:t,taste:{b:0,c:0,m:0}},was=JSON.stringify(g),said=[],x=new Charm(stage(),s=>said.push(s));for(let i=0;i<80;i++){x.touch({k:i%2?'pat':'poke',side:1},g,i%7?'talk':'fight');for(let k=0;k<(i%5)*40;k++)x.tick(.1,g,'talk',true);}assert.equal(JSON.stringify(g),was);assert(said.length>20);for(const s of said)assert(s&&!/undefined|\{/.test(s));}});
ok('기다리는 동안 버릇이 나오지만, 망토 속과 잠잘 때와 전투 때는 가만히',()=>{const run=(o,ph)=>{const s=Object.assign(stage(),o),x=new Charm(s,()=>{});let k=0;const p=s.m.play;s.m.play=function(a){k++;p.call(this,a);this.act=null;};if(o&&o.mood)s.m.mood=o.mood;for(let i=0;i<900;i++)x.tick(.1,{trust:.5},ph||'talk',true);return k;};assert(run()>=5);assert.equal(run({P:{hiding:1}}),0);assert.equal(run({mood:'asleep'}),0);assert.equal(run({},'fight'),0);});
ok('이름만 바뀐 대사가 아니라 저마다 다른 말',()=>{const all=[];const w=o=>typeof o==='string'?all.push(o):Object.values(o).forEach(w);w(D.S);assert.equal(new Set(all).size,all.length);});
console.log(n+'개 통과');
