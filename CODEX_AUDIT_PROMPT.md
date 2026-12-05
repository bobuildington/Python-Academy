# Python Academy — Full Project Audit, QA, Bug Fixes & Improvements

Act as a senior software engineer, QA engineer, accessibility specialist, and Python education curriculum developer.

Your task is to thoroughly inspect, test, debug, and improve this entire repository. Do not stop at a code review or a list of suggestions: investigate genuine issues, implement worthwhile fixes, and verify the results.

Repository: https://github.com/bobuildington/Python-Academy/
Live application: https://bobuildington.github.io/Python-Academy/

## 1. Product purpose — preserve this above all else

Python Academy is a Python-learning application presented as a 2D RPG. Python education is the primary purpose; the RPG is the motivating learning environment.

- Players write actual Python code to control their character and interact with the game.
- Each level introduces and teaches a Python concept.
- Boss levels assess whether learners can apply and combine concepts from earlier lessons.
- The app must be welcoming to complete beginners.
- It must work well on desktop, tablet, and mobile.
- Keep the experience lightweight, understandable, and maintainable.
- Do not turn it into a large conventional RPG or add mechanics that distract from learning.

Do not replace the default knight, alter the established character/sprite mapping, or remove existing content and features without a compelling, documented reason. Preserve the existing project identity and visual direction.

## 2. Audit the entire repository

Inspect all relevant source, assets, tests, configuration, and documentation, including:

- HTML and application structure
- CSS, responsive layouts, and visual hierarchy
- JavaScript and event handling
- Python execution, Pyodide, and Web Worker lifecycle
- Game rendering, movement, collision, walls, and animations
- Level definitions, objectives, and progression
- Lesson explanations, examples, hints, and tutor feedback
- Code editor and Run/Reset behaviour
- Quick Insert toolbar and cursor/selection handling
- Python Practice Lab and its isolation from quest state
- Settings, local storage, and persistence
- Service worker and cache versioning
- GitHub Pages configuration and deployment
- GitHub Actions workflows and automated tests
- Sprite/image assets and attribution

Look for runtime exceptions, broken controls, missing listeners, stale DOM references, incorrect element ordering, async race conditions, duplicated listeners, state inconsistencies, save/load defects, cache problems, performance bottlenecks, accessibility gaps, mobile overflow, and security issues.

Treat all learner-entered code as untrusted input. Verify execution limits, worker termination/recovery, and that sandbox code cannot corrupt application state or access privileged browser capabilities.

## 3. Run and test the real application

Use available browser automation or a real browser when possible. Do not claim browser testing if you only inspected source or ran unit tests. Clearly distinguish automated tests, static checks, and manual browser checks.

Test at least:

### Startup and navigation
- Application starts without a blank screen or uncaught errors.
- Main menu, dashboard, level selection, navigation, and game screen work.
- No missing assets or broken layout.
- Reloading does not unexpectedly lose saved progress or preferences.

### Editor and Python runtime
- Learner can type, edit, select, and replace code.
- Run and Reset behave correctly.
- Valid Python executes and produces the expected output.
- Syntax errors and runtime errors are understandable and actionable.
- Infinite loops and long-running code are stopped safely.
- Worker failures/timeouts do not leave the editor permanently unusable.
- Repeated runs do not duplicate output or listeners.

### Quick Insert
- Toolbar is immediately below the main quest code editor.
- Editor and toolbar are visible together without excessive scrolling on common phone sizes.
- Buttons insert at the cursor or replace the current selection correctly.
- The move shortcut offers the supported directions and inserts valid syntax.
- String/function/loop/condition/variable/list shortcuts insert valid starter code.
- Cursor placement after insertion is useful, including inside quotes where appropriate.
- Toolbar remains usable with touch and keyboard.

### Gameplay and learning progression
- move() works in every supported direction.
- collect() and say() work correctly.
- Variables, conditions, loops, lists, and functions behave as taught.
- Walls and map boundaries prevent invalid movement.
- Character movement, animation direction, and speed settings work.
- Objectives, keys, collectibles, exits, and boss requirements work.
- Failed attempts do not incorrectly award completion.
- Reset and level changes leave the game in a consistent state.
- Bosses assess the concepts they claim to assess, not merely a lucky route.

