const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..');
for(const f of ['battle','mind','nights','raise','brain'])vm.runInThisContext(fs.readFileSync(R+'/src/'+f+'.js','utf8'),{filename:f+'.js'});
module.exports={Battle:globalThis.Battle,Mind:globalThis.Mind,Nights:globalThis.Nights,Raise:globalThis.Raise,Brain:globalThis.Brain};
module.exports.mind=f=>{const j=JSON.parse(fs.readFileSync(f)),m=globalThis.Mind.nets(null);for(const k in j){const b=Buffer.from(j[k],'base64');m[k].w.set(new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)));}return m;};
