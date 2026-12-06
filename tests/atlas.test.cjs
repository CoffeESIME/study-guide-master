const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({});
for(const file of ['courses.js','catalog.js','knowledge.js','catalog-links.js','connections.js','experiments.js','scenario.js','personal.js','views.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
const read=code=>vm.runInContext(code,ctx);
test('Integridad de identificadores, fuentes, laboratorios y rutas',()=>{
 assert.equal(read('modules.length'),18);
 assert.ok(read(`[modules,concepts,bridges].every(arr=>new Set(arr.map(c=>c.id)).size===arr.length)
 && concepts.every(c=>modules.some(m=>m.id===c.module)&&references[c.ref]&&(!c.lab||labs[c.lab]))
 && bridges.every(b=>byId[b.a]&&byId[b.b]&&b.why)
 && routes.every(([,ids])=>ids.every(id=>byId[id]))
 && Object.values(references).every(r=>r.length===6&&r[4].startsWith('https://'))`));
});
test('Prerrequisitos acíclicos y recorridos conectados paso a paso',()=>{
 assert.ok(read(`(function visit(id,path){if(!byId[id]||path.includes(id))return false;return (prerequisites[id]||[]).every(k=>visit(k,[...path,id]))})('observador',[])`));
 const deps=read('prerequisites');
 function walk(id,seen){assert.ok(read('Object.hasOwn(byId,'+JSON.stringify(id)+')'));assert.ok(!seen.includes(id));for(const next of deps[id]||[])walk(next,[...seen,id])}
 Object.keys(deps).forEach(id=>walk(id,[]));
 assert.ok(read('demos.every(([,ids])=>ids.slice(1).every((id,i)=>bridges.some(b=>b.a===ids[i]&&b.b===id)))'));
});
test('Frenado, equilibrio PVTOL y convergencia',()=>{
 assert.ok(Math.abs(read('braking(4,.2,2,1,8).reserve')-2.2)<1e-12);
 assert.equal(read('braking(0,1,2,1,8).stop'),0);
 assert.equal(read('planarStep([0,1,0,0,0,0],9.81,0,1,.1,9.81,.01).join()'),'0,1,0,0,0,0');
 assert.equal(read("labs.gradient.run([.5])[0].points[1][1]"),0);
 assert.ok(read('Math.abs(labs.observer.run([2,0])[2].points.at(-1)[1]-5)<.01'));
 assert.equal(read('labs.eigen.run([.5,1])[0].points[2][1]'),.25);
});
test('A* halla un camino óptimo y libre en cada abertura',()=>{
 for(let gap=0;gap<9;gap++){const {path}=read(`gridSearch(${gap})`);assert.equal(path.length,17);
 path.forEach(([x,y],i)=>{assert.ok(x!==4||y===gap);if(i)assert.equal(Math.abs(x-path[i-1][0])+Math.abs(y-path[i-1][1]),1)})}
});
test('Resultados finitos en todos los extremos y ruido reproducible',()=>{
 assert.ok(read(`Object.values(labs).every(l=>['min','max','value'].every(k=>l.run(l.params.map(p=>p[k])).every(s=>s.points.length&&s.points.every(pt=>pt.length===2&&pt.every(Number.isFinite)))))`));
 assert.ok(read(`JSON.stringify(labs.kalman.run([.5,7]))===JSON.stringify(labs.kalman.run([.5,7]))`));
 assert.ok(read(`labs.attention.run([.5]).every(s=>Math.abs(s.points[0][1]+s.points[1][1]-1)<1e-12)`));
});
test('Formato personal versionado y rechazo de registros rotos',()=>{
 assert.ok(read('validState(emptyPersonal())'));assert.equal(read('validState({...emptyPersonal(),version:7})'),false);
 assert.equal(read("validState({...emptyPersonal(),experiments:[{id:'brake',params:[]}]})"),false);
});

