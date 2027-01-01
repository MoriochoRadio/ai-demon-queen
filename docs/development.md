# 개발 안내

빌드 과정이 없습니다. 파일을 그대로 올리면 됩니다. 직접 열어 보려면 저장소 폴더에서 `python3 -m http.server`를 켜고 브라우저로 접속하세요. 파일을 두 번 눌러 열어도 돌아가지만, 그때는 계산을 따로 돌리는 일꾼(Web Worker)을 못 써서 조금 끊깁니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `src/battle.js` | 하룻밤 전투의 규칙. 화면, 연습, 측정이 모두 이 파일 하나를 씁니다 |
| `src/mind.js` | 신경망, 점수표, 강화학습(PPO)과 Adam. 라이브러리 없이 직접 구현 |
| `src/nights.js` | 용사 파티, 귀띔, 실제 밤의 기록, 왜 졌는지 찾기, 전술 수첩, 꿈 연습, 용사들의 연습 |
| `src/raise.js` | 수업, 친구, 칭찬과 꾸중이 성격과 믿음을 얼마나 바꾸나 |
| `src/brain.js`, `src/worker.js` | 무거운 계산을 화면과 따로 돌리기 |
| `src/lines.js`, `src/chat.js` | 그믐의 말. 문장은 미리 쓴 것, 빈칸은 실제 기록 |
| `src/castle.js`, `src/creatures.js`, `src/show.js` | 성, 몬스터와 용사, 카메라와 효과(three.js) |
| `src/flat.js` | 3D를 못 쓰는 기기를 위한 평면 화면. 주소 뒤에 `?flat`을 붙이면 볼 수 있습니다 |
| `src/bond.js`, `bond.css` | 곁에 있기: 친밀도, 선물, 옷장, 눈 맞추기와 가위바위보. 믿음과 전투와는 따로 저장합니다. 세 게임이 같은 파일을 씁니다. 대사는 `src/bond-lines.js` |
| `src/charm.js` | 말에 붙는 몸짓, 쓰다듬기와 볼 누르기, 기다릴 때의 버릇. 믿음과 전투는 읽기만 합니다 |
| `src/main.js` | 하루의 흐름과 화면 |
| `kit/` | 그믐을 그리고 움직이는 코드. `kit/geumeum.js`가 머리와 옷, `kit/moe.js`가 표정과 몸짓 모음, `kit/hands.js`가 손 모양과 손목, `kit/closet.js`가 장신구입니다 |
| `data/` | 용사들의 첫 솜씨. 그믐의 두뇌는 백지에서 시작하므로 여기 없습니다 |

전투는 씨앗이 같으면 똑같이 흘러갑니다. 그래서 화면이 밤을 보여 주는 동안 뒤에서 같은 밤을 먼저 치러 보고, 진 이유를 미리 찾아 둡니다.

## 시험

```
npm i --no-save jsdom
node tests/rules.test.cjs      # 규칙과 배움, 말 14가지, 약 20초
node tests/worker.test.cjs     # 뒤에서 도는 계산이 화면의 밤과 같은지
node --test tests/bond.test.cjs  # 곁에 있기의 셈과 대사
node --test tests/hands.test.cjs # 손 모양과 손목
node tests/charm.test.cjs      # 표정과 몸짓 이름, 손길이 믿음을 안 건드리는지(three.js는 저장소 것)
node tests/page.test.cjs 2     # 페이지를 통째로 열어 두 밤을 눌러 가며 넘겨 보기
```

3D 화면까지 보려면 `npm i --no-save gl @napi-rs/canvas` 뒤에 `xvfb-run -a node tests/page3d.cjs out/shots 1`을 돌리면 장면마다 사진이 남습니다.

## 측정

```
node tools/campaign.cjs data brave 1 10    # 흉내 낸 플레이어가 열 밤 키우기 (brave careful cunning kind random lazy mean)
node tools/measure.cjs adapt 1             # 용사만, 마왕만 연습시켜 보기
node tools/measure.cjs fixed 1             # 늘 같은 자리만 지키는 꼼수
node tools/measure.cjs scene 1             # 진 장면을 다시 겪는 연습의 효과
node tools/measure.cjs tactic 1            # 전술 수첩의 효과
node tools/measure.cjs next 1              # 적은 전술이 다음 밤에 쓰이나
```

## 두뇌를 다시 훈련하기

`node tools/train.cjs out/new 600 seed=1` 은 마왕과 용사를 서로 싸우게 하며 600초 훈련합니다. 지금 들어 있는 것은 씨앗 3으로 훈련하다가 중간쯤(14번째 묶음)에서 떼어 낸 용사들입니다. 마왕 쪽은 쓰지 않습니다.

## 글꼴

게임에서 쓰는 글자만 담았습니다. 문장을 고쳤으면 `tools/fonts.sh`로 다시 만들어야 빠진 글자가 생기지 않습니다.
