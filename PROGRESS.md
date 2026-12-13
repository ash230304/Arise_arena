# Arise Arena release report

Updated December 13, 2026. Phase 1 is locally usable. Connected beta sign-off is pending.

## V2 step 12 — Summit Sprint

- Added an animated trail with three or five stops, 11 interactive board formats and 11 shuffled pseudocode puzzles. Added personalized selection, an optional opener, hints, first-error feedback, replay, saved partial answers and a recap with direct Gym links. Home, Explore and Dashboard link to the sprint.
- Added a flexible rolling weekly goal, daily practice XP cap and an independent review schedule. Analytics shows up to eight scheduled returns per puzzle, excluding first and early attempts. All sprint state uses the existing study snapshot. No database migration, tracking provider or paid service was added.
- Lint, TypeScript, production build, 124 unit tests and 32 Chrome flows passed. Checked all 22 puzzle formats at 360px and inspected all three themes. The local two-browser account test passed, including restoring a partially selected tree puzzle, resolving conflicting changes, retrying interrupted saves, recovery and disposable account deletion.
- [Research notes](docs/LEARNING-RESEARCH.md) distinguish direct programming research from evidence in other subjects. Test sustained engagement and transfer to independent coding with consenting learners before claiming an improvement. No public deployment or hosted-service verification was performed.

## V2 step 11 — Prediction practice and progress reporting

- Added optional prediction, bug identification and a written self-check in all 50 guided Gym lessons plus standalone Bubble Sort. The 16 visualizer modes use the current reference trace. Other exercises have a separate example. A perfect round awards five practice XP once. Dashboard retries track the latest outcome independently of coding solves. Free text is temporary and ungraded.
- Added separate Analytics and Achievements views, daily drill-down, links to topic exercises, six milestones, richer exercise and note search, and practice status filters. Analytics covers the last 70 saved submissions. Longer activity history and automatic evaluation of written explanations remain outside this release.
- Lint, TypeScript, production build, 119 unit tests and 29 Chrome flows passed. Verified mobile layouts, an edited DP table, prediction retries and award deduplication, a submission reflected in charts and milestones, and the independent practice boundary. Both language references passed all 240 cases each. Java mutation checks caught six broken implementations. New standalone Gym examples also matched the JavaScript references. The local two-browser account check passed, including prediction sync, concurrent edits, offline recovery, password reset and disposable account deletion. Hosted services remain unverified.

## V2 step 10 — Interactive advanced visualizations

- Connected four new visualizers to 11 guided Gym lessons. Binary trees support subtree edits, inorder traversal, height and path sums. Graphs support edge toggles, breadth-first search, components and dependency cycles. Target subsets shows the skip and take decision tree. DP covers edit distance with alignment reconstruction, minimum coins, nonadjacent rewards and climbing stairs.
- Added custom inputs, playback, clickable branches and cells, pseudocode, state snapshots and complexity explanations. Diagrams use bounded examples from reference logic. Edits are temporary and independent practice keeps its assistance restrictions. Queen placement retains its worked board example.
- Verified all 22 public examples for these lessons, including cases with missing children, empty prefixes and duplicate choices. Also checked 30 edit-distance alignments for consistent operation counts. Lint, TypeScript, production build, 114 unit tests and 25 Chrome flows passed, including all 11 modes at phone width with reduced motion.

## V2 step 9 — Advanced curriculum

- Added 20 exercises across Recursion and Backtracking, Trees, Heaps, Graphs, Greedy and Dynamic Programming. The app now covers 50 exercises in 11 topics. Original IDs, review schedules, drafts and award keys remain intact.
- Added six roadmap regions, 18 assessment questions, badges, worked examples with playback, guided recognition comparisons, progressive hints and both language references. The advanced map shares the original valley artwork. The tree and queen examples use diagrams. The other examples show changing values with narration.
- Updated input validation, sync and judge limits, Java trace previews for arrays, study plans, problem counts and the local database. The seed contains 50 problems, 100 public examples and 140 private cases. Private cases stay on the server. Local practice still uses public examples.
- Lint, TypeScript, production build, 102 unit tests, 22 Chrome flows and the isolated PostgreSQL checks passed. Both language references passed all 240 cases each. Checked mobile map navigation, the guided assistance boundary, independent submissions, bookmarks, revision and saved progress. Hosted services remain unverified.