### Practice Lab
- Practice code runs independently of the RPG quest.
- It supports normal beginner Python experimentation.
- Output and errors are displayed clearly.
- Timeouts and worker failures are handled safely.
- Practice does not accidentally grant quest progress or mutate the game world.

### Mobile and accessibility
- Test narrow phone widths, typical phone widths, tablet, and desktop.
- No horizontal overflow, clipped controls, overlapping panels, or tiny tap targets.
- Text is readable and settings are respected.
- Keyboard navigation, visible focus, labels, and live feedback are accessible.
- Respect reduced-motion preferences where applicable.

## 4. Evaluate educational quality

Review every lesson in sequence. For each level, verify:

- The learning objective is explicit and age/beginner appropriate.
- The explanation teaches the concept before requiring it.
- Examples are correct Python and match the actual game API.
- The learner is not expected to use concepts that have not yet been introduced, unless clearly explained.
- Hints progress from a small nudge to more explicit guidance without immediately giving away the complete solution.
- Error messages explain what went wrong and how to think about fixing it.
- Completion checks genuinely verify the target concept.
- Boss levels combine previously taught concepts in a meaningful way.

Identify gaps, repetition, misleading instructions, abrupt difficulty jumps, and assessments that can be bypassed without demonstrating understanding. Improve these where practical.

## 5. Improve where there is clear value

After the audit, implement high-value, low-risk improvements. Prioritize:

1. Correctness and stability.
2. Python execution safety and recovery.
3. Mobile usability and editor workflow.
4. Clearer beginner explanations and feedback.
5. Reliable lesson objectives and assessment checks.
6. Useful automated regression tests.
7. Maintainable, readable code.

Potential educational improvements may include small, focused activities such as predict-the-output, find-and-fix-a-bug, and fill-in-the-missing-code. Only implement them if they fit the existing architecture cleanly and can be tested. Do not add a large feature set just to make the project look more sophisticated.

Do not make broad rewrites, change frameworks, add unnecessary dependencies, or refactor stable code without a clear benefit. Avoid altering unrelated files.

## 6. Automated testing and CI

- Run all existing tests and build/validation commands.
- Add regression tests for every bug fixed.
- Add tests for important user-facing behaviour that is currently untested.
- Ensure tests verify actual behaviour rather than merely checking that strings exist.
- Check JavaScript syntax and any Python execution integration.
- Verify service-worker cache versions and validation assertions stay in sync.
- Ensure GitHub Pages deployment configuration remains correct.
- Do not trigger repeated or unnecessary builds.

If a test fails, investigate the underlying cause. Do not weaken or delete a test simply to get a green result. If a test is based on an inaccurate mock, correct the mock and explain why.

## 7. Git and change management

- Start by checking the current branch, working tree, open pull requests, and recent commits.
- Do not overwrite or discard existing user work.
- Work on a dedicated branch; do not commit directly to main.
- Keep changes focused and logically grouped.
- Do not merge your own pull request unless explicitly authorized.
- Avoid creating multiple competing PRs or unnecessary GitHub Actions runs.
- Provide a clear PR summary, test results, and any deployment implications.

## 8. Required final report

When finished, report:

1. Overall project health and the most important findings.
2. Bugs found and exactly what you changed.
3. Educational improvements made.
4. Mobile/accessibility improvements made.
5. Tests executed and their actual results.
6. What was manually tested versus only automated/static tested.
7. Known remaining issues and recommended next steps.
8. Branch and pull request links.

Be precise and honest. Never claim something was tested if it was not. Never report a deployment as successful until its workflow confirms success and the deployed application is verified.

## 9. Acceptance criteria

The work is complete only when:
- The existing application still starts and functions.
- Core RPG gameplay and Python execution work.
- Quick Insert is positioned directly beneath the quest editor and works correctly.
- Practice Lab remains separate from quest progression.
- Mobile layouts remain usable.
- Lesson instructions and completion checks are accurate.
- Automated validation passes.
- Changes are documented clearly, with remaining limitations disclosed.

Begin with repository reconnaissance and a concise audit plan, then proceed with testing and focused fixes. Do not stop after writing the plan.
