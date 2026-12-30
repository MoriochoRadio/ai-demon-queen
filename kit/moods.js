// 그믐만의 표정과 자세
(function (root) {
  'use strict';
  const CK = root.CK;
  // ---- 그믐만의 표정과 자세 ----
  Object.assign(CK.MOODS, {
    haughty: { up: .55, grin: .22, blinkL: .22, blinkR: .22, browUp: .35, browAngry: .25, fang: 2 }, triumph: { joyL: 1, joyR: 1, A: .55, grin: .5, browAngry: .35, browUp: .5, blush: .35, fang: 1 },
    tsun: { eyeAngry: .3, browAngry: .55, browSad: .15, down: .35, blush: .95, hatch: .9, gazeX: -.75, gazeY: .1 }, fume: { eyeAngry: .45, browAngry: .8, eyeSad: .25, wave: .75, blush: .9, hatch: .9, iris: .95 }, dere: { eyeSad: .18, browSad: .35, up: .65, blush: .8, hatch: .35, gazeY: -.2 },
    shock: { wide: 1, browUp: 1, browSad: .5, gasp: .5, A: .35, iris: .66, gloom: .35, fang: 0 }, regal: { up: .30, browAngry: .22, blinkL: .06, blinkR: .06 }, bark: { eyeAngry: .55, browAngry: .9, A: .75, E: .2, fang: 1 }, ponder: { gazeX: .5, gazeY: .35, U: .22, browSad: .25, browUp: .2 }, tearup: { eyeSad: .7, browSad: .9, wave: .55, iris: 1.05, blush: .5 }
  });
  const bothH = h => ({ L: h, R: h.map(v => [-v[0], v[1], v[2]]) });
  Object.assign(CK.POSES, {
    crossed: { L: [[-.100, 1.200, .135], [-.70, .50, -.50], [-.30, -.35, -.88], [1, -.75, .25]], R: [[.095, 1.135, .085], [.60, .05, -.80], [-.75, -.2, -.6], [-1, -.75, .25]], curlL: .30, curlR: .30, chest: [-.05, 0, 0], head: [-.05, 0, 0] },
    command: { L: [[.165, 1.125, .055], [-.55, -.25, .75], [-.75, -.3, -.4], [1, -.15, -.45]], R: [[-.20, 1.36, .50], [.06, .08, 1], [0, -1, .1], [-1, -.5, 0]], curlL: .45, curlR: .06, chest: [.02, .16, 0], head: [-.02, -.10, 0] },
    ohoho: { L: [[.165, 1.125, .055], [-.55, -.25, .75], [-.75, -.3, -.4], [1, -.15, -.45]], R: [[-.060, 1.520, .190], [.72, .62, -.05], [-.25, .20, 1], [-1, -.45, .10]], curlL: .45, curlR: .28, chest: [-.10, 0, 0], head: [-.12, .04, .05] },
    regal: { L: [[.045, 1.075, .205], [-.85, -.25, .3], [.1, -.4, -1], [1, -.25, -.3]], R: [[-.035, 1.090, .215], [.85, -.25, .3], [-.1, -.4, -1], [-1, -.25, -.3]], curlL: .22, curlR: .22, chest: [-.04, 0, 0] },
    hem: Object.assign(bothH([[.235, .92, .10], [.25, -.9, .2], [-.8, 0, .4], [1, 0, -.6]]), { curlL: .8, curlR: .8 }),
    tuckin: Object.assign(bothH([[.045, 1.15, .150], [-.5, .8, .1], [-.2, 0, -1], [.9, -.8, .1]]), { curlL: .8, curlR: .8, chest: [.10, 0, 0], head: [.02, 0, 0] })
  });

})(typeof self !== 'undefined' ? self : globalThis);
