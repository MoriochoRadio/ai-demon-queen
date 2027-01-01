// 그믐의 몸짓과 손길: 말마다 어울리는 몸짓을 고르고, 기다리는 동안 버릇이 나오고, 쓰다듬거나 찌르면 반응합니다.
// 보이는 것만 다룹니다. 믿음, 성격, 전투는 읽기만 하고 바꾸지 않습니다.
(function(G){'use strict';
const CK=G.CK,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),one=L=>L[Math.floor(Math.random()*L.length)];
// 송곳니: 새 표정에도 (kit/moods.js와 같은 뜻)
for(const [k,v] of [['wink',2],['mischief',2],['sparkle',1],['giggle',1],['yawn',1]])CK.MOODS[k]=Object.assign({},CK.MOODS[k],{fang:v});
// 대사에 몸짓이 적혀 있지 않을 때, 그 표정에 어울리는 것
const MOVE={haughty:['hairfix','crownfix','nod'],triumph:['bounce','guts','peace'],tsun:['fidget','tantrum','hairfix'],fume:['tantrum','guts'],dere:['fidget','sway','hide'],shock:['poke'],regal:['nod','hairfix','crownfix'],bark:['guts'],ponder:['wonder','tilt'],teary:['fidget'],sad:['sigh'],shy:['hide','fidget'],smile:['sway','clap'],laugh:['clap','bounce'],proud:['peace','guts','crownfix'],smug:['hairfix','crownfix'],focus:['guts'],curious:['peek','wonder'],pout:['tantrum','sigh'],sparkle:['wiggle','bounce'],giggle:['giggle']};
// 전투에서 같은 일이 나도 늘 같은 얼굴은 아니게. 절반쯤은 원래 것
const CRY={slam:[{m:'sparkle',p:'fists',a:'bounce'},{m:'triumph',p:'ohoho'}],koH:[{m:'wink',p:'hips',a:'peace'},{m:'sparkle',p:'fists',a:'bounce'},{m:'giggle',p:'ohoho'}],last:[{m:'determined',p:'command',a:'guts'},{m:'sparkle',p:'fists',a:'wiggle'}],koM:[{m:'fluster',p:'startle',a:'hide'},{m:'teary',p:'hem'},{m:'plead',p:'clasp',a:'beg'}],crumble:[{m:'fluster',p:'flail'}],grab:[{m:'fluster',p:'flail',a:'tantrum'},{m:'fume',p:'fists',a:'tantrum'}],light:[{m:'squeeze',p:'startle'},{m:'dazed',p:'startle'}],learned:[{m:'wink',p:'hips',a:'peace'},{m:'proud',p:'command',a:'guts'},{m:'sparkle',p:'fists',a:'wiggle'}],dawn:[{m:'determined',p:'fists',a:'guts'},{m:'drowsy',p:'fists'}]};
// 기다리는 동안의 버릇
const WAIT={tsun:[['crownfix'],['hairfix'],['tilt'],['peek','curious'],['fidget','tsun'],['wonder','curious'],['sigh']],dere:[['sway','smile'],['fidget','dere'],['peek','smile'],['hairfix'],['crownfix'],['wiggle','smile'],['heart','giggle']],long:[['yawn','yawn'],['nodoff','drowsy'],['sigh','jito'],['stretch']]};
const TOUCH={pat:{cold:[['poke','tsun'],['tantrum','fume']],tsun:[['fidget','tsun'],['nuzzle','shy'],['hide','shy']],dere:[['nuzzle','melt'],['nuzzle','melt'],['sway','melt']]},poke:{cold:[['poke','shock'],['tantrum','fume']],tsun:[['poke','shock'],['tantrum','fume'],['poke','tsun']],dere:[['poke','giggle'],['hide','shy'],['tantrum','pout']]},many:[['tantrum','fume'],['sigh','jito'],['tantrum','pout']]};
const S={pat:{cold:['무, 무엄하다! 누가 머리를 만지라 했느냐!','짐의 머리는 왕관 자리이니라. 손 자리가 아니니라.','…차갑지는 않구나. 네 손 말이다. 그뿐이니라.'],
  tsun:['이, 이건 왕관이 흘러내려서 가만히 있는 것이니라.','무엄하다! …그만하라고는 안 했느니라.','흥. 셋만 세겠다. 하나, 둘… 둘… 둘…','짐은 마왕이니라. 고양이가 아니니라. …거기, 조금 더 위.'],
  dere:['…오늘은 무엄하지 않은 걸로 하마.','그만하면 안 되느니라. 명령이니라.','왕관보다 네 손이 조금 더 좋다는 말은… 안 했느니라!','이러면 마왕의 위엄이… 모르겠다, 오늘은 쉬는 날이니라.']},
 poke:{cold:['지금 마왕의 볼을 누른 것이냐?','에구! 볼은 약점이 아니니라!'],tsun:['볼을 왜 누르느냐! 짐은 말랑이가 아니니라!','…짐이 그렇게 만만해 보이느냐?','한 번만 더 누르면 그림자 손을 부르겠느니라!'],dere:['후후, 그만하거라. 웃음이 나지 않느냐.','그렇게 짐과 놀고 싶었느냐? 말로 하거라.','이번엔 짐이 누를 차례이니라. 볼을 내놓거라.']},
 many:['그만! 그만이니라! 수첩에 적어 두겠다!','벌써 여러 번이니라. 다 세고 있느니라.','이 성에서 짐에게 이러는 건 너밖에 없느니라.'],
 fight:['지, 지금은 싸우는 중이니라!','나중에! 이기고 나서 하거라!','…기운이 나긴 했느니라. 조금.'],
 sleep:['음냐… 한 번만 더…','쿨… 거기이니라… 쿠울…'],cape:['……망토를 달래 주는 녀석은 처음이니라.','짐은 지금 여기 없느니라. …계속하거라.'],
 wait:{tsun:['…아직 생각 중이냐? 천천히 하거라. 짐은 바쁘지만.','흠흠. 짐은 여기 서 있느니라.','왕관을 닦는 중이니라. 기다리는 게 아니니라.'],dere:['네가 말이 없으니 조금 심심하구나.','…자는 것은 아니지? 짐이 옆에서 지켜 주마.']}};
const tier=g=>{const t=g?g.trust:.35;return t<.28?'cold':t<.65?'tsun':'dere';};
class Charm{
 constructor(show,say){this.show=show;this.say=say;this.next=5;this.idle=0;this.n=0;this.at=-99;this.said=-99;this.t=0;this.hinted=0;}
 act(a,mood,o){const m=this.show.m;if(!a)return;m.play(a,o);if(mood)m.flash(mood,(CK.ACTS[a]?CK.ACTS[a].dur:1.5)+.4);}
 // 대사의 얼굴에 몸짓을 붙임. 대사에 적힌 표정은 그대로
 line(x){const m=this.show.m;this.idle=0;if(x.a||x.h||!MOVE[x.m]||Math.random()<.35)return;let L=MOVE[x.m];if(this.show.dignity>=1)L=L.filter(a=>a!=='crownfix');m.play(one(L));m.flashT=0;}
 cry(k,f){const L=CRY[k];return f&&L&&Math.random()<.55?one(L):f;}
 // 손길이 닿은 곳: 머리는 pat, 얼굴은 poke
 hit(x,y){const s=this.show,k=s.view.k,q=s.inset;if(q&&k!=='her'&&k!=='title'){if(x<q.x||x>q.x+q.w||y<q.y||y>q.y+q.h)return null;const v=(y-q.y)/q.h;return v<.42?{k:'pat',side:1}:v<.78?{k:'poke',side:x>q.x+q.w/2?-1:1}:null;}
  const h=this.head();if(!h)return null;const dx=(x-h.x)/h.r,dy=(y-h.y)/h.r;if(Math.abs(dx)<1.05&&dy>-1.5&&dy<-.2)return{k:'pat',side:1};if(Math.abs(dx)<.85&&dy>=-.2&&dy<.95)return{k:'poke',side:dx>0?-1:1};return null;}
 // 화면에서 머리가 있는 자리와 크기
 head(){const s=this.show,k=s.view.k;if(k!=='her'&&k!=='title')return null;if(G.Flat&&s instanceof G.Flat)return k==='her'&&s.at?{x:s.at[1]+536*s.at[0],y:205*s.at[0],r:105*s.at[0]}:null;
  const v=s.P.bones.Head.getWorldPosition(new THREE.Vector3()),c=k==='title'?s.front(s.cam2):s.cam;v.y+=.085;const u=v.clone();u.y+=.13;v.project(c);u.project(c);if(k==='title')c.clearViewOffset();return{x:(v.x+1)/2*s.w,y:(1-v.y)/2*s.h,r:Math.abs(u.y-v.y)/2*s.h};}
 touch(h,g,phase){const s=this.show,m=s.m,asleep=m.mood==='asleep',cape=s.P.hiding||s.hid;this.idle=0;this.n=this.t-this.at>18?1:this.n+1;this.at=this.t;const T=tier(g),many=this.n>4&&!(h.k==='pat'&&T==='dere');let L;
  if(asleep){m.flash('melt',1.6);L=S.sleep;}else if(cape){m.play('tilt');L=S.cape;}else{const [a,mo]=one(many?TOUCH.many:TOUCH[h.k][T]);this.act(a,mo,{side:h.side});s.fixed=h.k==='pat'?0:s.fixed;L=phase==='fight'?S.fight:many?S.many:S[h.k][T];}
  if(this.t-this.said>2.8){this.said=this.t;this.say(this.pick(L));}}
 pick(L){let t=one(L);if(t===this.last&&L.length>1)t=L[(L.indexOf(t)+1)%L.length];return this.last=t;}
 // 누르고 쓸면 계속 기대고 있음
 stroke(){const m=this.show.m,a=m.act;if(a&&a.name==='nuzzle'&&a.t>a.dur*.6){a.t=a.dur*.3;m.flash(m.flashMood||'melt',2.2);}this.at=this.t;this.idle=0;}
 wake(){this.idle=0;}
 tick(dt,g,phase,waiting){this.t+=dt;const s=this.show,m=s.m,k=s.view.k,f=phase==='fight';
  const lost=f&&s.S?s.S.U.slice(0,4).filter(u=>!u.alive).length/4+(s.S.crown>.05?.5:0):0,mood=m.mood;m.body={tense:clamp(lost+(/shock|fume|teary|tearup/.test(mood)?.4:0),0,1),glad:/triumph|laugh|dere|smile|proud|sparkle|giggle/.test(mood)?.7:0,tired:mood==='asleep'?0:this.idle>30?.5:0};
  // 왕관은 고쳐 써도 조금씩 다시 흘러내림
  const a=m.act;if(a&&a.name==='crownfix'&&a.t>a.dur*.45)s.fixed=1;else if(s.fixed>0)s.fixed=Math.max(0,s.fixed-dt*(a&&/bounce|tantrum|poke|nuzzle/.test(a.name)?1.6:.10));
  if(f||k!=='her'&&k!=='title'||s.P.hiding||s.hid||mood==='asleep'){this.idle=0;return;}this.idle+=dt;if(m.act||m.talk>0||(this.next-=dt)>0)return;this.next=6+Math.random()*7;const T=tier(g),L=(this.idle>28?WAIT.long:WAIT[T==='dere'?'dere':'tsun']).filter(q=>q[0]!=='crownfix'||!(s.dignity>=1));this.act(...one(L));
  if(waiting&&this.idle>22&&this.t-this.hinted>45){this.hinted=this.t;this.say(this.pick(S.wait[T==='dere'?'dere':'tsun']));}}
}
Charm.DATA={MOVE,CRY,WAIT,TOUCH,S};G.Charm=Charm;
})(typeof globalThis!=='undefined'?globalThis:self);
