// 화면 없이 사진 찍기(headless-gl). 쓰는 법: W=1280 H=720 xvfb-run -a node tools/shot.cjs 장면.cjs out/그림.png
const E=require('./env.cjs');require('./load.cjs');
globalThis.CK_PLAIN=1;E.load('kit/mesh.js','kit/toon.js','kit/base-data.js','kit/body.js','kit/hair.js','kit/outfit.js','kit/person.js','kit/motion.js','kit/armor.js','kit/moods.js','kit/geumeum.js','src/castle.js');
for(const f of ['creatures','show'])if(require('fs').existsSync(__dirname+'/../src/'+f+'.js'))E.load('src/'+f+'.js');
(async()=>{await CK.load(E.loadImage);Math.random=CK.rand(3);CK.light.res.value.set(E.W,E.H);const out=await require(require('path').resolve(process.argv[2]))(E);E.sheet(out,+process.env.C||out.length,process.argv[3],+process.env.K||1);process.exit(0);})().catch(e=>{console.error(e);process.exit(1)});
