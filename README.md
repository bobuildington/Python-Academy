# Python Academy

A mobile-first, static Python learning application designed for GitHub Pages.

## Features in the first milestone

- Responsive dashboard and structured beginner-to-advanced learning path.
- Guided lessons with runnable examples, completion tracking and personal notes.
- In-browser Python 3 execution powered by [Pyodide](https://pyodide.org/).
- Searchable reference for built-in functions, common methods and standard-library modules.
- Knowledge-check quiz, project ideas, bookmarks and progress export/import.
- Local progress storage and a service worker for caching the app shell.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `main` branch and `/(root)`, then save.
4. Wait for the Pages deployment. The site URL will appear in the Pages settings.

No build step or package installation is required.

## Running Python in the browser

The playground loads Pyodide from jsDelivr on first use. That initial download requires an internet connection. After Pyodide has loaded, Python code executes in the browser using WebAssembly; code is not sent to a server. The application shell is cached for offline access, but a first-time offline visit cannot download Pyodide.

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

- Expand lessons with deeper explanations, worked examples and guided exercises.
- Add a richer challenge bank with hints and test cases.
- Add practical automation tracks: files, spreadsheets, APIs and command-line tools.
- Add project walkthroughs and portfolio milestones.
- Improve offline caching of the Pyodide runtime and selected packages.
