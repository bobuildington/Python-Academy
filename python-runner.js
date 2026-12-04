/* Main-thread controller for the isolated Python worker. */
(() => {
  const WORKER_URL = new URL("./python-worker.js", document.currentScript.src).href;
  let worker = null;
  let sequence = 0;
  let state = "loading";
  let detail = "";
  let readyPromise = null;
  let pending = null;
  const listeners = new Set();

  function publish(next, message = "") {
    state = next;
    detail = message;
    listeners.forEach((listener) => listener(state, detail));
  }

  function spawn() {
    publish("loading");
    worker = new Worker(WORKER_URL);
    readyPromise = new Promise((resolve, reject) => {
      worker.addEventListener("message", (event) => {
        const message = event.data || {};
        if (message.type === "ready") {
          publish("ready");
          resolve();
        } else if (message.type === "fatal") {
          publish("error", message.message || "Python could not start.");
          reject(new Error(message.message || "Python could not start."));
        } else if (message.type === "output" && pending && message.id === pending.id) {
          pending.output += message.text || "";
          pending.onOutput?.(message.stream, message.text || "");
        } else if (message.type === "done" && pending && message.id === pending.id) {
          const current = pending;
          pending = null;
          clearTimeout(current.timer);
          if (state === "running") publish("ready");
          current.resolve({ ...message, output: current.output });
        }
      });
      worker.addEventListener("error", (event) => {
        publish("error", event.message || "The Python worker failed.");
        reject(new Error(event.message || "The Python worker failed."));
      });
    });
    readyPromise.catch(() => {});
  }

  function restart() {
    worker?.terminate();
    pending = null;
    spawn();
  }

  async function run({ code, checks = [], timeoutMs = 10000, onOutput } = {}) {
    if (pending) throw new Error("Python is already running.");
    const id = ++sequence;
    try {
      await readyPromise;
    } catch {
      restart();
      await readyPromise;
    }
    return new Promise((resolve) => {
      const current = { id, resolve, output: "", onOutput, timer: null };
      pending = current;
      current.timer = setTimeout(() => {
        if (pending !== current) return;
        pending = null;
        publish("restarting", "Program stopped after the time limit.");
        resolve({ status: "timeout", error: "Stopped after " + Math.round(timeoutMs / 1000) + " seconds. Check for an infinite loop.", output: current.output });
        restart();
      }, timeoutMs);
      publish("running");
      worker.postMessage({ type: "run", id, code: String(code || ""), checks });
    });
  }

  spawn();
  window.PythonRunner = {
    run,
    get state() { return state; },
    get detail() { return detail; },
    subscribe(listener) {
      listeners.add(listener);
      listener(state, detail);
      return () => listeners.delete(listener);
    }
  };
})();
