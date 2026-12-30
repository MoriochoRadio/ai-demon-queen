// 그믐의 말. 문장은 미리 써 둔 것이고, 어떤 말을 할지와 빈칸에 들어갈 이름, 자리, 숫자는 모두 실제 전투 기록에서 옵니다.
(function(G){'use strict';
const B=G.Battle,has=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return c>=0&&c<11172&&c%28>0;},rieul=w=>(w.charCodeAt(w.length-1)-0xac00)%28===8;
// 조사 붙이기: j('뭉치','이') → 뭉치가
const MON=['달그락','깜빡','말랑','호롱','포근'],nn=w=>MON.includes(w)?w+'이':w; // 받침 있는 몬스터 이름은 '달그락이'처럼 부름
const j=(w0,p)=>{const w=nn(w0);return w+({이:has(w)?'이':'가',은:has(w)?'은':'는',을:has(w)?'을':'를',과:has(w)?'과':'와',아:has(w)?'아':'야',로:has(w)&&!rieul(w)?'으로':'로',이다:has(w)?'이다':'다',이라:has(w)?'이라':'라'})[p];};
const n=k=>k<0?'누군가':B.KIND[k].n;
const ZONE=['앞뜰','위 복도','가운데 복도','아래 복도','왕좌 앞'];
const act=(o,t)=>o===0?'앞뜰로 나가게':o<4?ZONE[o]+'를 막게':o===4?'왕좌 앞을 지키게':o<9?j(n(t),'을')+' 쫓게':'물러나 쉬게';
const acted=(o,t)=>o===0?'앞뜰로 나갔다면':o<4?ZONE[o]+'를 막았다면':o===4?'왕좌 앞을 지켰다면':o<9?j(n(t),'을')+' 쫓았다면':'잠깐 물러나 쉬었다면';
const doing=(o,t)=>o===0?'앞뜰로 나간다':o<4?ZONE[o]+'를 막는다':o===4?'왕좌 앞을 지킨다':o<9?j(n(t),'을')+' 쫓는다':'물러나 쉰다';
const when=r=>`${j(n(r.who),'이')} ${r.zone===0?'앞뜰에 있으면':r.zone===4?'왕좌 앞까지 오면':ZONE[r.zone]+'에 들어오면'}`,ruleText=r=>`${when(r)} ${r.sp!=null?`${nn(n(r.tk))}에게 ${j(['그림자 손','별똥별','장막','부르기'][r.sp],'을')} 쓴다`:`${j(n(r.kind),'이')} ${doing(r.o,r.tk)}`}`;
const SP=['그림자 손','별똥별','장막','부르기'];
const pct=p=>Math.round(p*100);
const ORDN=['','첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째','열째'];
const nightName=k=>k<=10?ORDN[k]+' 밤':k+'번째 밤';
// {m 표정, p 자세, a 몸짓, t 말}
const L={
 intro:[
  {m:'haughty',p:'ohoho',t:'호호! 드디어 왔느냐. 짐이 바로 이 성의 새 주인, 마왕 그믐이니라!'},
  {m:'regal',p:'command',t:'밤마다 용사들이 저 왕관을 훔치러 온다더군. 걱정 마라. 짐은 태어날 때부터 위대했느니라.'},
  {m:'tsun',p:'crossed',t:'…뭐, 전투는 오늘이 처음이다만. 그래서 너를 부른 게 아니니라! 심심해서 불렀을 뿐이니라!'}],
 dayWin:[{m:'triumph',p:'hips',t:'일어났느냐? 어젯밤 짐의 활약을 다시 이야기해도 좋으니라.'},{m:'regal',p:'regal',t:'좋은 아침이니라. 왕관은 오늘도 반짝이는구나.'},{m:'haughty',p:'crossed',t:'이긴 다음 날이라고 쉴 줄 알았느냐? 짐은 부지런한 마왕이니라.'}],
 dayLose:[{m:'tsun',p:'crossed',t:'…뭘 보느냐. 하나도 안 분하니라. 잠도 푹 잤느니라. 두 시간이나.'},{m:'fume',p:'fists',t:'오늘은 다르다! 어제의 짐과 같다고 생각하면 큰코다칠 것이니라!'},{m:'ponder',p:'think',t:'왔느냐. 밤새 생각해 봤는데… 아니, 별로 안 생각했다! 조금! 아주 조금!'}],
 dayDebut:[{m:'haughty',p:'hips',t:'첫 밤이 오기 전에 부하들과 인사부터 하자꾸나. 누구에게 먼저 가 볼까?'}],
 askLesson:[{m:'curious',p:'think',t:'그래서, 오늘은 무엇을 가르쳐 줄 테냐? 정 원한다면 배워 줄 수도 있느니라.'},{m:'haughty',p:'crossed',t:'오늘 수업은 무엇이냐? 짐이 특별히 들어 주마.'},{m:'dere',p:'behind',t:'수업 시간이니라. …기다린 건 아니다. 마침 여기 서 있었을 뿐이니라.'}],
 learn:{charge:[{m:'bark',p:'command',t:'돌격! 돌격이니라! 먼저 치는 쪽이 멋있는 법이지!'},{m:'triumph',p:'hips',t:'봤느냐? 방금 짐의 돌격 신호, 아주 우렁찼지 않느냐!'}],hold:[{m:'focus',p:'regal',t:'버틴다… 버틴다… 어, 언제까지 버티면 되느냐?'},{m:'regal',p:'regal',t:'움직이지 않는 것도 실력이라. 흠, 짐의 품위와 어울리는구나.'}],trick:[{m:'smug',p:'ohoho',t:'후후, 앞문을 보는 척 뒷문을 친다. 짐은 역시 천재이니라.'},{m:'smug',p:'think',t:'정면으로 싸우는 척하고 뒤의 약한 녀석부터… 좋다, 아주 마왕답구나.'}],care:[{m:'dere',p:'carry',t:'이리 오너라, 붕대를… 아니, 칭칭 감는 게 아니었느냐? 미안하구나.'},{m:'shy',p:'cheeks',t:'다친 녀석을 먼저 물린다라. 다, 당연히 알고 있었느니라. 짐의 부하이지 않느냐.'}],spell:[{m:'focus',p:'command',t:'그림자야, 더 빨리 일어나거라… 됐다! 방금 봤느냐? 봤지?'},{m:'proud',p:'hips',t:'주문을 반 박자 빨리 외울 수 있게 됐느니라. 혀는 두 번 깨물었다만.'}]},
 askFriend:[{m:'haughty',p:'hips',t:'수업은 이만하면 됐다. 자, 누구를 보러 갈까?'},{m:'dere',p:'behind',t:'부하들 얼굴도 봐 둬야지. 마왕의 의무이니라. 의무.'}],
 friend:{0:[{m:'dere',p:'carry',t:'뭉치야, 어깨에 또 꽃이 피었구나. …물은 짐이 줬느니라. 비밀이다.'},{m:'smile',p:'clasp',t:'뭉치 옆은 따뜻하니라. 돌인데도. 이상한 녀석.'}],1:[{m:'laugh',p:'hips',t:'달그락아, 뼈가 하나 남는구나? 어디 건지 모르겠다고? 일단 머리에 얹어 두거라.'},{m:'dere',p:'clasp',t:'무너져도 다시 일어나는 건 달그락이가 짐보다 낫구나. …방금 건 못 들은 걸로 하거라.'}],2:[{m:'smile',p:'clasp',t:'깜빡아, 거꾸로 매달리면 짐도 거꾸로 보이느냐? …그럼 짐이 웃는 게 화난 걸로 보였겠구나.'},{m:'curious',p:'think',t:'깜빡이 귀가 쫑긋하면 성문 밖에 누가 왔다는 뜻이니라. 똑똑한 녀석.'}],3:[{m:'laugh',p:'cheeks',t:'말랑아, 볼을 빌려다오. …말랑하구나. 세상에서 제일 말랑하구나.'},{m:'dere',p:'carry',t:'말랑이가 짐의 장갑을 삼켰느니라. 괜찮다. 한 짝 더 있느니라.'}],4:[{m:'curious',p:'think',t:'호롱아, 너는 화가 나면 파래지느냐, 기분이 좋으면 파래지느냐? 늘 파랗구나.'},{m:'dere',p:'clasp',t:'밤에 책 읽을 때 호롱이가 옆에 와 앉더구나. …기특한 녀석.'}],5:[{m:'dere',p:'clasp',t:'포근아, 졸리면 자거라. 짐도 옆에서 딱 5분만… 아니, 안 잔다. 마왕은 안 잔다.'},{m:'smile',p:'carry',t:'포근이 갓 밑에서는 비를 피할 수 있느니라. 둘이 들어가면 좁다만, 나쁘지 않구나.'}]},
 guest:k=>({m:'proud',p:'hips',t:`좋다, 오늘 밤 네 번째 자리는 ${nn(n(k))}에게 맡기마!`}),
 askHint:[{m:'regal',p:'command',t:'해가 지는구나. 저기 온다. 하고 싶은 말이 있으면 지금 하거라.'},{m:'focus',p:'crossed',t:'발소리가 들리느니라. 넷이구나. …한마디 해 줘도 좋으니라. 듣고 결정하마.'},{m:'haughty',p:'hips',t:'용사들이 왔다. 짐에게 귀띔할 것이 있느냐?'}],
 obey:[{m:'tsun',p:'crossed',t:'흥, 마침 짐도 똑같이 생각하고 있었느니라.'},{m:'dere',p:'fists',t:'…알겠다. 네 말대로 해 보마. 이번만이니라!'},{m:'regal',p:'command',t:'좋다. 네 말을 믿고 가 보겠느니라.'}],
 refuse:[{m:'haughty',p:'crossed',t:'싫으니라! 짐은 짐의 방식대로 하겠다. …조금 더 친해지면 생각해 보마.'},{m:'tsun',p:'hips',t:'흐응. 듣긴 들었다. 따른다고는 안 했느니라.'}],
 freeHint:[{m:'triumph',p:'ohoho',t:'호호, 짐을 믿는다는 뜻이렷다! 잘 봐 두거라!'},{m:'dere',p:'fists',t:'짐 뜻대로 하라고? …그, 그렇게 믿어 주면 오히려 떨리지 않느냐!'}],
 // 전투 중. 실제로 일어난 일에만 반응
 b:{start:['막아라! 왕관은 못 준다!','자, 밤이 시작됐느니라!','다들 자리로!'],hand:['그림자야, 붙잡아라!','거기 서라, 이 녀석!'],star:['별이여, 떨어져라!','하늘을 조심하거라!'],veil:['장막! 다치지 마라!','짐의 부하에게 손대지 마라!'],call:['이리 돌아오너라!','왕좌로 와라, 어서!'],koH:['호호! 하나 돌려보냈다!','집에 가서 푹 쉬거라!','봤느냐? 방금 봤느냐!'],koM:['앗, {b}!','{b}! 괜찮으냐?!','으윽, {b}까지…'],grab:['왕관에서 손 떼라!','그, 그건 안 된다! 놔라!','떨어져라! 떨어지란 말이다!'],light:['저 녀석이 등불을 켰다! 눈부시다!','복도가 밝아졌느니라… 곤란하구나.'],slam:['뭉치야, 잘한다!'],crumble:['달그락아! …아, 다시 조립되지, 참.'],learned:['여기다! 어젯밤 배운 대로!','이번엔 안 당한다! 배웠느니라!'],dawn:['해가 뜬다! 조금만 더!'],last:['하나 남았다! 끝내자!']},
 win:[{m:'triumph',p:'ohoho',a:'cheer',t:'호호호! 봤느냐! 이것이 마왕 그믐의 실력이니라!'},{m:'laugh',p:'cheer',a:'cheer',t:'이겼다! 이겼… 흠흠. 당연한 결과이니라.'},{m:'regal',p:'regal',t:'왕관은 그대로다. 짐의 성은 오늘도 무사하니라.'}],
 winDignified:[{m:'regal',p:'regal',t:'잘 싸워 주었다, 모두. 용사들도 무사히 돌아갔구나.'},{m:'smile',p:'clasp',t:'이제 알 것 같으니라. 이기는 건 짐이 아니라 우리가 하는 것이더구나.'}],
 lose:[{m:'teary',p:'tuckin',h:1,t:'……망토가 말을 했다고 생각하거라. 짐은 지금 여기 없느니라.'},{m:'tearup',p:'tuckin',h:1,t:'안 운다. 이건… 망토에 먼지가 있어서…'},{m:'fume',p:'tuckin',h:1,t:'오늘은 바람이 세서 진 것이니라. 바람이. 성 안인데도 바람이 셌느니라.'}],
 loseDignified:[{m:'sad',p:'clasp',t:'졌구나. …괜찮다. 어디서 무너졌는지 짐이 똑똑히 봤느니라.'}],
 why(E,S){const o=[],z=ZONE[E.where],w=n(E.whoKind),T=E.t<2?'시작하자마자였느니라. ':E.t.toFixed(0)+'초쯤이었느니라. ';let t;
  if(E.koKind>=0)t=T+`${z}에서 ${j(w,'이')} ${j(n(E.koKind),'을')} 쓰러뜨렸지. 거기서부터 무너졌다.`;
  else if(E.grab>=0)t=T+`${j(n(S.U[E.grab].kind),'이')} 왕관에 손을 댔는데, 막을 녀석이 곁에 없었다.`;
  else if(E.light>=0)t=T+`${['위 복도','가운데 복도','아래 복도'][E.light]} 등불이 켜졌지. 성이 밝아지니 다들 힘을 못 쓰더구나.`;
  else t=T+`${z}에서 ${j(w,'이')} 밀고 들어올 때, 거기서부터 기울었다.`;
  o.push({m:'sad',p:'think',t});return o;},
 best(E){const b=E.best,a=pct(E.base),c=pct(b.p);if(b.o!=null){const k=n(b.kind);return{m:'ponder',p:'think',t:`되짚어 봤느니라. 그때 ${j(k,'이')} ${acted(b.o,b.target)}… 이길 길이 100번 중 ${a}번에서 ${c}번으로 늘어났을 것이다.`};}return{m:'ponder',p:'think',t:`그때 ${nn(n(b.target))}에게 ${j(SP[b.sp],'을')} 썼다면… 100번 중 ${a}번이 ${c}번이 됐을 것이니라. 아까워라.`};},
 noBest:{m:'pout',p:'crossed',t:'뭘 바꿨어야 했는지는… 여러 번 되짚어도 뚜렷하지 않구나. 이미 많이 밀린 뒤였느니라. 처음부터 다시 연습하겠다.'},
 after:{comfort:{m:'shy',p:'cheeks',a:'shy',t:'누, 누가 위로해 달라고 했느냐! …조금만 더 옆에 있거라.'},scold:{m:'teary',p:'hem',a:'scold',t:'으… 아는데… 네가 말하니까 더 아프구나. 거기만 다시 연습하겠느니라.'},review:{m:'focus',p:'think',a:'nod',t:'여기서 이렇게… 아. 아! 알았다! 외웠느니라!'},push:{m:'bark',p:'fists',a:'cheer',t:'그래! 짐이 기죽을 것 같으냐! 내일은 두 배로 간다!'},praise:{m:'dere',p:'cheeks',a:'shy',t:'그, 그 정도까지는… 한 번만 더 말해 보거라.'},thank:{m:'smile',p:'clasp',a:'bow',t:'…모두 고생했느니라. 짐이 고맙다고 했다고는 어디 가서 말하지 말고.'},careful:{m:'pout',p:'crossed',a:'sulk',t:'좋은 날에 찬물은. …알았다. 왕좌부터 단단히 지키마.'},plot:{m:'smug',p:'ohoho',t:'후후, 다음 수라. 역시 너는 짐의 참모이니라!'}},
 dream:['꿈속에서 또 싸우는 중','잠꼬대: 거기… 막아…','꿈속 용사가 자꾸 다시 온다'],
 vow:[{m:'fume',p:'fists',t:'꿈에서 열 번도 넘게 시험했느니라. 이 수는 통한다. 오늘 밤 두고 보거라!'},{m:'smug',p:'ohoho',t:'후후, 찾았느니라. 같은 수에 두 번 당하는 마왕은 없다!'},{m:'focus',p:'command',t:'수첩에 적어 뒀느니라. 다음에 그 녀석이 거기 오면 이렇게 할 것이다.'}],
 noVow:[{m:'pout',p:'crossed',t:'이것저것 해 봤다만, 이거다 싶은 수는 아직 없구나. 솜씨부터 더 키우겠느니라.'},{m:'ponder',p:'think',t:'생각한 수를 꿈에서 해 봤더니 별로더구나. 안 통하는 걸 안 것도 수확이니라.'}],
 gone:{m:'ponder',p:'think',t:'예전에 적어 둔 수 하나는 지웠느니라. 다시 해 보니 이제 안 통하더구나.'},
 grew(a,b){return b-a>.25?{m:'triumph',p:'hips',t:`하룻밤 새 이만큼이나! 어젯밤 그 녀석들, 다시 오라고 하거라!`}:b-a>.06?{m:'proud',p:'hips',t:'조금은 나아졌구나. 조금이 쌓이면 마왕이 되는 것이니라.'}:b>=.8?{m:'regal',p:'regal',t:'이미 잘하던 것을 더 단단히 했을 뿐이니라.'}:{m:'pout',p:'crossed',t:'음… 연습했는데도 그대로구나. 배우는 게 늘 앞으로만 가지는 않더구나.'};}
};
// 아침의 작은 사건. 정말 그런 일이 있었을 때 한 번씩만 나옵니다. on(g)이 참이면 그날 아침 첫 이야기가 됨
const wins=g=>g.log.filter(r=>r.win).length,tail=(g,k,w)=>g.log.length>=k&&g.log.slice(-k).every(r=>!!r.win===w),came=(g,k)=>g.log.filter(r=>r.party&&r.party.includes(k)).length;
const EVENTS=[
 {k:'first',on:g=>wins(g)===1&&tail(g,1,true),s:[{m:'dere',p:'behind',t:'…어젯밤에 이기고 나서 말이다. 잠이 안 와서 왕관을 세 번이나 닦았느니라.'},{m:'tsun',p:'crossed',t:'웃지 마라! 첫 승리는 원래 그렇게 기념하는 것이니라!'}]},
 {k:'three',on:g=>tail(g,3,true),s:[{m:'triumph',p:'ohoho',a:'proud',t:'사흘 연속으로 막아 냈다! 이제 용사들이 짐의 이름만 들어도 떨겠구나!'},{m:'ponder',p:'think',t:'…그런데 왜 매일 밤 더 즐거운 얼굴로 오는 것이냐. 저 녀석들, 놀러 오는 것 아니냐?'}]},
 {k:'lose3',on:g=>tail(g,3,false),s:[{m:'sad',p:'hem',t:'사흘이나 졌구나. 혹시… 짐이 마왕에 안 어울리는 것이냐.'}],pick:[{n:'처음보다 훨씬 늘었어. 수첩을 봐',d:{trust:.08},r:{m:'shy',p:'cheeks',t:'…정말이구나. 첫날 짐은 아무 명령이나 내렸는데. 흥, 이제 와서 그만둘 수는 없지!'}},{n:'어울리는 마왕이 되면 되지',d:{trust:.04,b:.10},r:{m:'bark',p:'fists',t:'그래! 어울리지 않으면 어울릴 때까지 하면 되느니라!'}}]},
 {k:'knight',on:g=>came(g,6)>=3,s:[{m:'pout',p:'crossed',t:'그 기사 녀석, 어제 돌아가면서 성문에 기름칠을 해 주고 갔느니라. 삐걱거린다고.'},{m:'dere',p:'think',t:'…예의 바른 적이로구나. 다음에 오면 조금만 살살 때리라고 해야겠다.'}]},
 {k:'priest',on:g=>came(g,8)>=4,s:[{m:'curious',p:'think',t:'사제가 두고 간 바구니에 붕대와 과자가 들어 있었느니라. 쪽지에는 "몬스터들 것"이라고 적혀 있더구나.'},{m:'tsun',p:'hips',t:'적의 과자는 안 먹는다! …맛은 있더구나. 짐이 먼저 독이 있나 확인한 것이니라. 네 개쯤.'}]},
 {k:'trust',on:g=>g.trust>=.75,s:[{m:'shy',p:'behind',a:'shy',t:'요즘은 말이다. 밤이 되면 네가 무슨 말을 해 줄지 먼저 생각하게 되느니라.'},{m:'tsun',p:'crossed',t:'귀, 귀띔 이야기다! 전술 이야기! 다른 뜻은 없느니라!'}]},
 {k:'cold',on:g=>g.trust<=.2,s:[{m:'pout',p:'crossed',a:'sulk',t:'…너는 짐이 잘한 건 한 번도 말해 주지 않는구나. 짐도 안다. 못하는 거.'}],pick:[{n:'미안해. 잘한 것도 많았어',d:{trust:.12},r:{m:'teary',p:'hem',t:'…그, 그런 말은 진작 해야 하는 법이니라. 바보.'}},{n:'그만큼 기대하니까 그래',d:{trust:.05,b:-.06},r:{m:'ponder',p:'think',t:'기대라. …무거운 말이구나. 하지만 나쁘지 않다.'}}]},
 {k:'bond',on:g=>g.bond.some(b=>b>=3),s:g=>{const k=g.bond.indexOf(Math.max(...g.bond));return[{m:'laugh',p:'clasp',t:`${j(n(k),'이')} 아침부터 네 발자국 소리만 나면 뛰어나가더구나. 주인은 짐인데!`},{m:'dere',p:'behind',t:'…뭐, 좋은 일이니라. 저 녀석들이 웃으면 성이 조금 덜 추워지거든.'}];}},
 {k:'rule',on:g=>g.rules&&g.rules.length>=3,s:[{m:'proud',p:'think',t:'수첩이 벌써 세 줄이니라. 모두 진 밤에 얻은 것이지. …지는 것도 아주 쓸모없지는 않구나.'}]},
 {k:'monk',on:g=>came(g,11)>=4,s:[{m:'fume',p:'fists',t:'권사 녀석이 가면서 "오늘 버티기 좋았어!" 하고 엄지를 들더구나. 적이 왜 칭찬을 하느냐!'},{m:'shy',p:'cheeks',t:'…기분이 좋아서 더 화가 나느니라.'}]},
 {k:'star6',on:g=>g.best>=6,s:[{m:'regal',p:'regal',t:'별 여섯 개짜리 용사들이라. 처음 왔을 때는 별 하나에도 망토에 숨었는데 말이다.'},{m:'smile',p:'clasp',t:'가끔은 네가 없던 때의 성이 기억나지 않느니라. 아주 가끔.'}]}];
G.Lines={L,EVENTS,ruleText,j,n,nn,ZONE,SP,act,acted,pct,nightName};
})(typeof globalThis!=='undefined'?globalThis:self);
