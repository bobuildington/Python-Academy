const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function element(dataset = {}) {
  return {
    dataset, innerHTML: '', textContent: '', value: '', title: '',
    disabled: false, onclick: null, listeners: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener(type, callback) { this.listeners[type] = callback; },
    focus() {}, setSelectionRange() {}, click() {}
  };
}

const ids = ['content', 'sidebar', 'pageName', 'menu', 'theme', 'backupFile', 'toast'];
const elements = Object.fromEntries(ids.map(id => [id, element()]));
const navPages = ['home', 'learn', 'playground', 'reference', 'challenges', 'projects', 'notes', 'progress'];
const nav = navPages.map(page => element({ page }));
const document = {
  documentElement: { dataset: {} },
  querySelector(selector) {
    if (selector === '.nav') return null;
    const match = /^#([A-Za-z0-9_-]+)$/.exec(selector);
    return match ? (elements[match[1]] || null) : null;
  },
  querySelectorAll(selector) {
    return selector === '.nav' ? nav : [];
  }
};
const appSource = fs.readFileSync('app.js', 'utf8');
const context = {
  document,
  window: {},
  navigator: {},
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  location: { protocol: 'file:', reload() {} },
  console: { log() {}, warn() {}, error(message) { throw new Error(String(message)); } },
  setTimeout() { return 1; },
  clearTimeout() {},
  Blob,
  URL,
  confirm() { return false; },
  prompt() { return null }
};

vm.runInNewContext(appSource, context, { filename: 'app.js' });
assert.match(elements.content.innerHTML, /Learn Python\./, 'dashboard should render at startup');
assert.doesNotMatch(elements.content.innerHTML, /STARTUP ERROR/, 'dashboard must not show startup error');

for (const page of navPages) {
  const button = nav.find(item => item.dataset.page === page);
  assert.equal(typeof button.onclick, 'function', 'navigation handler missing for ' + page);
  button.onclick();
  assert.ok(elements.content.innerHTML.length > 0, page + ' view should render');
  assert.doesNotMatch(elements.content.innerHTML, /STARTUP ERROR/, page + ' view threw during render');
  assert.notEqual(elements.pageName.textContent, '', 'page title missing for ' + page);
}

assert.match(elements.content.innerHTML, /Progress|awards/i);
const projectsButton = nav.find(item => item.dataset.page === 'projects');
projectsButton.onclick();
assert.match(elements.content.innerHTML, /Expense Analyzer/, 'Expense Analyzer project should be listed');
assert.match(elements.content.innerHTML, /Open Expense Analyzer course/, 'Expense Analyzer interactive course should be linked from projects');
assert.match(appSource, /Import transaction CSV data/, 'Expense Analyzer course checkpoints should be present');
assert.ok(appSource.includes('function expenseProjectPage()'), 'Expense Analyzer course view should be defined');
assert.ok(appSource.includes('function runExpenseProjectStage()'), 'Expense Analyzer test runner should be defined');
assert.ok(appSource.includes('projectCourseDone[2]'), 'Expense Analyzer progress should use a separate project key');
const challengeButton = nav.find(item => item.dataset.page === 'challenges');
challengeButton.onclick();
assert.match(elements.content.innerHTML, /Both versions pass the same tests/, 'semicolon explanation should render');
assert.doesNotMatch(elements.content.innerHTML, /<\/div>\}/, 'challenge view should not contain a stray template brace');
assert.match(elements.content.innerHTML, /Semicolon or no semicolon\?/, 'semicolon explanation should render');
assert.match(elements.content.innerHTML, /return a \+ b;/, 'semicolon example should render');
assert.match(elements.content.innerHTML, /return a \+ b/, 'plain return example should render');
assert.match(appSource, /assert add_numbers\(2\.5, 1\.5\) == 4\.0/, 'decimal add_numbers test should be present in challenge definition');
assert.match(elements.content.innerHTML, /Fix the running total/, 'debugging exercises should render in the challenge list');
assert.match(elements.content.innerHTML, /Validate a price safely/, 'advanced debugging exercise should render in the challenge list');
assert.match(appSource, /"title":"Fix the running total"[\s\S]*?assert calculate_total\(\[3, 5, 2\]\) == 10/, "early-return debugging exercise and tests should be present");
assert.match(appSource, /"title":"Filter without skipping records"/, "list-mutation debugging exercise should be present");
process.stdout.write('Startup smoke test passed: dashboard and all 8 navigation views rendered.\\n');
