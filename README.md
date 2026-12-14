# Arise Arena

A Next.js private-beta training app for turning an explained algorithm into an independent implementation. Start at [the demo](http://localhost:3000/#demo), or open [the first exercise](http://localhost:3000/coding-gym/largest-element). See [the design record](docs/PLAN.md) and [the verification report](PROGRESS.md).

## Public checkout

Use Node.js 26 and run `npm ci`, `npm run seed` and `npm run dev`. The install script creates an empty server-only case list if missing. The seed command generates `supabase/seed.sql` from the available cases. Guest practice works with the public examples. Verified submissions require the private case file and a configured judge. Keep `lib/private.ts`, generated SQL, account data and environment secrets outside Git. The full test counts in the release report refer to the maintainer workspace.

## Dynamic programming course

Open [Master Dynamic Programming](http://127.0.0.1:3177/learn/dynamic-programming) from Explore → DP Lab. Try the [Fibonacci cache walkthrough](http://127.0.0.1:3177/learn/dynamic-programming/playground?problem=fib&method=Memoization) or [two-robot grid](http://127.0.0.1:3177/learn/dynamic-programming/playground?problem=cherry). The lab has 34 practice contracts separate from the 50 Gym problems. Explore [zero and duplicate tiles](http://127.0.0.1:3177/learn/dynamic-programming/playground?problem=count-subsets), [grid cache hits](http://127.0.0.1:3177/learn/dynamic-programming/playground?problem=path-cost&method=Memoization) and [trading with a cooldown](http://127.0.0.1:3177/learn/dynamic-programming/playground?problem=cooldown). See [coverage, limitations and verification](docs/DP.md).

## Summit Sprint

Open [Summit Sprint](http://127.0.0.1:3177/sprint) on the local development server or follow the card on Home or Dashboard. Choose three or five stops and an optional opening topic. Tick **Start with shuffled pseudocode** for a reconstruction puzzle. Each of the 11 topics has both a hands-on board and a code-ordering puzzle.

- Choose tiles in sequence with a pointer, touch, Enter or Space. Select a chosen tile again to remove it, or use Undo. Check moves preserves the valid beginning of a mistaken sequence. Use Hint to unlock a worked solution. Replay moves highlights a completed sequence.
- The active sprint, partial answer, assistance level and weekly goal use the existing guest or account progress store. Change trail asks before discarding the current run. The recap links each puzzle to a Gym exercise.
- A finished sprint counts toward a flexible rolling seven-day target. Solving at least one puzzle without revealing its answer earns 10 practice XP once per local day. Hints are allowed. A worked example alone earns no XP. These results do not award coding solves, verified XP or topic badges.
- [Analytics](http://127.0.0.1:3177/analytics) shows scheduled returns separately from coding submissions. An assisted attempt schedules the next calendar day. Independent reviews progress through two, four, seven and fourteen days. Early repetitions cannot increase the interval. Suggested stops prioritize due material, linked exercise mistakes and the selected weakness. A manually chosen opener takes precedence.

See [learning research and evaluation plan](docs/LEARNING-RESEARCH.md) for source links, design choices and limits.

## Predict before you code

Start with [Largest Element](http://127.0.0.1:3177/coding-gym/largest-element#predict) or [Edit Distance](http://127.0.0.1:3177/visualizer/dynamic-programming#predict). Open the practice card in Understand or a reference visualizer. Predict what happens, spot the faulty change, then explain why a safer approach works. The player pauses at a decision and reveals the result after the first choice. Lessons without a matching player use a separate example.

The two multiple-choice answers determine the score. The explanation is temporary and self-reviewed against a model answer. A first perfect score earns five practice XP per lesson across 50 Gym exercises and standalone Bubble Sort. Completed rounds update the dashboard retry list independently of coding submissions, topic mastery and revision schedules.

## Finding the next exercise

- [Dashboard](http://127.0.0.1:3177/dashboard) links to the next prediction check and lists misses first.
- [Coding Gym](http://127.0.0.1:3177/coding-gym) supports search by title, pattern, topic and exercise ID. Filter by progress, bookmarked problems, missed predictions or due reviews. The Notes page also searches personal note text.
- [Analytics](http://127.0.0.1:3177/analytics) shows 7, 14 or 30 local days of activity within the most recent 70 submissions. Select a bar for the day's attempts. Topic progress uses all saved reviews.
- [Achievements](http://127.0.0.1:3177/achievements) shows six milestones and the 11 topic badges. Select a card to practice its requirement. Streaks use dates represented in saved history and events.

## Advanced curriculum

Use [Advanced topics](http://localhost:3000/roadmap?topic=5) for the second chapter. Clearing Searching and Sorting opens Recursion and Backtracking. From there, Trees leads to Heaps and Graphs. Heaps leads to Greedy. Clear both Graphs and Greedy to open Dynamic Programming. Any exercise can be practiced directly. A topic can also be opened through the profile focus setting.

| Topic | Start here | Progression |
| --- | --- | --- |
| Recursion and Backtracking | [Recursive Digit Sum](http://localhost:3000/coding-gym/recursive-digit-sum) | Shrinking inputs, powers, subset choices, queen placements |
| Trees | [Binary Tree Height](http://localhost:3000/coding-gym/binary-tree-height) | Subtree heights, inorder traversal, root-to-leaf targets |
| Heaps | [Kth Largest Score](http://localhost:3000/coding-gym/kth-largest-score) | Bounded heaps, minimum-cost merges, in-place heap sort |
| Graphs | [Count Connected Groups](http://localhost:3000/coding-gym/count-connected-groups) | Components, shortest hop counts, dependency cycles |
| Greedy | [Match Available Seats](http://localhost:3000/coding-gym/match-available-seats) | Exchange arguments, reachable prefixes, interval scheduling |
| Dynamic Programming | [Climb the Staircase](http://localhost:3000/coding-gym/climb-the-staircase) | Rolling states, nonadjacent choices, coin change, edit distance |

Each exercise has a guided first-example animation, recognition comparisons, Java and JavaScript references, public examples, private test cases and revision support. Use the Trace tab in guided editors to replay the example. Debug records the current draft instead. Each topic has its own three-question assessment and badge.

Trees use zero-based array slots with −1 for missing nodes. Graphs use square adjacency matrices flattened in row order. The individual prompts and custom input validators describe size and value limits. The first 30 IDs are unchanged. Reapply the additive `supabase/seed.sql` to an existing database to register the new content for admin editing and verified judging.

## Foundations & Complexity Lab

Start at [Foundations Lab](http://localhost:3000/foundations) from Explore, the dashboard or the roadmap. The four lessons are available in any order.

- Big O compares six example growth functions using linear and logarithmic chart scales. The values illustrate work counts, not elapsed time. Double the input size to compare growth.
- [Loop math](http://localhost:3000/foundations/math) shows exact iteration counts for distinct pairs, shared pointers and halving.
- [Memory](http://localhost:3000/foundations/memory) compares a shared reference with a shallow copy. Choose an array slot and value to see which writes are visible.
- [Recursion](http://localhost:3000/foundations/recursion) traces sum, Fibonacci and memoized Fibonacci with inputs 0–8. Step through the live stack, jump to a return or play the trace. Compare total calls with peak simultaneous frames.
- [Complexity Rush](http://localhost:3000/foundations/rush) has ten pseudocode challenges. Predict both time and auxiliary space and check the explanation. Each challenge and each of the four lesson checks earns 10 practice XP once. The lab does not change coding mastery or review schedules.

## Pattern Radar

Open [Pattern Radar](http://localhost:3000/pattern-radar) or select it on the dashboard. Choose Foundations for a first pass, Core techniques for practice, Advanced for deeper reasoning or Mixed variations for a different context. The default sequence continues from unfinished challenges.

- Each of 20 patterns has a recognition problem, a transfer problem and a distinct reasoning check for each. The trainer offers an optional clue and explains each alternative. Both questions must be answered correctly to earn the one-time 10 practice XP for a challenge. Recognition does not count as an independent coding solve.
- Revisit misses in Review mistakes. Completing an already solved challenge without another miss clears it from the queue. Saved first-pass results stay intact.
- Search the Pattern library to explore worked examples, proof ideas, counterexamples, interview explanations, costs and JavaScript templates. The animated examples step through selected states. They use fixed inputs. The graph diagrams show distances, remaining prerequisites or component representatives depending on the lesson.
- Gym problems opens the 50 coding exercises at the recognition stage. Each exercise now has two tailored alternatives. Advanced topics in the library do not all have dedicated coding exercises yet.

## Smart Revision

Open [Smart Revision](http://localhost:3000/revision) to start a blank-editor session. The planner fits exercises into the minutes set in your profile, allowing at least one ready exercise. It takes overdue reviews first, then open mistakes and guided solves. The seven-day forecast groups future reviews by local calendar date. Early practice keeps the existing due time.

- Passing a scheduled review advances through 1, 2, 4, 7, 16 and 30 days. A guided pass, a solve over 30 minutes or two preceding failures on the same problem restarts the interval at one day.
- The [mistake notebook](http://localhost:3000/revision#mistakes) groups failed submissions by exercise. Save a reflection and pass in the blank editor to resolve it. A later failure reopens it. The latest recorded failure and recovery times survive history pruning. Full code and diagnostics depend on the latest 70 submissions. Errors that prevent a submission verdict and practice-only Run actions do not enter the notebook.
- Focus topics prioritize unresolved mistakes and guided-only solves, then recent errors from up to five submissions per exercise in the last 30 days. This is a practice recommendation based on available history.
- The [daily challenge](http://localhost:3000/daily-challenge) takes the first ready exercise or rotates through suitable new problems, preferring your focus area. If all are solved, it uses the earliest scheduled review. Opening a challenge pins it for that local day. A pass uses the existing practice awards without a daily XP bonus.

## Debugging a draft

In [the playground](http://127.0.0.1:3177/playground) or any Gym editor, select Debug and Start dry run. Choose a public case or enter a custom tuple in Tests first. JavaScript uses QuickJS and Java requires the local Java runtime. The debugger never sends an instrumented draft to Judge0 or awards XP.

- The highlighted statement is about to run. Step forward to inspect its effects or replay at 0.5× to 4×. Editing, switching tabs or changing languages discards the recording. The controls navigate captured steps, without suspending the underlying VM.
- Expand Complexity to inspect statement counts and jump to frequently visited lines. Run different cases in the same Debug tab to compare passing samples. Counts exclude library internals and individual loop condition evaluations. Guided levels include the reference complexity and three progressive hints.
- The tracer covers common function blocks, declarations, branches and loops. Complex syntax, callbacks, destructuring, custom object serialization and uninitialized Java locals may produce missing or altered observations. Use Run to verify the original draft. Capture stops at 150 steps, with up to ten tracked bindings and shortened value previews.

Run `npm run java:check -- --debug` with local Java enabled to exercise all instrumented Java references in Chrome. Run `npm run assets` after changing the QuickJS worker.

## Mastery roadmap

Open [the skill map](http://localhost:3000/roadmap) to follow 11 topics across two chapters. Select Study plan for search and filters. You can practice any of the 50 exercises directly. A selected focus topic or a previous solve also opens that topic on the map.

- Clear a checkpoint with two distinct solves including one in the blank editor, or get all three assessment questions right. Each first perfect assessment earns 30 practice XP.
- Earn a badge with a perfect assessment and at least one independent solve in that topic.
- Master a topic by passing the assessment, solving every exercise independently and repeating at least one independently seven or more days after its first solve. The dashboard’s separate Day 7 metric still uses its narrower 24-hour window.

These are personal practice indicators. Assessment answers are checked locally and do not grant verified XP.

## Run locally

Use a recent Node.js 24 LTS or newer with built-in TypeScript stripping, npm and a modern browser. Development here used Node 26.13.1. Java 17 and PostgreSQL CLI tools are only needed for offline QA. Run from the project root.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The postinstall script creates the WebP illustration, copies Monaco locally and bundles the QuickJS worker. Run `npm run assets` if dependency scripts were disabled. The browser needs WebAssembly and workers. No hosted accounts or AI keys are required for guest practice.

Try **Reverse an Array**. In the demo, replace the three underscores with `left < right`. In the full Gym, Java is the default language. JavaScript works locally out of the box. For local Java follow the setup below. Memory uses the language selected in the preceding editor. The playground starts with the array reversal exercise in JavaScript.

## Interactive algorithm visualizer

In the [Two pointers lab](http://127.0.0.1:3177/visualizer/reverse-array?lesson=pointers), drag opposite ends together or select both tiles to reverse the array. In the [Search lab](http://127.0.0.1:3177/visualizer/binary-search?lesson=search), choose the lower midpoint and decide which half can still contain the target. Both support custom input, undo and restart. Switch back to Guided replay to review the code.

Open the [Sum lab](http://127.0.0.1:3177/visualizer/sliding-window?lesson=sum) or [Maximum lab](http://127.0.0.1:3177/visualizer/sliding-window?lesson=maximum). Drag the window, use the arrow keys or predict the next result to move forward. Edit input changes the array and window size across both labs and the guided replay. Switching labs starts at the first window. Predictions are temporary practice and award no XP.

Open [the visualizer](http://127.0.0.1:3177/visualizer) from Explore or the dashboard. The five array routes are /visualizer/reverse-array, /visualizer/binary-search, /visualizer/two-sum, /visualizer/bubble-sort and /visualizer/sliding-window. Select Edit input for 1–10 integers in the range −99 to 99. Binary Search requires strictly increasing values. Sliding Window shows the maximum in each group of k adjacent items.

Play or pause, step forward or back, drag the timeline, reset, switch between 0.5× and 2×, or expand the player. Focus the player and use Space or the arrow keys. Escape leaves fullscreen. Enable Predict next to pause before decisions. The animations respect reduced-motion settings.

Reverse an Array, Binary Search, Two Sum and Sliding Window Maximum have embedded reference players in Understand and guided coding. Use Alt+V from Fill gaps or Code along. Bubble Sort has a standalone lesson with comparison practice. The traces come from reference algorithms in lib/traces.ts and do not execute student code or require external services.

### Advanced visualizers

Practice [tree BFS](http://127.0.0.1:3177/visualizer/binary-tree?lesson=bfs) and [graph DFS](http://127.0.0.1:3177/visualizer/graph-traversal?lesson=dfs). Both boards offer both methods. Edit nodes or edges in Guided replay, then switch to a lab. Drag nodes to change their layout and select nodes to visit them. Trees use left-first order by slot, even after dragging. Graphs visit reachable vertices from the chosen start, checking neighbors in ascending order. The final comparison shows both orders. Layout and practice progress reset when switching labs.

Use [Binary Trees](http://127.0.0.1:3177/visualizer/binary-tree) to add nodes or remove subtrees, then trace inorder traversal, height or a root-to-leaf sum. In [Graphs](http://127.0.0.1:3177/visualizer/graph-traversal), select two vertices to toggle an edge. Choose BFS for directed hops, connected components for undirected groups or Kahn’s algorithm for cycle detection.

[Backtracking](http://127.0.0.1:3177/visualizer/backtracking) shows each skip and take decision for target subsets. Click a sum to inspect its branch. [Dynamic Programming](http://127.0.0.1:3177/visualizer/dynamic-programming) covers edit distance, minimum coins, nonadjacent rewards and climbing stairs. Select a cell to see the inputs to its recurrence. Edit distance also traces one optimal alignment.

The four players support timeline scrubbing, variable speed, keyboard playback, step explanations and highlighted pseudocode. Edit input takes comma-separated numbers or plain text. Diagram limits include 15 tree slots, seven graph vertices, four subset items and eight characters per string. Use the Gym for larger cases. Edits are local to the open walkthrough. These reference traces are available in guided practice and hidden in independent and revision stages.

## Browser Java for local development

This workspace already has the Java runtime installed. On a clean checkout run the following after npm ci with Node 24+.

```sh
npm run java:setup
npm run dev -- --hostname 127.0.0.1 --port 3177
```

Open [Reverse an Array](http://127.0.0.1:3177/problems/reverse-an-array) in a modern WebAssembly GC browser. Select Java. Write the static method inside the editor. The harness supplies Main, java.util.*, java.io.* and Node for linked lists. Use Run for public examples or a custom case. Submit uses both public examples even when custom input is selected. In local mode it saves practice history, schedules reviews and awards only practice credit. Verified private cases require selecting Judge0 when connected and signing in.

The setup downloads the pinned TraceJVM 0.4.1 npm tarball, checks SHA-512, and extracts the browser release without running package code. Files live in .arena-jvm, outside public and excluded from Git and Next production tracing. Allow about 125 MB of disk space. Worker assets load on demand. A fresh compiler and runner cost several seconds per run. The displayed execution time excludes initialization and compilation. Local Java has no API fees.

The compiler uses TeaVM with dynamic JavaScript bindings in a dedicated worker. The JVM runs bytecode in a separate WebAssembly worker that forbids dynamic JavaScript compilation. scripts/jvm-bindings.mjs adapts the pinned Java bridge to use closures. Neither worker is granted host ports. Java gets a 64 MiB JVM heap and a four-second execution watchdog. Browser/worker overhead is additional. The Stop button terminates the active workers. This is an experimental developer feature tested in Chrome, with a limited Java 23 class library. Keep confidential data out of code submitted to any remote service.

The local asset route is disabled in production. Keep development bound to loopback. TraceJVM is AGPL-3.0-only with separate third-party notices under .arena-jvm/0.4.1. Review the license, corresponding-source requirements, local bridge modifications and security before any distribution or hosted use. Use the external judge for the hosted beta.

With the dev server running at the address above, use `npm run java:check` for the 50 Java solutions in Chrome and `npm run java:ui` for the Monaco flow. Set ARENA_URL to change the test origin. Browser tests only receive public inputs.

## Local accounts on Apple Silicon

This workspace is configured for local development at [127.0.0.1:3177](http://127.0.0.1:3177/register). The database, identity service and mail all stay on this Mac. Use a unique test password. No hosted account or paid service is created. Sign in with the same practice email in a second browser on this Mac to continue training. Local identities do not automatically move to a hosted project.

On a fresh Apple Silicon Mac with Node 24+, npm dependencies and PostgreSQL 17 tools on PATH, run `npm run auth:install` once. This downloads the [Supabase Auth binary](https://github.com/supabase/auth/releases/tag/v2.199.0) and [PostgREST binary](https://github.com/PostgREST/postgrest/releases/tag/v16.8) with pinned SHA-256 checks. Restart the two services in separate terminals after a reboot.

```sh
# Terminal one
npm run auth:local
# Terminal two
npm run dev -- --hostname 127.0.0.1 --port 3177
```

Keep both processes running. The account helper starts its own SCRAM-protected PostgreSQL cluster, migrates and seeds it, and listens only on loopback ports 54381–54385. It writes .env.development.local and stores keys, account data, mail and binaries under .arena-auth. Both paths are private, ignored by Git and must stay out of uploads. Stop the helper with Ctrl+C. The database persists after shutdown. This is for single-user development on a trusted Mac. It automatically confirms local email addresses and does not establish ownership of an email inbox.

A forgotten password generates a private .eml file in .arena-auth/mail. Open the newest message locally and use its recovery link on the same Mac. Treat the file like a password and discard after use. Outbound mail and third-party OAuth are disabled in this setup. Run `npm run auth:check` against the running local stack to test with a disposable account in two isolated Chrome contexts.

When switching to a hosted development project, stop the local helper, move the generated .env.development.local outside the project and use .env.local. The hosted build uses the configured production environment and never starts the local stack.

## Configuration

Copy `.env.example` to `.env.local` only for connected services. Keep secrets out of source control and client variables. Restart Next after changing configuration. Rebuild when public variables change.

| Setting | Purpose |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Browser publishable key |
| SUPABASE_SERVICE_ROLE_KEY | Backend secret for database access and account deletion |
| NEXT_PUBLIC_PRIVATE_BETA | Set true to require a verified allowlisted email or administrator for training routes and protected services |
| NEXT_PUBLIC_WHATSAPP_URL | Optional genuine community invitation URL |
| JUDGE0_URL | Private HTTPS Judge0 CE base URL without /submissions |
| JUDGE0_TOKEN | Optional provider X-Auth-Token, server only |
| JUDGE0_JAVA_ID | Active Java runtime ID on your instance. Confirm before using the default 62 |
| JUDGE_DAILY_LIMIT | Requests per signed-in learner per UTC day. Default 10, including Run, Submit and failed provider requests |

### Accounts and private beta

1. On an authorized Supabase project run [001_beta.sql](supabase/migrations/001_beta.sql) once, then [002_sync.sql](supabase/migrations/002_sync.sql), then the locally generated `supabase/seed.sql` in the SQL editor. For existing beta projects apply only 002_sync.sql before updating the app. The migration expects Supabase roles and auth.users. Regenerate the seed with `npm run seed`. Seed inserts preserve existing edits. Source changes to cases require updating the deployed server bundle as well.
2. Enable email sign-in and set the Site URL and allowed redirect URLs for /dashboard, /reset-password and /onboarding on your development and production origins. Configure verification email delivery. Configure [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and [GitHub](https://supabase.com/docs/guides/auth/social-login/auth-github) credentials and callbacks in Supabase for social login. Review [password recovery](https://supabase.com/docs/guides/auth/passwords) and email rate limits before inviting users.
3. Bootstrap access with SQL, replacing both sample values. Use an existing verified auth UUID for the administrator.

```sql
insert into public.beta_invites(email) values ('learner@example.org');
insert into public.admins(user_id) values ('00000000-0000-0000-0000-000000000001');
```

4. Sign in and open /admin to edit existing lesson prompts, observations and traps or approve emails. Remove access by deleting the corresponding invite or admin row. The beta gate restricts service access after authentication. To prevent identity creation itself, also disable open signups and invite accounts via Supabase. The landing demo and bundled educational content are public. Never embed restricted content in the client.
5. Choose Import guest progress after signing in on the original browser. Existing account content takes priority for overlapping guest entries. The personal snapshot syncs after 650 ms of inactivity and retries pending changes on reload or reconnection. The server checks a revision number on every save. Separate changes merge automatically. For overlapping edits choose the browser or saved version. Reload a second device to fetch recent changes. Wait for the sync indicator before closing or switching tabs. Settings exports local learning data. It excludes the private execution ledger. Delete account removes the Supabase identity and cascades through linked records. Device copies on other browsers and email allowlist entries require separate cleanup.

The browser presents a bearer token. Each protected handler calls [getUser](https://supabase.com/docs/reference/javascript/auth-getuser), then derives the learner ID and role on the server. All beta tables use [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) with no client grants. Treat the practice snapshot, including practice XP, as user-authored. Authoritative Java awards and submissions are separate server records. A first verified pass earns 15 XP per problem. Self-reported independence is never used to increase this balance.

### Judge

Supply a patched, isolated [Judge0 CE instance](https://ce.judge0.com/) configured for asynchronous submissions. Confirm supported languages, JVM memory headroom, filesystem isolation, worker isolation, no outbound network, retention policy and provider cost first. Do not point this at a public demo service. The adapter posts one job with all inputs, restricts CPU to 3 s, wall time to 7 s, files to 1024 KB and memory to 512000 KB, disables network and polls for completion. JVM flags may need adjustment on the provider. Provider-side limits and isolation are essential. Source and input leave this app for the configured provider. No execution occurs on the Next.js host.

Run checks examples or a single custom tuple such as `[[[2,7,11,15],9],[0,1]]` for Two Sum. Submit ignores custom inputs. The Java harness passes comma-delimited arrays and pipe-separated arguments. Avoid pipes in all strings and commas within individual elements of string arrays. Use single-line printable ASCII. Prefix words should be nonempty. The judge compares exact return values, so remove debug output. Hidden expected answers stay on the server. Limit access to this repository because it contains the seed and private tests. Correctness checks cannot prove that a learner used the requested algorithm.

Local JavaScript uses a separate QuickJS WASM context per example, 16 MiB heap and 400 ms interrupt deadline per case, with a 3 s outer worker termination. No network or filesystem functions are exposed inside QuickJS. Local submissions check public examples only and are never verified. The QA script compiles only trusted repository references and authored mutations. Never feed it learner source.

## Quality checks

```sh
npx tsc --noEmit
npm run lint
npm test
npm run check
bash tests/db.sh
npm run build
npm run e2e
npm audit --omit=dev
```

Run tests with the example environment defaults and no provider keys. The database test starts an isolated Unix-socket PostgreSQL cluster with simulated Supabase roles and drops that temporary cluster on exit. Use a non-root account with initdb, pg_ctl and psql on PATH. Playwright uses installed Google Chrome and starts the production build on loopback port 3190. Unit tests substitute provider responses. No mock judge is available to end users.

## Deployment and budget

No deployment is performed by these instructions. For an authorized release, use a compatible Node host with HTTPS and a 30-second request budget. Set production environment variables before building, run the migration and seed, run `npm ci`, `npm run build` and `npm start`, then execute the connected release checks in PROGRESS.md. Vercel can use the package build script with the Next.js preset. Configure provider spending alerts and restrict registration before exposing execution. Recheck [Vercel use restrictions](https://vercel.com/docs/plans/hobby), [Supabase quotas](https://supabase.com/pricing) and judge terms at deployment. Local practice has ₹0 monthly service fees. Free capacity for cloud Java is unconfirmed. Hosting, SMTP, compute, storage, backups, bandwidth, and a domain can exceed the ₹500 target. No payment processing or paid services are active.
