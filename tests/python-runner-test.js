const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const workers = [];
class FakeWorker {
  constructor() { this.listeners = {}; this.messages = []; this.terminated = false; workers.push(this); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  postMessage(message) { this.messages.push(message); }
  terminate() { this.terminated = true; }
  send(data) { this.listeners.message({ data }); }
  fail(message = "simulated worker crash") { this.listeners.error({ message, preventDefault() {} }); }
}

const context = {
  document: { currentScript: { src: "https://example.test/python-runner.js" } },
  window: {}, Worker: FakeWorker, URL, setTimeout, clearTimeout
};
vm.runInNewContext(fs.readFileSync("python-runner.js", "utf8"), context);
const runner = context.window.PythonRunner;

(async () => {
  const firstRun = runner.run({ code: "print('first')" });
  await assert.rejects(runner.run({ code: "print('second')" }), /already running or starting/);
  workers[0].send({ type: "ready" });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(workers[0].messages.length, 1, "only one run should be posted while startup settles");
  workers[0].send({ type: "output", id: 1, text: "first\n" });
  workers[0].send({ type: "done", id: 1, status: "ok" });
  assert.equal(JSON.stringify(await firstRun), JSON.stringify({ type: "done", id: 1, status: "ok", output: "first\n" }));

  const crashedRun = runner.run({ code: "print('crash')" });
  await new Promise((resolve) => setImmediate(resolve));
  workers[0].fail();
  assert.equal((await crashedRun).status, "error", "worker crash should resolve the active run immediately");
  assert.equal(workers[0].terminated, true);
  workers[1].send({ type: "ready" });
  const recoveredRun = runner.run({ code: "print('recovered')" });
  await new Promise((resolve) => setImmediate(resolve));
  workers[1].send({ type: "done", id: 3, status: "ok" });
  assert.equal((await recoveredRun).status, "ok", "the next run should work after worker recovery");

  const timedRun = runner.run({ code: "while True: pass", timeoutMs: 10 });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal((await timedRun).status, "timeout");
  assert.equal(workers[1].terminated, true, "timed-out worker should be terminated");
  workers[2].send({ type: "ready" });
  process.stdout.write("PythonRunner behavior tests passed: concurrent starts, worker crash recovery, and timeout recovery.\n");
})().catch((error) => { console.error(error); process.exitCode = 1; });