## V2 step 8 — Foundations & Complexity Lab

- Added interactive Big O charts, loop-count diagrams, a reference versus copy experiment and a recursive call player with stack frames, code highlighting, saved Fibonacci answers, seeking and adjustable playback speed.
- Added four lesson checks and ten Complexity Rush snippets with separate time and space choices, explanations, saved completion and one-time practice credit. Explore, roadmap and dashboard link to the lab. The existing 30 coding exercises remain unchanged.
- Examples use illustrative operation counts, pseudocode and fixed algorithms. Recursion is bounded to inputs 0–8. Checked all trace inputs and loop counts, memory sharing, retry credit, navigation, quiz persistence and phone layouts. Lint, TypeScript, production build, 78 unit tests and 20 Chrome flows passed.

## V2 step 7 — Pattern Radar

- Built a searchable library of 20 patterns, 40 two-part recognition drills, three difficulty groups and mixed transfer practice. Added hints, comparison feedback, worked examples, graph diagrams, proof sketches, failure cases, complexity guidance and JavaScript templates.
- Each completed drill earns 10 practice XP once. First-pass misses and later successful retries persist through the existing event store. Drill progress stays separate from code mastery. All 30 Gym recognition prompts now have tailored comparisons.
- Checked phone and desktop layouts. Lint, TypeScript, production build, 73 unit tests and 17 Chrome flows passed. All 20 JavaScript templates ran against sample inputs in QuickJS. The diagrams use hand-authored examples. Templates are JavaScript only. Advanced concepts such as graph algorithms and dynamic programming have recognition exercises here, with the coding catalog still at 30 exercises.

## V2 step 6 — Smart Revision

- Added time-budgeted blank-editor sessions with next-exercise navigation, review dates, a seven-day forecast, searchable queues, bookmarks and focus topics. The existing spaced schedule and XP rules remain in place.
- Added a mistake notebook with automatic entries, reflections and recovery on independent passes. New miss and recovery timestamps survive history pruning. Legacy attempts are available only within saved history. Concurrent timestamp updates retain the latest value.
- Dashboard and revision cards now point to a personalized daily challenge. Opening it pins the selection for that local day. Challenge completion and notebook data use the existing practice snapshot.
- Checked desktop and phone layouts, session sequencing, daily persistence, weak-topic ranking, forecast, old and guided solves, note persistence and independent recovery. Practice recommendations rely on recorded submissions. No external scheduler or notifications were added. Lint, TypeScript, production build, 69 unit tests and 15 Chrome flows passed.

## V2 step 5 — Advanced Coding Gym

- Added a Debug tab for local Java and JavaScript. The browser instruments the current draft, streams bounded snapshots from the existing isolated runtimes and highlights the statement in Monaco. Replay includes variable changes, indexed arrays, stepping, scrubbing and speed controls. Custom and public inputs work without changing progress.
- Added three progressive hints in guided editors and a complexity panel with statement counts, frequently visited lines, loop depth and passing input comparisons. Independent practice excludes hints and reference costs.
- Replay uses recorded steps. It cannot pause a live VM or prove asymptotic complexity. Common statement blocks are supported, with partial coverage for advanced syntax and custom objects. Recordings are ephemeral and capped at 150 steps and ten variables per step.
- Verified all 30 reference solutions against their public cases in QuickJS and the local browser JVM with instrumentation. Checked Monaco highlighting and variable changes in both languages. Lint, TypeScript, production build, 64 unit tests and 13 Chrome flows passed.

## V2 step 4 — Mastery roadmap

- Added a branching map with original pixel art, animated routes, progress segments and five topic badges. Study plan preserves search and filters. All 30 exercises remain directly accessible.
- Added 15 assessment questions with feedback, links to targeted practice, retry and one-time practice XP. Dashboard recommendations prioritize overdue reviews. The Gym links back to the relevant topic.
- Independent repetition after at least seven days is recorded separately from the existing Day 7 metric. Earlier repetitions can be inferred only from retained review data or available history. Assessments run locally and do not grant server awards.
- Checked desktop and mobile layouts. Added tests for prerequisites, focus topics, due reviews, quiz scoring, independent solves, recall, reward persistence and direct practice. Lint, TypeScript, production build, 62 unit tests and 11 Chrome flows passed.

## V2 step 3 — Interactive visualizers

