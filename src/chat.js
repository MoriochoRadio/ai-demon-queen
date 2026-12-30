// 그믐의 말 더하기. 오래 키워도 같은 말이 자꾸 나오지 않게 합니다.
// CHAT은 아침 잡담. 어젯밤 기록에 정말 그런 일이 있을 때만 후보가 되고, 이름과 숫자는 모두 그 기록에서 옵니다.
(function(G){'use strict';
const X=G.Lines,L=X.L,j=X.j,n=X.n,nn=X.nn,Z=X.ZONE,pct=X.pct;
const m=(m,p,t,a)=>a?{m,p,t,a}:{m,p,t};
const add=(o,k,...v)=>{o[k]=(Array.isArray(o[k])?o[k]:[o[k]]).concat(v);};
add(L,'dayWin',m('smug','hips','어젯밤 이야기를 부하들에게 네 번 해 줬느니라. 다섯 번째에는 다들 자는 척하더구나.'),m('laugh','clasp','아침 햇살이 짐을 축하하는구나. …커튼을 안 친 것뿐이라고? 분위기를 모르는구나.'),m('dere','behind','늦었구나. 자랑할 것이 있어서 기다렸… 지나가던 길이었느니라.'),m('proud','regal','왕관이 조금 무거워진 것 같으니라. 이긴 만큼 무거워지는 모양이지.'));
add(L,'dayLose',m('pout','crossed','아침밥은 됐다. …무슨 맛 잼이냐? 그럼 조금만 먹겠느니라.'),m('ponder','think','거울 앞에서 이기는 표정을 연습했느니라. 표정은 완벽하다. 이제 이기기만 하면 된다.'),m('sad','hem','왕관 자리가 비어 있으니 허전하구나. 오늘 해가 지면 다시 온다더라만.'),m('focus','fists','눈이 부은 게 아니니라. 원래 이렇게 생겼느니라! 어서 수업이나 하자!'));
add(L,'askLesson',m('smug','hips','어제 배운 건 다 외웠느니라. 확인해 봐도 좋다. …하나만 골라서.'),m('focus','clasp','붓도 갈아 두고 먹도 갈아 두었느니라. 짐은 준비가 철저한 학생, 아니 마왕이니라.'),m('tsun','crossed','왜 이제 오느냐. 의자를 두 번이나 고쳐 놓았는데.'),m('curious','think','오늘은 좀 어려운 걸로 해도 되느니라. 아주 어려운 건 말고.'));
add(L.learn,'charge',m('fume','fists','더 크게? 이보다 더 크게 외치라고? 돌겨어억! …콜록.'),m('triumph','command','앞으로! 앞으로! …성벽이다! 멈춰라! 멈춰!'),m('focus','fists','먼저 달려가면 용사들 눈이 동그래지더구나. 그거 하나는 마음에 드느니라.'));
add(L.learn,'hold',m('regal','clasp','백까지 세는 동안 한 발도 안 움직였느니라. 코가 간지러운 것도 참았다!'),m('ponder','think','기다리는 것도 싸움이라… 짐은 차가 식는 것도 잘 못 기다린다만, 해 보마.'),m('proud','crossed','좋다. 왕좌 앞에 서면 짐이 제일 크게 보이지 않느냐? 거기서 막겠느니라.'));
add(L.learn,'trick',m('smug','think','왼쪽을 보면서 오른쪽을 친다. …방금 짐이 어느 쪽을 봤는지 맞혀 보거라.'),m('laugh','ohoho','함정은 그렇게 파는 것이로구나! 연습 삼아 네 의자 밑에도 하나 파 두었느니라. 농담이다. 아마도.'),m('focus','think','가장 무서운 녀석 말고, 가장 약한 녀석. 마왕다운 생각이라 마음에 드느니라.'));
add(L.learn,'care',m('dere','clasp','아픈 데는 없냐고 하나씩 물었더니 다들 어리둥절해하더구나. 앞으로 매일 물어야겠느니라.'),m('shy','cheeks','먼저 물러나게 해도 겁쟁이가 아니라고, 그렇게 말해 주면 되는 것이지? …연습해 보마.'),m('smile','clasp','약초 이름을 여섯 개 외웠느니라. 그중 하나는 상추였다만.'));
add(L.learn,'spell',m('triumph','command','별똥별이 짐이 가리킨 곳에 떨어졌다! …거의 그쯤에! 양탄자는 새로 깔면 된다!'),m('focus','command','손끝을 이렇게, 숨은 이렇게. 어제보다 그림자가 말을 빨리 듣는구나.'),m('shock','startle','방금 건 재채기였느니라! 주문이 아니었느니라! 불은 껐느니라!'));
add(L,'askFriend',m('curious','think','누가 제일 심심해 보이더냐? 짐 빼고.'),m('proud','hips','간식을 넉넉히 챙겼느니라. 자, 누구에게 가 볼 테냐.'),m('smile','clasp','다들 너를 기다리는 눈치더구나. 한 명만 고르기 어렵겠느니라.'));
add(L.friend,0,m('proud','hips','뭉치에게 업어 달라고 했더니 정말 업어 줬느니라. 높더구나! …내려올 때는 말하지 말거라.'),m('laugh','clasp','뭉치가 문을 통과하려고 배를 집어넣더구나. 돌인데 들어가더라.'));
add(L.friend,1,m('shock','startle','달그락아, 머리를 그렇게 건네주면 짐이 놀라지 않느냐! …잘 닦아서 돌려주마.'),m('smile','clasp','달그락이 갈비뼈로 실로폰을 쳤느니라. 의외로 화음이 맞는다.'));
add(L.friend,2,m('dere','behind','깜빡이가 짐의 뿔에 매달려 잠들었느니라. 고개를 못 숙이겠구나. 조용히 하거라.'),m('laugh','hips','깜빡이와 숨바꼭질을 했다. 천장에 있는 걸 어떻게 찾으란 말이냐!'));
add(L.friend,3,m('shock','cheeks','말랑이 속에 숟가락이 세 개 들어 있더구나. 어쩐지 아침에 모자라더라.'),m('laugh','clasp','말랑아, 의자가 되어 주겠다고? …오오. 왕좌보다 낫구나. 비밀이니라.'));
add(L.friend,4,m('curious','think','호롱이에게 무서운 이야기를 해 줬더니 자기가 먼저 숨더구나. 유령불이면서.'),m('smile','clasp','호롱이가 고구마를 구워 줬느니라. 딱 알맞게. 이것이 진짜 마법이지.'));
add(L.friend,5,m('dere','clasp','포근이가 짐의 이마에 손을 얹더구나. 열이 있는 게 아니라… 그냥 그러고 싶었던 모양이니라.'),m('laugh','hips','포근이 갓을 톡 두드리면 북소리가 나느니라. 해 보거라. 두 번까지는 괜찮다더구나.'));
const guest0=L.guest,GU=[guest0,k=>m('regal','command',`${j(n(k),'이')} 오늘 밤 함께 선다! 자리는 짐이 정하느니라.`),k=>m('smile','clasp',`${j(n(k),'이')} 벌써 문 앞에 서 있더구나. 오늘 밤은 저 녀석 차례이니라.`)];let gu=0;L.guest=k=>GU[gu++%GU.length](k);
add(L,'askHint',m('ponder','think','오늘 저 녀석들, 걸음걸이가 다르구나. 뭔가 연습하고 온 모양이다. 네 생각은 어떠냐?'),m('smug','hips','모닥불을 피우는구나. 남의 앞뜰에서. …뭐라고 할 말 있으면 지금이니라.'),m('focus','fists','손이 떨리는 건 추워서이니라. 자, 한마디 하거라. 길게는 말고.'));
add(L,'obey',m('focus','fists','그 말, 기억해 두마. 급할 때 떠올리겠느니라.'),m('smile','clasp','네가 그렇게 말하니 정말 그럴 것 같구나. 가 보자.'),m('tsun','hips','그 정도는 짐도 알고 있었… 아니, 몰랐다. 고맙느니라. 이제 됐느냐!'));
add(L,'refuse',m('pout','crossed','오늘은 짐의 감이 다르게 말하고 있느니라. 감도 전술이다!'),m('ponder','think','음… 생각해 보마. 생각해 봤다. 안 하겠느니라.'));
add(L,'freeHint',m('regal','command','좋다. 오늘 밤의 이야기는 짐이 쓰겠느니라. 너는 끝까지 읽기만 하거라.'),m('focus','fists','아무 말도 안 하는구나. …그 눈빛이면 됐느니라.'));
const b=L.b;add(b,'start','오늘은 다르니라! 지켜보거라!','문은 열어 뒀다. 들어올 수 있으면 와 봐라!','왕관 뒤에는 짐이 있느니라!');add(b,'hand','발목을 잡아라!','그림자는 짐의 편이니라!');add(b,'star','머리 위가 허전하지 않느냐!','별 하나 받아라!');add(b,'veil','짐이 감싸마!','버텨라, 거의 다 왔다!');add(b,'call','무리하지 말고 돌아와라!','짐 곁으로!');
add(b,'koH','조심해서 돌아가거라!','혹에는 찬 수건이다!','하나 줄었느니라!');add(b,'koM','{b}, 쉬고 있거라!','{b} 몫까지 싸운다!');add(b,'grab','누, 누가 손대라고 했느냐!','누가 좀 막아라!');add(b,'light','누가 불을 켰느냐! 다들 눈을 가늘게 뜨거라!');add(b,'slam','쿵! 좋은 소리이니라!','뭉치야, 한 번 더!');add(b,'crumble','달그락아, 천천히 맞춰라!','뼈 하나 두고 가지 마라!');add(b,'learned','수첩에 적은 그대로다!','이 장면, 꿈에서 봤느니라!');add(b,'dawn','하늘이 밝아진다! 버텨라!','곧 아침이니라! 한 걸음도 내주지 마라!');add(b,'last','마지막 한 녀석이다!','끝까지 방심하지 마라!');
add(L,'win',m('triumph','cheer','막았다! 정말 막았느니라! 방금 거 다시… 아니, 다시 하자는 말은 아니다!','cheer'),m('smug','ohoho','용사들 얼굴 봤느냐? 억울한데 재미있었다는 얼굴이었느니라!'),m('proud','hips','왕관에 손자국 하나 없느니라. 짐이 방금 확인했다. 두 번.'),m('laugh','clasp','휴우… 아니, 한숨이 아니라 승리의 숨이니라!'));
add(L,'winDignified',m('regal','clasp','용사들이 문을 닫고 갔구나. 예의 바른 밤이었느니라.'),m('smile','regal','조용해졌구나. 이기고 난 뒤의 이 고요함이 짐은 제일 좋으니라.'));
const hid=(mm,t)=>({m:mm,p:'tuckin',h:1,t});
add(L,'lose',hid('teary','지금 망토 안은 만석이니라. 나중에 오거라. …가지는 말고.'),hid('tearup','왕관은 잠깐 빌려준 것이니라. 해가 지면 돌아온다. 그런 규칙이니라…'),hid('pout','셋 셀 때까지 나가마. 하나. 둘. …둘 반.'),hid('teary','부하들은 다 괜찮으냐? 짐은 괜찮다. 짐은… 조금 있다가 괜찮아지겠느니라.'));
add(L,'loseDignified',m('sad','regal','진 것은 진 것이니라. 문은 닫고, 차는 끓이고, 다시 생각하자꾸나.'),m('ponder','think','저 녀석들이 더 잘했다. 인정하마. …그러니 짐도 더 잘해지면 되는 것이지.'));
add(L.after,'comfort',m('dere','cheeks','…따뜻한 말이로구나. 망토보다 조금 더. 아주 조금.','shy'),m('teary','clasp','훌쩍. …방금 그건 콧물이 아니라 마왕의 기운이니라.'),m('smile','clasp','응. …아니, 음! 이제 됐느니라. 다시 볼 수 있다. 어디서 무너졌는지.'));
add(L.after,'scold',m('pout','hem','맞는 말이라 더 할 말이 없구나. …그래도 조금만 작게 말해 다오.','scold'),m('focus','fists','알았다. 알았느니라! 그 자리만 백 번 하겠느니라! …쉰 번!'),m('tearup','hem','변명은 안 하마. 대신 내일은 칭찬할 준비나 하거라.'));
add(L.after,'review',m('curious','think','잠깐, 되감아 보거라. 저기서 짐이 왼쪽을 봤으면… 오호라.','nod'),m('focus','think','적어 두자. 붓, 붓이 어디 있느냐. 잊어버리기 전에!'),m('ponder','think','보기 싫은 장면일수록 자세히 봐야 한다고 했지. …봤느니라. 끝까지.'));
add(L.after,'push',m('triumph','fists','그렇지! 밤은 또 온다! 짐이 먼저 지칠 것 같으냐!','cheer'),m('laugh','hips','하하! 그래, 웃으니 좀 낫구나. 자, 꿈속에서 한판 더 하고 오마!'),m('bark','command','용사들아, 듣고 있느냐! 내일은 문을 더 세게 닫아 줄 것이니라!'));
add(L.after,'praise',m('shy','behind','칭찬은… 하루에 세 번까지만 받겠느니라. 지금 건 첫 번째로 치마.','shy'),m('proud','hips','당연하지! …당연한데 왜 자꾸 입꼬리가 올라가느냐.'),m('laugh','cheeks','한 번 더. 방금 그 대목, 천천히 한 번 더 말해 보거라.'));
add(L.after,'thank',m('dere','clasp','얘들아, 오늘 밤은 간식을 하나씩 더 주마. 두 개는 안 된다. …두 개다.','bow'),m('regal','regal','모두의 이름을 한 번씩 불러 줬느니라. 이긴 밤에는 그렇게 하기로 했다.'),m('smile','clasp','고맙다는 말, 해 보니 어렵지 않구나. 귀가 조금 뜨거울 뿐이니라.'));
add(L.after,'careful',m('ponder','think','이긴 날에 빈틈을 찾는다라. 얄밉지만 옳은 말이니라.'),m('focus','regal','왕좌 옆이 비었던 건 짐도 봤느니라. 다음엔 거기부터 채우마.'),m('tsun','crossed','잔소리는 짧게 하거라. …무슨 말인지는 다 알아들었으니.'));
add(L.after,'plot',m('smug','think','귀를 가까이. …후후, 그걸 용사들한테 써먹자고? 나쁜 녀석이로구나. 좋다!'),m('laugh','ohoho','이긴 날 밤에 다음 장난을 짜는 것, 이것이 마왕의 즐거움이니라!'),m('focus','think','그 수라면 뒷줄 녀석들이 깜짝 놀라겠구나. 벌써 내일 밤이 기다려지느니라.'));
add(L,'vow',m('proud','hips','같은 자리에 같은 녀석이 오면, 이번엔 짐이 먼저 웃어 주겠느니라.'),m('focus','fists','한 줄 늘었느니라. 진 밤 하나에 한 줄. 이만하면 남는 장사이지.'));
add(L,'noVow',m('focus','clasp','없는 걸 있다고 하지는 않겠느니라. 오늘은 그냥 저 녀석들이 셌다.'),m('tsun','crossed','붓만 들었다 놨다 했구나. 괜찮다. 빈 줄도 언젠가 채워지는 법이니라.'));
const g0=L.grew,GR={up:[m('proud','fists','몸이 기억하더구나. 꿈에서 넘어진 자리에서는 이제 안 넘어지느니라.'),m('smile','clasp','어제의 짐이 봤으면 부러워했을 것이니라. 아주 조금.'),m('smug','hips','점이 위로 올라갔느냐? 어디 보자. 올라갔구나! 짐이 올린 것이니라!')],flat:[m('ponder','think','제자리로구나. 계단에도 평평한 데가 있지 않느냐. 지금이 거기이니라.'),m('tsun','crossed','숫자가 안 움직인다고 짐을 그렇게 보지 말거라. 내일 움직이마.')]};
let gi=0;L.grew=(a,c)=>{const o=g0(a,c);gi++;if(gi%3===1||c-a>.25)return o;if(c-a>.06)return GR.up[gi%3];return c>=.8?o:GR.flat[gi%2];};
L.askWin=[m('dere','behind','…그래서? 짐에게 할 말이 있지 않느냐?'),m('proud','hips','자, 이제 네 차례이니라. 무슨 말을 해 줄 테냐?'),m('curious','think','어땠느냐? 솔직하게 말해도 좋으니라. 좋은 쪽으로 솔직하게.'),m('shy','cheeks','그렇게 보고만 있지 말고, 뭐라고 말을 하거라.')];
L.askLose=[m('teary','hem','…뭐라고 할 테냐. 어서 말하거라.'),m('pout','crossed','할 말이 있으면 하거라. 짐은 준비가 됐느니라. …거의.'),m('sad','clasp','네가 보기에는 어땠느냐? 짐은, 조금 아쉬웠느니라.'),m('ponder','think','다 봤느니라. 이제 네 이야기를 듣고 싶구나.')];
// 이긴 밤의 으뜸. k 몬스터, d 준 피해, lost 쓰러진 수
const TOP=[(k,d)=>`오늘의 으뜸은 ${j(n(k),'이라')}. 혼자서 ${d}만큼이나 때렸더구나.`,(k,d)=>`${j(n(k),'을')} 칭찬해 줘야겠느니라. 오늘 밤 ${d}만큼 때린 건 저 녀석이니라.`,(k,d)=>`누가 제일 잘했는지 세어 봤느니라. ${nn(n(k))}, ${d}! 상으로 간식 하나.`,(k,d)=>`${j(n(k),'이')} 저렇게 셌더냐? 때린 것을 모두 더하니 ${d}이더구나.`],LO=[l=>` 다만 ${['','하나가','둘이','셋이','넷이'][l]} 침대로 실려 갔느니라.`,l=>` 쓰러진 녀석은 ${['','하나','둘','셋','넷'][l]}. 이따가 이불을 덮어 줘야겠구나.`],NO=[' 게다가 아무도 쓰러지지 않았느니라!',' 다친 녀석도 없으니 더 좋구나.'];let ti=0;
L.top=(k,d,l)=>{ti++;return m('proud','hips',TOP[ti%4](k,d)+(l?LO[ti%2](l):NO[ti%2]));};
// 아침 잡담. on이 참일 때만 후보
const last=g=>g.log[g.log.length-1]||{},u=(g,i)=>(last(g).use||[])[i]||0;
const CHAT=[
 {on:g=>last(g).why&&last(g).why.who>5,t:g=>{const w=last(g).why;return m('pout','crossed',`어젯밤 ${n(w.who)} 말이다. ${Z[w.w]}에서 그 신난 얼굴, 보았느냐? 다음에는 짐이 저 얼굴을 할 것이니라.`);}},
 {on:g=>last(g).why&&last(g).why.ko>=0,t:g=>{const w=last(g).why;return m('dere','clasp',`${j(n(w.ko),'이')} 벌써 일어났더구나. ${Z[w.w]}에서 그렇게 쓰러졌으면서 짐을 보고 먼저 웃더라. …짐이 더 속상했느니라.`);}},
 {on:g=>last(g).after-last(g).before>.18,t:g=>m('proud','hips',`꿈에서 같은 녀석들과 또 싸웠느니라. 100번이면 ${pct(last(g).before)}번 이기던 것이 ${pct(last(g).after)}번이더구나. 세는 것도 일이니라.`)},
 {on:g=>last(g).win&&last(g).t>=58,t:g=>m('laugh','clasp',`해 뜰 때까지 ${Math.round(last(g).t)}초나 버텼느니라. 다리가 후들거리는 건… 추워서이니라.`)},
 {on:g=>last(g).win&&last(g).t<20,t:g=>m('smug','ohoho',`찻물이 끓기도 전에 끝났느니라. ${Math.round(last(g).t)}초였지. 차는 미지근하게 마셨다.`)},
 {on:g=>u(g,0)>.6,t:()=>m('pout','hips','앞뜰 잔디가 다 벗겨졌느니라. 매일 거기서 싸우니 그렇지. 잔디 심는 마왕이 어디 있느냐. …여기 있느니라.')},
 {on:g=>u(g,1)>.55,t:()=>m('ponder','think','복도 벽에 어깨 자국이 줄줄이 났더구나. 길목을 지키는 건 좋다만, 벽도 짐의 것이니라.')},
 {on:g=>u(g,2)>.55,t:()=>m('proud','regal','왕좌 앞 양탄자가 반질반질해졌느니라. 모두 거기만 지키니 말이다. …든든하긴 하더구나.')},
 {on:g=>u(g,3)>.5,t:()=>m('smug','think','요즘은 다들 용사 꽁무니만 쫓아다니는구나. 누가 그렇게 가르쳤는지 짐은 아느니라. 너다.')},
 {on:g=>last(g).win&&g.star>=4,t:g=>m('ponder','think',`오늘 오는 녀석들은 별이 ${g.star}개라더구나. 별은 하늘에만 있으면 되는 것을.`)},
 {on:g=>!last(g).win&&g.star<last(g).star,t:()=>m('tsun','crossed','오늘은 조금 덜 센 용사들이 온다더구나. 봐주는 거냐? …고맙다고는 안 할 것이니라.')},
 {on:g=>last(g).rule,t:g=>m('focus','clasp',`수첩을 베개 밑에 넣고 잤더니 꿈에서도 보이더구나. ${X.ruleText(last(g).rule)}. …외웠느니라, 외웠어.`)},
 {on:g=>g.spell>=3,t:()=>m('laugh','command','그림자가 요즘은 부르기도 전에 일어나 앉아 있더구나. 연습이 지나쳤나 보다.')},
 {on:g=>Math.max(...g.bond)>=2,t:g=>m('pout','crossed',`${j(n(g.bond.indexOf(Math.max(...g.bond))),'이')} 네 신발 위에서 자고 있었느니라. 짐 신발에는 한 번도 안 그랬는데.`)},
 {on:g=>g.night>=10&&g.night%5===0,t:g=>m('smile','clasp',`벌써 ${g.night}번째 밤이 오는구나. 처음에는 하룻밤도 길더니.`)}];
const used=new Map();let tick=0;
// 최근에 하지 않은 말부터 고름
function pick(a){if(!Array.isArray(a))return a;const s=a.map((x,i)=>({x,k:used.get(x)||0,r:Math.random()})).sort((p,q)=>p.k-q.k||p.r-q.r),c=s.slice(0,Math.max(1,Math.ceil(a.length/2))),z=c[(Math.random()*c.length)|0].x;used.set(z,++tick);return z;}
function chat(g){const c=CHAT.filter(x=>{try{return x.on(g);}catch(e){return false;}});if(!c.length||Math.random()<.3)return null;const z=pick(c);return z.t(g);}
Object.assign(X,{CHAT,chat,pick});
})(typeof globalThis!=='undefined'?globalThis:self);
