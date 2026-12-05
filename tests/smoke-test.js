const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
// Regression coverage for concept-gated RPG progression.
const app=fs.readFileSync('app.js','utf8');
const rpg=fs.readFileSync('rpg.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const credits=fs.readFileSync('ASSET-CREDITS.md','utf8');
assert.match(html,/rpg\.js/);
assert.match(html,/python-runner\.js/);
assert.match(sw,/python-academy-v44/);
assert.match(sw,/rpg\.js/);
for(const asset of ['floor.png','wall.png',...['knight','ranger','mage'].flatMap(c=>['down','side','up'].flatMap(d=>['idle','walk'].map(a=>c+'-'+d+'-'+a+'.png')))]) assert.ok(fs.existsSync('assets/game-sprites/'+asset),'Missing game sprite '+asset);
assert.match(credits,/CraftPix/);
assert.match(rpg,/heroSprites/);
assert.match(rpg,/activeHeroClass="knight"/);
assert.match(rpg,/knight:\{name:"Knight",spritePrefix:"ranger",advanced:false\}/);
assert.match(rpg,/ranger:\{name:"Ranger",spritePrefix:"knight",advanced:true\}/);
assert.match(rpg,/mage:\{name:"Mage",spritePrefix:"mage",advanced:true\}/);
assert.match(rpg,/renderHud/);
assert.doesNotMatch(rpg,/shell\.dataset\s*=/,"Display settings must not assign to the read-only dataset property");
assert.match(rpg,/shell\.setAttribute\(\"data-text-size\",displaySettings\.textSize\)/);
assert.match(rpg,/shell\.setAttribute\(\"data-game-view\",displaySettings\.gameView\)/);
assert.match(rpg,/rewardXp=100/);
assert.match(rpg,/Brass Key/);
assert.match(rpg,/rpg-character-sheet/);
assert.match(rpg,/heroWalkingUntil/);
assert.match(rpg,/if\(heroFacing==="east"\)\{ctx\.translate\(x\+48,y\);ctx\.scale\(-1,1\);/,"Horizontal sprite should be mirrored only when facing east");
assert.doesNotMatch(rpg,/if\(heroFacing==="west"\)\{ctx\.translate\(x\+48,y\);ctx\.scale\(-1,1\);/,"West-facing sprite should use the source orientation");
assert.match(rpg,/MOVE_INTERVAL_MS=1000/);
assert.match(rpg,/Playing moves · \"\+speedMultiplier\+\"× speed/);
assert.match(rpg,/await new Promise\(resolve=>setTimeout\(resolve,MOVE_INTERVAL_MS\/speedMultiplier\)\)/);
assert.match(rpg,/Always render a high-contrast stone block/);
assert.match(rpg,/id=\"rpg-speed\"/);
assert.match(rpg,/speedMultiplier===1\?2:1/);
assert.match(rpg,/requiresLoop:true/);
assert.match(rpg,/requiresKeyLogic:true/);
assert.match(rpg,/requiresStringOutput:true/);
assert.match(rpg,/requiresListIteration:true/);
assert.match(rpg,/requiresFunction:true/);
assert.match(rpg,/Message check:/);
assert.match(rpg,/Switchback check:/);
assert.match(rpg,/Function Workshop check:/);
assert.match(rpg,/function codeBlockContains/);
assert.match(rpg,/put the escape movement inside the if has_key: block/);
assert.match(rpg,/requiresLogicData:true/);
assert.match(rpg,/function explainPythonFailure/);
assert.match(rpg,/const HINT_STEPS=/,'Each level should have three progressive tutor hints');
assert.match(rpg,/Show next hint/,'Learners should be able to reveal hints gradually');
assert.match(rpg,/function tutorFeedback/,'Failed runs should receive contextual tutor feedback');
assert.ok(rpg.includes('class="rpg-quick-tools"'),'Editor should show the quick-insert toolbar');
assert.ok(rpg.includes('data-move-direction="north"'),'Movement shortcut should offer direction choices');
assert.ok(rpg.includes('function insertAtCursor'),'Quick inserts should preserve and update the editor cursor');
assert.ok(rpg.includes('data-insert="function"'),'Function template should be available');
assert.match(rpg,/rpg-tutor-feedback/,'Tutor feedback should have a dedicated accessible display');
assert.match(rpg,/PYTHON PRACTICE LAB/,'A separate Python sandbox should be available');
assert.match(rpg,/window\.PythonRunner\.run\(\{code:source,timeoutMs:5000\}\)/,'Practice code should use the isolated Python worker with a short timeout');
assert.match(rpg,/Practice run complete/,'The practice lab should report completion');
assert.match(rpg,/IndentationError/);
assert.match(rpg,/NameError/);
assert.match(rpg,/SyntaxError/);
assert.match(rpg,/Route tip: the hero cannot pass through walls/);
assert.match(rpg,/Change the words inside the quotes/);
assert.match(rpg,/Logic & Data Boss/);
assert.match(rpg,/if\s+has_key/);
assert.match(rpg,/curriculumVersion:5/);
assert.ok(rpg.indexOf('name:"The Crossroads"')<rpg.indexOf('name:"Foundations Boss"'),'The first boss should follow the three Foundations rooms');
for(const text of ['First Steps','Repeating Hall','The Crossroads','Foundations Boss','The Number Forge','The Gatekeeper','Message in a Bottle','The Switchback','Logic & Data Boss','Function Workshop','The Boolean Bridge','The Dictionary Archive','The Parameter Tower','The Clockwork Loop','The Error Bridge','Python Quest Champion','PythonRunner.run','__QUEST_MOVE__','range(5)','pythonAcademyRpg','rpg-level-btn']) {
  assert.ok(rpg.includes(text),'Missing RPG feature: '+text);
}
assert.match(app,/function expenseProjectPage\(\)/);
assert.match(app,/function runCodingTests\(/);
assert.ok(!rpg.includes('global has_key'),'Python collect() must not claim the key was picked up before the game validates its location');
const els={};
const quickInsertButtons=Object.fromEntries(['move','collect','say','for','if','variable','list','function'].map(kind=>[kind,{attrs:{'data-insert':kind},listeners:{},getAttribute(name){return this.attrs[name]||null},addEventListener(type,fn){this.listeners[type]=fn}}]));
const directionButtons=['north','south','east','west'].map(direction=>({attrs:{'data-move-direction':direction},listeners:{},getAttribute(name){return this.attrs[name]||null},addEventListener(type,fn){this.listeners[type]=fn}}));
function el(id){
  if(!els[id]) els[id]={
    innerHTML:'',textContent:'',value:'',selectionStart:0,selectionEnd:0,disabled:false,focus(){},
    classList:{add(){},remove(){},toggle(){}},
    listeners:{},
    addEventListener(type,fn){this.listeners[type]=fn},
    setAttribute(name,value){this[name]=value},
    querySelectorAll(selector){return selector==='[data-insert]'?Object.values(quickInsertButtons):selector==='[data-move-direction]'?directionButtons:[]},
    getContext(){return{fillRect(){},clearRect(){},drawImage(){},set fillStyle(v){},set strokeStyle(v){},set lineWidth(v){},set imageSmoothingEnabled(v){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}}
  };
  return els[id];
}
const document={getElementById:el};
const storage={pythonAcademyRpg:JSON.stringify({unlocked:0,current:1.5,completed:[1.5,'2',99,-1],xp:-5,gold:-8,inventory:['unknown','Brass Key','Brass Key'],curriculumVersion:3})};
const route=['north','north',...Array(9).fill('east'),'north','north'];
const movementOutput=route.map(dir=>'__QUEST_MOVE__:'+dir).join('\n');
let questResult={status:'timeout',error:'Stopped after 8 seconds.',output:movementOutput};
const context={
  Image:class{constructor(){this.complete=false;this.naturalWidth=0;this.onload=null}set src(value){}},
  document,
  window:{PythonRunner:{
    subscribe(fn){fn('ready')},
    async run({code}){return code.includes('sandbox')?{status:'ok',output:'sandbox output'}:questResult}
  }},
  localStorage:{
    getItem(key){return storage[key]||null},
    setItem(key,value){storage[key]=value}
  },
  console,setTimeout(fn){fn();return 0},clearTimeout
};
(async()=>{
  vm.runInNewContext(rpg,context);
  assert.match(el('content').innerHTML,/PYTHON QUEST/);
  assert.equal(el('content')['data-text-size'],'large','Display settings should initialize without throwing');
  assert.equal(el('content')['data-game-view'],'large','Game view setting should initialize');
  assert.match(el('content').innerHTML,/rpg-scene/);
  assert.match(el('content').innerHTML,/rpg-editor/);
const markup=el('content').innerHTML;
assert.ok(markup.indexOf('class="rpg-scene-wrap"')<markup.indexOf('class="rpg-actions"'),'Run controls must follow the game display');
assert.ok(markup.indexOf('class="rpg-actions"')<markup.indexOf('id="rpg-editor"'),'Run controls must be positioned before the editor in the play flow');
assert.ok(markup.indexOf('id="rpg-editor"')<markup.indexOf('class="rpg-quick-tools"')&&markup.indexOf('class="rpg-quick-tools"')<markup.indexOf('class="rpg-practice-lab"'),'Quick Insert should sit directly below the quest editor and before the optional practice lab');
assert.ok(!markup.includes('rpg-mobile-controls'),'Gameplay must not expose directional touch controls');
assert.ok(!markup.includes('data-dir'),'Player movement must be controlled by Python code only');
assert.ok(!rpg.includes(',sample:'),'Levels must not contain prefilled solution code');
assert.ok(rpg.includes('$("rpg-editor").value=codeDrafts[level().name]||""'),'Level changes should restore that level’s saved code draft');
assert.ok(!rpg.slice(0,rpg.indexOf('name:"Repeating Hall"')).includes('for step in range'),'First level must not require loops before they are taught');
assert.ok(rpg.includes('for step in range(3)'),'Second level lesson must demonstrate a range() loop');
assert.ok(rpg.includes('##########E#'),'Second level exit must sit at the end of the narrow wall-guided corridor');
assert.ok(rpg.includes('##########.#'),'Second level vertical turns must be bounded by walls');
assert.ok(rpg.includes('The walls form one continuous corridor'),'Second level hint should guide without revealing the route');
assert.ok(rpg.includes('rect(px+2,py+5,44,10,\"#a4b49d\")'),'Walls must have a high-contrast raised top edge');
const styles=fs.readFileSync('styles.css','utf8');
assert.match(styles,/\.rpg-game-card,\.rpg-code-card\{display:contents\}/);
assert.match(styles,/position:sticky;bottom:calc\(7px \+ env\(safe-area-inset-bottom\)\)/);
assert.match(styles,/\.rpg-quick-tools\{order:8\}/,'Mobile flow should place Quick Insert immediately after the editor');
assert.match(styles,/\.rpg-practice-lab\{order:9\}/,'Mobile flow should keep the optional lab after Quick Insert');

  assert.equal(el('rpg-name').textContent,'First Steps');
  const sanitized=JSON.parse(storage.pythonAcademyRpg);
  assert.equal(sanitized.current,0,'Invalid fractional level indexes should fall back to level zero');
  assert.deepEqual(Array.from(sanitized.completed),[],'Malformed and out-of-range completion entries should be ignored');
  assert.equal(sanitized.xp,0,'Negative saved XP should be ignored');
  assert.equal(sanitized.gold,0,'Negative saved gold should be ignored');
  assert.deepEqual(Array.from(sanitized.inventory),['Brass Key'],'Only known, unique inventory items should be kept');
  assert.match(el('rpg-hint').innerHTML,/Hint 1 of 3/);
  assert.match(el('rpg-hint').innerHTML,/Show next hint/);
  el('rpg-hint-next').listeners.click();
  assert.match(el('rpg-hint').innerHTML,/Hint 2 of 3/);
  el('rpg-hint-next').listeners.click();
  assert.match(el('rpg-hint').innerHTML,/Hint 3 of 3/);
  assert.ok(markup.includes('Speed: 1×'),'Speed toggle should render at 1× by default');
  el('rpg-speed').textContent='Speed: 1×';
  assert.equal(el('rpg-speed').textContent,'Speed: 1×');
  el('rpg-speed').listeners.click();
  assert.equal(el('rpg-speed').textContent,'Speed: 2×');
  assert.equal(el('rpg-speed')['aria-pressed'],'true');
  el('rpg-speed').listeners.click();
  assert.equal(el('rpg-speed').textContent,'Speed: 1×');
  assert.equal(el('rpg-editor').value,'','The editor should start empty');
  const editor=el('rpg-editor');
  editor.value='move("north")';editor.selectionStart=editor.selectionEnd=editor.value.length;
  quickInsertButtons.collect.listeners.click();
  assert.equal(editor.value,'move("north")\ncollect()','Each inserted command should start on its own Python line');
  assert.equal(editor.selectionStart,editor.value.length,'The caret should follow the newly inserted command');
  editor.value='move("north")';editor.selectionStart=editor.selectionEnd=editor.value.length;
  quickInsertButtons.move.listeners.click();directionButtons[0].listeners.click();
  assert.equal(editor.value,'move("north")\nmove("north")','Movement shortcuts should append a separate command line');
  editor.value='';editor.selectionStart=editor.selectionEnd=0;
  quickInsertButtons.say.listeners.click();
  assert.equal(editor.value,'say("")');
  assert.equal(editor.selectionStart,5,'The say template should leave the caret inside its message quotes');
  editor.value='';editor.selectionStart=editor.selectionEnd=0;
  quickInsertButtons.variable.listeners.click();
  assert.equal(editor.selectionStart,11,'The variable template should leave the caret inside its value quotes');
  el('rpg-editor').value=route.map(dir=>'move("'+dir+'")').join('\\n');
  await el('rpg-run').listeners.click();
  const afterTimeout=JSON.parse(storage.pythonAcademyRpg);
  assert.deepEqual(Array.from(afterTimeout.completed),[],'A timed-out route must not complete the level');
  assert.equal(afterTimeout.unlocked,0,'A timed-out route must not unlock another level');
  assert.equal(afterTimeout.xp,0,'A timed-out route must not award XP');
  assert.match(el('rpg-coords').textContent,/X: 1 · Y: 5/,'Partial output from a timed-out run must not move the hero');
  questResult={status:'ok',output:movementOutput};
  await el('rpg-run').listeners.click();
  const progress=JSON.parse(storage.pythonAcademyRpg);
  assert.deepEqual(Array.from(progress.completed),[0]);
  assert.equal(progress.unlocked,1);
  assert.equal(progress.xp,100);
  assert.equal(progress.gold,25);
  assert.match(el('rpg-status').textContent,/LEVEL CLEARED/);
  assert.match(el('rpg-total').textContent,/1 \/ 16 levels/);
  el('rpg-lab-panel').hidden=true; // The browser applies the markup's hidden attribute.
  el('rpg-lab-toggle').listeners.click();
  assert.equal(el('rpg-lab-panel').hidden,false,'Practice lab should open independently');
  el('rpg-lab-editor').value='print("sandbox")';
  await el('rpg-lab-run').listeners.click();
  assert.equal(el('rpg-lab-output').textContent,'sandbox output','Practice lab should display Python output');
  assert.equal(el('rpg-lab-status').textContent,'Practice run complete');
  assert.equal(JSON.parse(storage.pythonAcademyRpg).xp,100,'Sandbox runs must not award quest XP');
  el('rpg-lab-clear').listeners.click();
  assert.equal(el('rpg-lab-editor').value,'','Practice lab clear button should empty its editor');
  process.stdout.write('RPG tests passed: sixteen-level curriculum, mobile play layout, validated key helper, section boss requirements and simulated room completion/progression.\\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