- Added five animated reference lessons with pointer and element movement, active ranges, a value-to-index map, a monotonic deque and bubble-sort bars. Each includes synchronized pseudocode, variables, custom input validation, playback controls and optional prediction questions.
- Embedded four players in the corresponding Coding Gym lessons. Bubble Sort is a standalone visual lesson. Memory, blank editor and revision modes keep assistance hidden. No new practice problem is counted.
- Checked outcomes against the relevant catalog fixtures and generated cases covering all 363 arrays of lengths 1–5 over −1, 0 and 1. Inspected desktop and mobile layouts. Chrome tested playback, movement, invalid input, keyboard shortcuts, reduced motion, prediction pauses and assistance boundaries. TypeScript, lint, production build, 57 unit tests and 9 browser flows passed.
- Visualizations model reference algorithms only. Custom arrays are limited to ten entries.

## V2 step 2 — Account persistence

- Running Supabase Auth v2.199.0, PostgREST 16.8, a separate PostgreSQL 17 cluster and a private SMTP capture service on loopback. The developer account mode is scoped to this Mac. Local registration auto-confirms email. It sends no external mail. Local identities will not automatically transfer to a hosted project.
- Upgraded registration, login, password recovery, session-specific logout, deletion, guest import and save feedback. Sync uses optimistic revision checks, a per-user browser outbox, retries after reconnection or reload, three-way merges and explicit conflict choices. Apply [002_sync.sql](supabase/migrations/002_sync.sql) to existing remote databases before updating.
- Ran npm run auth:check against the real local stack in two Chrome contexts including a mobile viewport. Verified registration, guest bookmark import, theme and profile transfer, concurrent edits, draft conflicts, retry after a dropped save, Monaco drafts, submissions, reviews, session isolation, reset using a locally captured recovery link, login with the new password and account deletion. The test only creates disposable identities. A 409 during concurrent saves initiates reconciliation. A final logout after deleting the identity can return user_not_found, and the browser session was confirmed cleared.
- Hosted multi-device sync, external email delivery and social OAuth remain unverified. Only loopback services were started. No cloud project was created. See README for the two startup commands, costs and hosted setup.

## V2 step 1 — Java and IDE reliability

- Installed a local development Java 23 compiler and JVM via TraceJVM 0.4.1. Run and Submit work in Chrome on loopback with no account. Local Java submissions use public cases and award practice credit only. Judge0 remains required for hosted verification and server XP.
- Added execution phases, a Stop button, execution timeout, compiler diagnostics mapped to editor lines, per-case expected and actual results, selectable examples and input validation. Both languages now report case counts. Fixed a validation issue that rejected commas in ordinary strings.
- Verified all 30 Java solutions against all 60 public cases in browser workers. The Monaco UI check covered compilation errors, wrong answers, an infinite loop, a runtime exception, a custom input, a correct submission and the revision queue. A concurrent production rebuild interrupted one dev-server check. A standalone rerun passed. The production regression suite and type, lint, build and audit checks passed.
- The local JVM is experimental and excluded from production. The compiler needs dynamic bindings, isolated from bytecode execution. The execution worker uses a local closure-based bridge adaptation. Review licensing, source distribution, browser compatibility and resource limits before any hosted rollout. See README for setup and test commands.
- No paid services or public deployment.

## Delivered

- Next.js App Router, TypeScript, Geist, JetBrains Mono, Lucide, CSS design tokens, responsive landing page with original summit artwork and an executable anonymous challenge. Deep Space, Arise Original and Minimal Light themes persist locally.
- Fifty original problems across 11 topics, from arrays to dynamic programming. Each has two examples, multiple private cases, pattern selection, ordered steps, reference code, a gap exercise, complexity guidance, a common trap, a simpler approach and two follow-ups. Both Java and JavaScript have runnable reference implementations.
- Seven Gym stages including keyboard step ordering, code-along, timed memory and blank editor. Five algorithms have interactive reference traces and the 20 advanced exercises have guided example playback. The daily challenge follows the review queue and pins the chosen exercise for the local day.
- Lazy self-hosted Monaco, language and font controls, adjustable panel sizes, focus mode, Run and Submit, custom inputs, result console, local drafts by exercise, stage and language, notes, bookmarks and history. Cmd/Ctrl+Enter runs, Shift adds submit. Cmd/Ctrl+S confirms autosave. Alt+T, F, H and V access tests, focus, hints and reference traces when available.
- Guest onboarding, focus topic and timeline scheduling, practice progress, ranks, daily streaks, revision intervals and day-seven recall. Review drafts are isolated from initial solutions. Personal tracking trusts the learner. Day-seven recall measures success in the 24-hour window starting 168 hours after a first pass. The denominator excludes open windows.
- Supabase account screens, password reset, social login, session checks, optional guest import, snapshot sync, private beta allowlist, practice export, account deletion and admin editing of existing problem text, explanations, traps and beta approvals. Provider setup is required.
- Server-only Judge0 adapter with per-account daily quotas, asynchronous polling, explicit outage states, private tests and a transactional verified award. Local JavaScript runs via QuickJS WASM. No user code is run on the Next.js server.
- See [planning](docs/PLAN.md), [setup and costs](README.md), [configuration](.env.example), [migration](supabase/migrations/001_beta.sql) and [seed](supabase/seed.sql).

