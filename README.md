# Python Academy — Python Quest

A mobile-first, static Python learning application designed for GitHub Pages.

## Features

- Responsive dashboard and 11-module, 44-lesson learning path from beginner through advanced topics.
- Guided lessons with examples that can be run directly inside each lesson, completion tracking and personal notes.
- In-browser Python 3 execution powered by [Pyodide](https://pyodide.org/) inside a dedicated Web Worker, keeping the interface responsive while code runs. Runs are serialized; worker startup is bounded and crashed or timed-out workers are restarted.
- A 10-second execution limit, worker restart for timed-out programs, and a 200,000-character output cap.
- Searchable reference for built-in functions, common methods and standard-library modules.
- Beginner function tests demonstrate that an optional trailing semicolon does not change a return value; the add_numbers challenge covers positive, negative and decimal inputs.
- Expanded knowledge quiz, answer-checked lesson exercises, and a browser-based coding lab with 14 challenges, including 5 debugging exercises, automated test cases and automatically saved solution drafts;
- Six guided projects with persistent checklists; the Inventory CSV Checker includes a five-checkpoint interactive course with editable code, Pyodide tests, autosaved drafts and XP rewards.
- Project-course drafts and checkpoint completions are included in progress backups.
- Local progress storage and a network-first service worker that refreshes app files while retaining an offline cache. Saved progress is type-checked before use so damaged browser storage cannot silently break startup.

- A Node-based startup smoke test renders the dashboard and visits every primary navigation view during CI, catching runtime rendering errors that syntax checks cannot detect.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `main` branch and `/(root)`, then save.
4. Wait for the Pages deployment. The site URL will appear in the Pages settings.

No build step or package installation is required.

## Running Python in the browser

The playground loads Pyodide 0.27.7 from jsDelivr on first use. That initial download requires an internet connection. Python code then executes in a dedicated Web Worker using WebAssembly; code is not sent to a server or run on a backend. The worker keeps infinite loops from freezing the interface: a run is stopped after 10 seconds and the worker is restarted. Output is capped to prevent accidental print floods. This is a browser learning sandbox, not a hardened environment for running hostile code. The application shell is cached for offline access, but a first-time offline visit cannot download Pyodide.

## Local development

Serve the repository root with any static HTTP server. For example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Data and privacy

Lesson completion, notes, theme, and bookmarks are stored in this browser's localStorage. Use **Progress & awards → Export backup** to download a JSON backup. Clearing browser data removes local progress unless it has been exported.

## Project structure

- `index.html` — application shell
- `styles.css` — responsive design and themes
- `app.js` — curriculum, navigation, exercises and state
- `manifest.webmanifest` — installable PWA metadata
- `sw.js` — static asset cache
- `assets/icon.svg` — app icon

## Roadmap

- Expand interactive walkthroughs to the expense analyzer, file organizer, website monitor and other projects.
- Add dedicated tracks for web development, data analysis, testing and AI-assisted automation.
- Expand reference coverage with examples and common pitfalls.
- Improve offline caching of the Pyodide runtime and selected packages.


### v0.5 cache recovery

- Incremented the service worker cache to `python-academy-v5` so browsers replace the previously cached application script.
- The updated service worker activates immediately and claims open clients; reload the page once if an older page remains open.


### v0.7 — deeper coding practice

- Expanded the coding challenge lab from 5 to 9 practical exercises covering order totals, duplicate SKU detection, sales summaries and text normalization.
- Challenge editor drafts now save automatically on this device, survive navigation between challenges and are included in progress backups.
- Resetting a challenge restores and saves its starter code.


### v0.8 — interactive project course

- Added five checkpoints for the Inventory CSV Checker: CSV parsing, header validation, quantity validation, duplicate and low-stock analysis, and report generation.
- Each checkpoint includes explanations, editable Python code and automated tests using the existing browser Python runtime.
- Drafts and completed checkpoints save locally and are included in progress backups; passing a checkpoint awards XP.
- Updated the service-worker cache to v8.


### v1.0 — runnable lesson examples

- Added a one-click Run this example control and output console to every guided lesson.
- Updated the playground explanation to describe the dedicated worker, run timeout, worker restart and output cap accurately.
- Updated the service-worker cache to v10.


### v0.9 — isolated Python execution

- Moved playground, challenge and Inventory CSV Checker execution off the page's main thread into a dedicated Web Worker.
- Added a 10-second run timeout that terminates and restarts the worker, plus a 200,000-character output cap.
- Progress imports are size-limited, schema-checked and merged without overwriting existing notes or saved challenge drafts.
- Python code is not sent to a server; the browser downloads Pyodide on first use.


### v1.3 — clearer beginner function testing

- Expanded the Add two numbers challenge with decimal and negative-number test cases.
- Added a beginner explanation showing that both `return a + b` and `return a + b;` pass the same value-based tests.
- Updated the service-worker cache to v13.


### v1.4 — practical debugging practice

- Expanded the coding challenge lab to 14 exercises with five dedicated debugging scenarios.
- Added realistic bugs involving early returns, empty-input division, overwritten counters, mutating a list during iteration and unsafe numeric conversion.
- Each debugging exercise includes a starter program, focused hint and automated edge-case tests; drafts and completion tracking use the existing progress system.
- Updated the service-worker cache to v14.


### v1.5 — interactive Expense Analyzer course

- Added a six-checkpoint Expense Analyzer course covering CSV imports, date and amount parsing, transaction validation, monthly/category aggregation, report generation and CSV export.
- Every checkpoint includes editable Python starter code, practical explanations and automated edge-case tests in the existing browser Python runtime.
- Expense course drafts and completion are stored separately from the Inventory CSV Checker, included in progress backups and award 20 XP per newly passed checkpoint.
- Added course entry points and completion progress to the project workshop and dashboard.
- Updated the service-worker cache to v15.


### v1.6 — Python runner recovery and editor flow

- Serialized Python runs so quest and practice code cannot overwrite one another while the worker starts.
- Added a bounded worker startup wait and immediate recovery when a worker crashes during execution.
- Placed Quick Insert directly below the quest editor in both document and mobile display order.
- Added behavior tests for concurrent starts, worker crashes and timeout recovery; updated the service-worker cache to v39.


### v1.7 — safer quest recovery and saved progress

- Failed or timed-out quest runs now discard partial movement and collection output, preventing a failed run from changing the world or earning a reward.
- Saved quest progress is checked for valid level indexes, completion entries, XP, gold and inventory values before the game loads it.
- Added regression cases for partial output from timed-out code and malformed saved progress; updated the service-worker cache to v40.


### v1.8 — clearer quest progression and Quick Insert

- Replaced the duplicate early boss route with a third Foundations practice room, then placed the Foundations Boss after all three rooms with a distinct route.
- Migrated saved quest indexes so unlocked levels and completions after room three continue to point to the same lessons.
- Quick Insert now separates snippets onto their own lines while preserving useful cursor placement in starter templates.
- Added regression coverage for line-separated inserts and updated the service-worker cache to v41.


### v1.9 — expanded mobile-first Python Quest

- Expanded Python Quest from 9 to 16 levels, adding arithmetic, comparisons, dictionaries, function parameters and return values, while loops, exception handling and a combined mastery boss. The original foundations boss still follows its three practice rooms.
- Reframed the earlier function level as a workshop so the mastery boss is the quest finale.
- Added concept checks so the new rooms require the Python structures they teach, alongside reaching the stairs.
- Aligned tutor hints one-to-one with all 16 levels and added a runtime alignment guard.
- Added a compact, expandable mobile level picker with a count of cleared quests and a scrollable level list.
- Added a compact advanced-template drawer for while loops, dictionary routes, try/except and parameterized functions, with the cursor placed at the useful edit point.
- Removed the unused legacy hero sprite sheets and generic canvas character fallback. The selected knight sprite now redraws the scene as soon as it finishes loading.
- Added per-level code draft autosave to this device, restoring each draft after switching levels or reloading the page.
- Migrated saved quest progress around the inserted arithmetic level and updated the service-worker cache to v44.
