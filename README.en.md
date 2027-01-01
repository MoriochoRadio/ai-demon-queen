<img src="docs/readme/banner_en.jpg" width="100%" alt="ai-demon-queen — Raise a Demon Queen, she learns why she lost. Solo personal project, Dec 2026, a web game built with an AI coding tool (Claude). Wins from 30 to 75 – 83% (after 4 nights of practice, 3 seeds); grows as taught (4 ways of raising, 4 fighting styles); no server (learning runs in the browser)">

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-neural_network_from_scratch-F7DF1E?logo=javascript&logoColor=black) ![three.js](https://img.shields.io/badge/three.js-r160-000000?logo=threedotjs&logoColor=white) ![PPO](https://img.shields.io/badge/reinforcement_learning-PPO-6A4C93) ![Node.js](https://img.shields.io/badge/Node.js-tests_and_measuring-339933?logo=nodedotjs&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222222?logo=github&logoColor=white)

**Try it → [moriochoradio.github.io/ai-demon-queen](https://moriochoradio.github.io/ai-demon-queen/)**

[한국어](README.md) | **English**

</div>

> [!IMPORTANT]
> A solo personal project made with an AI coding tool (Claude). What I did and what AI did are listed [below](#work-split-with-ai). Demon Queen Geumeum's lines are prewritten; what she learns is how to fight. The game itself is in Korean.

## At a glance

<table>
<tr><th width="130" align="left">Intent</th><td>Let people teach and watch a beginner demon queen who keeps losing find out why she lost and fight differently the next night</td></tr>
<tr><th align="left">Period · Team</th><td>Dec 30 – 31, 2026 · solo (18 commits before this cleanup)</td></tr>
<tr><th align="left">Stack</th><td>JavaScript (neural network and reinforcement learning written without libraries) · three.js r160 · Web Worker · GitHub Pages. No server and no outside AI service</td></tr>
<tr><th align="left">My role</th><td><b>Set the topic and picked from the candidates AI proposed, picked the demon queen's look out of three drafts, created the public repository and deployed to GitHub Pages</b></td></tr>
<tr><th align="left">Key results</th><td>Starting blank, Geumeum's win rate against the same heroes goes <b>from 30 – 31% to 75 – 83%</b> after four nights of practice (960 battles; 3 seeds, 150 battles each)<br>Raised in one way only, four ways of raising split into <b>four different ways of fighting</b> (simulated players, 14 nights each, 3 seeds)<br><b>14 rule tests and the worker test</b>, which need no install, pass (run on 2026-12-31)</td></tr>
</table>

<p align="center">
<a href="#1-why-i-built-it">Why I built it</a> ·
<a href="#2-what-it-does">What it does</a> ·
<a href="#3-how-i-built-it">How I built it</a> ·
<a href="#4-results-and-limits">Results and limits</a> ·
<a href="#5-review">Review</a> ·
<a href="#code-and-running-it">Code and running it</a>
</p>

## 1. Why I built it

In most raising games the hero's numbers grow but the way of fighting stays the same. Here the demon queen finds the moment things fell apart in the record of a lost night, fights it again doing something different, and uses only what worked on the next night.

| Problem | Today | This project |
|---|---|---|
| **Only&nbsp;numbers&nbsp;grow** | A higher level is stronger but behaves the same | The neural network refights 240 battles in its dreams and changes how it chooses orders |
| **Defeat&nbsp;without&nbsp;a&nbsp;reason** | You only see that you lost | The moment it fell apart is found in the real record, and "what if I had done this" is fought again on screen |
| **Fixed&nbsp;personality** | A way of fighting is written down for each personality | Personality only changes what she likes; how to win is found through practice |

## 2. What it does

By day you teach one of charge, hold, trickery, care or magic, and befriend a monster. At night Geumeum defends the crown with four monsters and spells while you watch; a night lasts 32 seconds on average. When she loses she looks for the reason, and what you say to her changes her personality and trust. Holding off heroes of ten stars brings the final story.

<img src="docs/readme/screens_en.jpg" width="100%" alt="Four game screens (the UI is in Korean). 1 Title screen: a castle floating under the moon and Demon Queen Geumeum in a white uniform, with buttons to continue or start over. 2 Night: monsters and heroes fighting in a castle with three corridors. 3 Demon Queen Geumeum laughing in the throne room. 4 Six monsters and six heroes standing in two rows">

<p align="center"><sub>1 is the deployed page, captured on 2026-12-31 in a browser that cannot run 3D, so a pre-drawn picture is shown. 2 – 4 are scenes framed and shot with the game's own drawing code.</sub></p>

| User | What they can do |
|---|---|
| **Someone teaching** | Choose the day's lesson and give one hint before night falls. If you are not close yet, she may not listen |
| **Someone watching** | Watch the night battle, and after a loss see the moment it fell apart and the version done differently |
| **Someone talking to her** | After a loss, choose to comfort, scold, review together or cheer on. Number keys (1 – 9), space and enter also work |
| **Someone patting her** | Pat her head or poke her cheek and the reaction depends on trust. It changes neither trust nor battles |
| **Someone who wants to get closer** | On the title screen or by day, **곁에 있기** (Stay close) lets you hold eye contact, high-five and play rock-paper-scissors with Geumeum, give gifts and pick outfits. Names and lines change as you grow closer; trust and battles do not |

## 3. How I built it

There is one set of battle rules, and the night on screen, the dream practice and the measurements all use the same code. One brain is about 3,000 numbers, and heavy work runs in the background (Web Worker). The learning method is PPO (reinforcement learning that slightly raises the probability of orders that went well).

```mermaid
flowchart LR
    R[Topic set · idea and design picked<br/>raising a beginner demon queen] --> A[Blank brain<br/>about 3,000 numbers]
    A --> B[Day<br/>lesson · friends · hint]
    B --> C[Night<br/>four monsters vs four heroes]
    C --> D[Find why she lost<br/>refight from where it fell apart]
    D --> E[Tactics notebook<br/>only what worked]
    C --> F[Dream practice, 240 battles<br/>PPO]
    E --> B
    F --> B
    C --> P[Deploy<br/>GitHub Pages]
    classDef mine fill:#FFFFFF,stroke:#C8322B,stroke-width:3px,color:#C8322B
    classDef plain fill:#FFFFFF,stroke:#9AA0A8,stroke-width:1px,color:#2B3038
    class R,P mine
    class A,B,C,D,E,F plain
```

<p align="center"><sub>Thick red border = steps I decided · gray = parts made with the AI coding tool (Claude)</sub></p>

**Some help is built in.** Small scores are attached to hitting in the front yard or before the throne, catching heroes at the back, and getting hurt less, and these scores are what personality changes. Orders are large units such as "to the middle corridor", and pathfinding and hitting follow fixed rules. The heroes start from a pre-trained medium skill, and when Geumeum keeps losing, the heroes in her dreams get a little weaker. All of it is in the [measurement notes](docs/results.md#도와준-것) (in Korean).

### Work split with AI

| | Work |
|---|---|
| **AI&nbsp;coding&nbsp;tool** | Proposing game ideas, designing the rules, code, training and measuring, character drafts and 3D art, dialogue, tests, the docs and this README cleanup |
| **Me** | Set the topic and picked from the candidates. Rejected the first hair and outfit and picked one of three drafts (half-up hair, white uniform). Created the public repository and turned on GitHub Pages to deploy it |

<table>
<tr><th width="90" align="left">Situation</th><td>In four runs of thirty nights each, a Geumeum taught only trickery fell apart from the twelfth night and <b>lost nineteen nights in a row</b>. Practicing only against heroes that were too strong, she never won a battle and had nothing to learn from.</td></tr>
<tr><th align="left">Action</th><td>The strength of the heroes in her dreams was matched to her skill, and heroes who had won by a lot skip practice that day (commits <code>93fedf8</code>, <code>eb677d9</code>).</td></tr>
<tr><th align="left">Result</th><td>In twenty-four new runs of thirty nights, she won <b>49%</b> of nights on average (40 – 57%), and the longest losing streak was <b>six nights</b>. Two runs ended during a six-night streak, so what came after was not seen.</td></tr>
</table>

## 4. Results and limits

| Item | Result |
|---|---|
| Learning&nbsp;speed | Win rate after four nights of practice from blank: seed 1 **30 → 75%** · seed 2 **31 → 76%** · seed 3 **31 → 83%** (always the same four heroes, 150 battles each; the rule tests gave the same values again on 2026-12-31) |
| Grows&nbsp;as&nbsp;raised | Most frequent order over the last seven nights: charge **front yard 94%** · hold **before the throne 72%** · care **corridors 68%** · trickery **chasing heroes 64%** (14 nights each, 3 seeds) |
| Tactics&nbsp;notebook | 48 tactics from 80 lost nights. Refighting from just before it fell apart: **34 → 50%**; from the start against the same heroes: 33 → 38%. Overall skill comes from dream practice |
| Heroes&nbsp;learn&nbsp;too | If Geumeum rests while the heroes practice eight nights, her win rate drops from 56% to 35%; after four nights of practice by her alone it is 59% (mean of 4 seeds) |
| Automated&nbsp;tests | **14 tests of rules and learning pass**, and so does the test that background work matches the night on screen, the expression and gesture tests, the **9 tests** of the closeness panel's counting and lines, the **6 tests** of the hand shapes and wrists, and the test that plays two nights on the page (Node 24, 2027-01-01). The test that photographs the 3D screen needs an install and was not run this time |

> [!WARNING]
> **Limits** — Every raising measurement used simulated players that choose in a fixed way, not people. In about half of the lost nights no working tactic is found, and she says so. Heroes are a little stronger on the first night, and it was lost 13 times out of 15. The browser used for this cleanup cannot run 3D, so how smoothly it moves was not seen, and sound and real phones were not checked either.

## 5. Review

Things that were tried and dropped are in the record too. Dreaming the lost scene over and over worked about the same as fighting fresh battles, and writing a discovered order straight into the brain shook other decisions and made her lose more. That is why tactics are kept in a notebook outside the brain.

**If I did it again**, I would continue the two runs that ended in a six-night losing streak past thirty nights, to see whether she gets out of it on her own.

## Code and running it

| Location | Contents |
|---|---|
| [`src/battle.js`](src/battle.js) | Rules of one night's battle, used by the screen, practice and measurements alike |
| [`src/mind.js`](src/mind.js) · [`src/nights.js`](src/nights.js) | Neural network and reinforcement learning · finding why she lost, tactics notebook, dream practice |
| [`kit/`](kit) · [`src/castle.js`](src/castle.js) | Code that draws and moves Geumeum · the castle |
| [`tools/`](tools) | Measuring, training the heroes, taking pictures |

```bash
git clone https://github.com/MoriochoRadio/ai-demon-queen.git
cd ai-demon-queen
start index.html                       # Windows. Use open on macOS, xdg-open on Linux
node tests/rules.test.cjs              # 14 tests of rules and learning, nothing to install
node tests/worker.test.cjs             # background work, nothing to install
node --test tests/bond.test.cjs        # 9 tests of the closeness panel, nothing to install
node --test tests/hands.test.cjs       # 6 tests of the hands, nothing to install
```

A browser is all it takes to play; there is nothing to install, no login and no key. Progress stays only in the player's browser. For the tests that open the page, see the [development guide](docs/development.md) (in Korean).

## More

| Document | Contents |
|---|---|
| [Measurement&nbsp;notes](docs/results.md) | Every table and how it was measured, whether cheap tricks work, what was dropped, what help was given (in Korean) |
| [Development&nbsp;guide](docs/development.md) | File by file, tests, measuring again, retraining the heroes (in Korean) |
| [Full&nbsp;project&nbsp;notes](docs/프로젝트_기록.md) | The entire previous README (how a day goes, table by way of raising; in Korean) |

<sub>External material: three.js (MIT) · VRoid sample model HairSample_Female (CC0) · fonts Hahmlet and Gowun Dodum (OFL 1.1) · all characters are adults · code [MIT License](LICENSE) · third-party items [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)</sub>