## Verified locally

| Check | Result |
|---|---|
| TypeScript, ESLint, production Next.js build | Passed |
| Vitest | 102 passed including JavaScript references, simulated Auth and Judge0 responses, timing, reward and review behavior |
| Java 17 reference execution | 50 solutions passed 240 tests in total, including 140 private cases. Six intentionally wrong implementations detected |
| QuickJS reference execution | 50 solutions passed the same 240 tests |
| Chrome via Playwright | 22 flows passed including advanced topic progression, guided examples, recognition, lab and revision flows. Covered correct, wrong and nonterminating guest code, onboarding, reduced-motion preference, phone overflow, persistent theme, keyboard ordering, missing Java provider, Monaco reload, equivalent gap implementations and fresh reviews |
| Temporary PostgreSQL | Migration and seed passed. Confirmed quota exhaustion, one award for repeated passes and denial of direct authenticated access to private cases, reward edits and quota RPC |
| Browser inspection | Desktop, tablet and mobile landing layouts reviewed. Practice worker returned real results |
| npm audit --omit=dev | Zero reported vulnerabilities at test time. Dependency override pins DOMPurify. Review upstream Monaco bundled dependencies at each upgrade |

## Connected release gates

No hosted Supabase project or Judge0 credentials were configured. These checks remain open.

1. Apply migration and seed to a private staging project. Confirm registration, email verification, Google and GitHub callbacks, recovery, logout, session rotation, guest import, second-device sync, export and deletion with disposable accounts.
2. Verify admin and ordinary accounts against deployed RLS, invite removal, content edits and server authorization. Restrict identity creation through Supabase if desired. The static lessons and demo remain public.
3. Confirm Judge0 isolation, patched version, disabled networking, rate limits, retention, JVM settings, active language ID and cost. Exercise success, compile errors, incorrect results, output limits, timeouts and outages with real submissions. Verify private results stay redacted and a repeated pass awards once. Simulated test responses are confined to tests.
4. Verify commercial hosting terms, SMTP delivery and expense caps before any deployment. No hosted services, payments or public deployment were activated.

## Remaining work and trade-offs

- The beta uses a private JSONB study snapshot and normalized privileged records. Study saves compare revisions and reconcile changes. Remote edits appear on reload or during reconciliation. Avoid editing offline in multiple tabs of one browser, which share an outbox. Local history retains 70 attempts. A production migration should normalize high-write data and add per-minute abuse controls before scaling.
- The admin tool edits existing text and approves emails. Creating new exercise types, editing reference implementations, adding cases, revocation UI, imports, moderation and full administration are future work. The seed mirrors cases for inspection. The runtime uses the server catalog as its source of truth.
- Practice outcomes use public examples. Learners can consult other tabs and edit local data. Practice XP, code independence and recall are personal indicators. Only server-ledger awards are authoritative. Do not use practice totals for public rankings.
- The beta supports the core sequence. Larger lessons, automated animated traces for every structure, deeper adaptation, richer IDE settings, extended analytics, more pattern variations and complete editorial coverage remain. Java input uses a bounded text protocol. JS list helpers convert array inputs and outputs. The tests check output, not asymptotic performance or mutation constraints.
- Timed interview simulations are future scope. Code Reflex, C++, Python, further themes, full 500-problem curriculum, community infrastructure, battles, advanced reporting and subscriptions remain later milestones. No AI or paid API is required.
