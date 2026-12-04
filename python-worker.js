/* Python execution worker. Learner code runs away from the page's UI thread. */
const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let pyodide = null;
let outputSize = 0;
let currentRunId = null;
const OUTPUT_LIMIT = 200000;

function emit(stream, text) {
  const value = String(text);
  const remaining = OUTPUT_LIMIT - outputSize;
  if (remaining <= 0) return;
  const clipped = value.slice(0, remaining);
  outputSize += clipped.length;
  if (clipped) self.postMessage({ type: "output", id: currentRunId, stream, text: clipped });
  if (clipped.length < value.length && outputSize >= OUTPUT_LIMIT) {
    self.postMessage({ type: "output", id: currentRunId, stream: "stderr", text: "\n[Output limit reached; additional output was suppressed.]\n" });
  }
}

async function initialize() {
  importScripts(PYODIDE_BASE + "pyodide.js");
  pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
  // Defense in depth: learner code has no DOM, cookies or page storage in this worker.
  pyodide.runPython("import sys\nsys.modules['js'] = None\nsys.modules['pyodide_js'] = None");
  self.postMessage({ type: "ready" });
}

self.addEventListener("message", async (event) => {
  const message = event.data || {};
  if (message.type !== "run" || !pyodide || typeof message.code !== "string") return;
  outputSize = 0;
  currentRunId = message.id;
  pyodide.setStdout({ batched: (text) => emit("stdout", text + "\n") });
  pyodide.setStderr({ batched: (text) => emit("stderr", text + "\n") });
  const code = JSON.stringify(message.code);
  const checks = JSON.stringify(Array.isArray(message.checks) ? message.checks : []);
  const script = [
    "import sys, traceback",
    "source = " + code,
    "checks = " + checks,
    "namespace = {'__name__': '__main__'}",
    "try:",
    "    exec(compile(source, '<your code>', 'exec'), namespace)",
    "except BaseException:",
    "    traceback.print_exc(file=sys.stderr)",
    "    raise",
    "passed = 0",
    "for number, check in enumerate(checks, 1):",
    "    try:",
    "        exec(compile(check, '<test>', 'exec'), namespace)",
    "        print('PASS Test ' + str(number))",
    "        passed += 1",
    "    except BaseException as error:",
    "        print('FAIL Test ' + str(number) + ': ' + str(error))",
    "if checks: print('\\\\nACADEMY_TEST_RESULT:' + str(passed) + '/' + str(len(checks)))"
  ].join("\n");
  try {
    await pyodide.runPythonAsync(script);
    self.postMessage({ type: "done", id: message.id, status: "ok" });
  } catch (error) {
    self.postMessage({ type: "done", id: message.id, status: "error", error: String(error && error.message || error) });
  } finally {
    currentRunId = null;
  }
});

initialize().catch((error) => {
  self.postMessage({ type: "fatal", message: String(error && error.message || error) });
});
