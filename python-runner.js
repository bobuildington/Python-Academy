/* Main-thread controller for the isolated Python worker. */
(() => {
  const WORKER_URL = new URL("./python-worker.js", document.currentScript.src).href;
  const STARTUP_TIMEOUT_MS = 30000;
  let worker = null;
  let sequence = 0;
  let state = "loading";
  let detail = "";
  let readyPromise = null;
  let pending = null;
  let runLocked = false;
  const listeners = new Set();

  function publish(next, message = "") {
    state = next;
    detail = message;
    listeners.forEach((listener) => listener(state, detail));
  }

  function spawn() {
    publish("loading");
    const currentWorker = new Worker(WORKER_URL);
    worker = currentWorker;
    readyPromise = new Promise((resolve, reject) => {
      let settled = false;
      const startupTimer = setTimeout(() => fail(new Error("Python took too long to start. Check your connection and try again.")), STARTUP_TIMEOUT_MS);
      function settle(error) {
        if (settled) return;
        settled = true;
        clearTimeout(startupTimer);
        if (error) reject(error);
        else resolve();
      }
      function fail(error) {
        if (worker !== currentWorker) return;
        publish("error", error.message || "The Python worker failed.");
        if (pending) {
          const run = pending;
          pending = null;
          clearTimeout(run.timer);
          run.resolve({ status: "error", error: error.message || "The Python worker failed.", output: run.output });
          currentWorker.terminate();
          spawn();
        }
        settle(error);
      }
      currentWorker.addEventListener("message", (event) => {
        if (worker !== currentWorker) return;
        const message = event.data || {};
        if (message.type === "ready") {
          if (state === "loading") publish("ready");
          settle();
        } else if (message.type === "fatal") {
          fail(new Error(message.message || "Python could not start."));
        } else if (message.type === "output" && pending && message.id === pending.id) {
          pending.output += message.text || "";
          pending.onOutput?.(message.stream, message.text || "");
        } else if (message.type === "done" && pending && message.id === pending.id) {
          const run = pending;
          pending = null;
          clearTimeout(run.timer);
          if (state === "running") publish("ready");
          run.resolve({ ...message, output: run.output });
        }
      });
      currentWorker.addEventListener("error", (event) => {
        event.preventDefault?.();
        fail(new Error(event.message || "The Python worker failed."));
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
    if (runLocked) throw new Error("Python is already running or starting.");
    runLocked = true;
    const id = ++sequence;
    try {
      try {
        await readyPromise;
      } catch (error) {
        restart();
        try {
          await readyPromise;
        } catch (restartError) {
          return { status: "error", error: restartError.message || error.message, output: "" };
        }
      }
      return await new Promise((resolve) => {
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
        try {
          worker.postMessage({ type: "run", id, code: String(code || ""), checks });
        } catch (error) {
          clearTimeout(current.timer);
          pending = null;
          publish("error", error.message || "The Python worker failed.");
          resolve({ status: "error", error: error.message || "The Python worker failed.", output: current.output });
          restart();
        }
      });
    } finally {
      runLocked = false;
    }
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
