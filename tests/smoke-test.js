const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const app=fs.readFileSync('app.js','utf8');
const rpg=fs.readFileSync('rpg.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
assert.match(html,/rpg\.js/);
assert.match(html,/python-runner\.js/);
assert.match(sw,/python-academy-v16/);
assert.match(sw,/rpg\.js/);
for(const text of ['First Steps','Repeating Hall','The Gatekeeper','Message in a Bottle','The Switchback','The Final Trial','PythonRunner.run','__QUEST_MOVE__','range(5)','pythonAcademyRpg','data-dir','rpg-level-btn']) {
  assert.ok(rpg.includes(text),'Missing RPG feature: '+text);
}
assert.match(app,/function expenseProjectPage\(\)/);
assert.match(app,/function runCodingTests\(/);
assert.ok(!rpg.includes('global has_key'),'Python collect() must not claim the key was picked up before the game validates its location');
assert.match(rpg,/collect\(\)\\nhas_key = True/);
const els={};
function el(id){
  if(!els[id]) els[id]={
    innerHTML:'',textContent:'',value:'',disabled:false,
    classList:{add(){},remove(){},toggle(){}},
    listeners:{},
    addEventListener(type,fn){this.listeners[type]=fn},
    querySelectorAll(){return[]},
    getContext(){return{fillRect(){},clearRect(){},drawImage(){},set fillStyle(v){},set imageSmoothingEnabled(v){}}}
  };
  return els[id];
}
const document={getElementById:el};
const storage={};
const route=['north','north',...Array(9).fill('east'),'north','north'];
const movementOutput=route.map(dir=>'__QUEST_MOVE__:'+dir).join('\n');
const context={
  Image:class{constructor(){this.complete=false;this.naturalWidth=0;this.onload=null}set src(value){}},
  document,
  window:{PythonRunner:{
    subscribe(fn){fn('ready')},
    async run(){return{status:'ok',output:movementOutput}}
  }},
  localStorage:{
    getItem(key){return storage[key]||null},
    setItem(key,value){storage[key]=value}
  },
  console,setTimeout,clearTimeout
};
(async()=>{
  vm.runInNewContext(rpg,context);
  assert.match(el('content').innerHTML,/PYTHON QUEST/);
  assert.match(el('content').innerHTML,/rpg-scene/);
  assert.match(el('content').innerHTML,/rpg-editor/);
  assert.equal(el('rpg-name').textContent,'First Steps');
  assert.ok(el('rpg-editor').value.includes('move'));
  await el('rpg-run').listeners.click();
  const progress=JSON.parse(storage.pythonAcademyRpg);
  assert.deepEqual(Array.from(progress.completed),[0]);
  assert.equal(progress.unlocked,1);
  assert.match(el('rpg-status').textContent,/LEVEL CLEARED/);
  assert.match(el('rpg-total').textContent,/1 \/ 6 levels/);
  process.stdout.write('RPG tests passed: six-level curriculum, startup, validated key helper and simulated room completion/progression.\\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
