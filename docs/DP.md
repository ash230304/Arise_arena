# Dynamic programming implementation log

The existing catch-all page validates routes before mounting Arena. Arena hydrates guest progress or the Supabase profile and owns conflict resolution. The Gym uses a local Monaco distribution, worker runtimes and an optional authenticated server judge tied to numeric catalog IDs. The advanced player already teaches four DP examples.

## Plan
1. Add a lazy route under Learn, a typed course and deterministic practice evidence within the existing profile.
2. Implement bounded state traces and reconstructible examples for the core patterns. Connect lessons to isolated coding practice.
3. Add advanced examples and compare implementations, reusing the engine.
4. Add advanced patterns with explicit assumptions and limits.
5. Build assessment, revision, interview and searchable reference surfaces.
6. Validate references, visualization, persistence, accessibility and production build. Record gaps here.

Local tests are public practice. Keep private judge cases and the verified ledger independent.

## Working local scope

The dashboard and playground live at `/learn/dynamic-programming` and `/learn/dynamic-programming/playground`. The Explore menu and Dynamic Programming visualizer link to the course. A shared playground URL carries only the problem ID, method and JSON arguments. The app rejects invalid argument shapes and applies the per-problem limits before tracing. The page falls back to a known example on a bad shared input.

The course contains 34 runnable problems covering all 21 module headings. Every included problem has its own contract, examples, Java reference, a bounded computation, state and transition checks, an editor and review evidence. This is a first release of the course. The full exercise inventory and some dedicated teaching interactions remain open.

| Module | Runnable problems | Next coverage |
| --- | --- | --- |
| 00 | Factorial | Enumerating paths and subsequences, recursive coin selection |
| 01 | Fibonacci, Climbing Stairs | Manual stack unwinding and proof drills |
| 02 | Frog Jump, House Robber | Variable jump distance, circular streets, decoding |
| 03 | Unique Paths with optional obstacles, Minimum Path Sum | Falling paths, triangles, maximal square, dungeon and bounded moves |
| 04 | Cherry Pickup II | Synchronized round trip, resource limits, multiple sequences |
| 05 | Subset Sum, Count Subsets, Equal Partition, Target Sum, 0/1 Knapsack | Minimum difference, counting partitions, last stone and two budgets |
| 06 | Unbounded Knapsack, Coin Change, Coin Combinations, Ordered Coin Sequences | Rod cutting and exact-fill variants |
| 07 | Longest Common Subsequence with reconstruction | Standalone substring, common supersequence, repeating subsequences |
| 08 | Longest Increasing Subsequence with reconstruction | Nondecreasing, counting, bitonic and envelope chains |
| 09 | Edit Distance | Wildcard versus regex, interleaving and word breaks |
| 10 | Palindromic Subsequence | Substring and partition variants |
| 11 | Trading with a Transaction Limit, Cooldown, Fee | Dedicated single-trade and unlimited optimizations. Currently use k=1, k=2 or fee=0 for those variants |
| 12 | Matrix Chain Multiplication, Burst Balloons | Stick cuts and boolean parenthesization |
| 13 | Weighted Job Scheduling | Limited events and tickets |
| 14 | Independent Tree Rewards on complete binary trees | Arbitrary topology, cameras and rerooting |
| 15 | Longest DAG Route from 0 with forward edges | Topological sorting, cycle detection, arbitrary source and shortest routes |
| 16 | Minimum Assignment | Traveling salesperson and subset packing |
| 17 | Counting without Seven | Digit sums over ranges, repeated digits and leading-zero flags |
| 18 | Take the Ends | Variable move counts and different win conditions |
| 19 | Probability of Heads | Expected values and absorbing states |
| 20 | Jump Game VI | Prefix sums, tiling profiles, optimal split bounds, hull and Fenwick tree prerequisites |

### Implemented

- [x] Lazy course entry and separate editor chunk, both inside Arena's existing authentication and beta boundary. No new package or AI service.
- [x] Connected map and list, progress, resume, diagnostic, question sets, recognition prompts, confidence, recommendations, review queues and an optional three-item quick review.
- [x] All 34 bounded traces. Table entries contain coordinates, value, calculation text, dependencies and chosen predecessors. Timeline positions count writes. The active cell is the next write. Earlier entries never change, so backward navigation reconstructs the exact prefix. The reference operations are separate from the learner’s code.
- [x] Call events, duplicate arguments, cache hits, collapsible branches and stack inspection for factorial, Fibonacci, stairs and both grid lessons. Grid calls visit the in-bounds square above first and then the square to the left. Cache keys include both coordinates. The minimum-cost trace uses infinity for unreachable states and returns −1 for an unreachable destination. Table and two-slot comparisons for Fibonacci and stairs.
- [x] Switch between reachability and counting with the same tiles, find distinct solutions by index, inspect zero multiplicity and step through the forward-scan bug. Equal partition and signed targets explain the transformed sum and reject infeasible totals.
- [x] Step through a price chart one day at a time. Buy, sell, hold, rest, undo and compare with optimal profit. Fee, cooldown and maximum sales determine legal moves. Compare quadratic and running-maximum trading solutions in Java.
- [x] Quiz checkpoints record the current question, previous selection and first-attempt status. Interviews preserve the original start time, prompt coverage and draft verdict across reloads. Both use versioned preferences within the account size limit.
- [x] Java and JavaScript practice through existing workers, custom tests, persistent drafts, previous submission, notes, public verdicts with up to six additional distinct generated inputs on submit, hints, eight-stage reveal, editor resizing and a separate optional private Java endpoint.
- [x] Authenticated snapshots use Arena’s existing prefs, notes, drafts and events under DP-specific keys. The guest path uses the existing arena storage. No DB migration required. DP practice does not create numeric Gym IDs or verified XP entries.
- [x] Progress evidence uses one event per problem and skill. A due independent pass advances the 1, 3, 7, 14, 30 day intervals. Assistance or a missed check resets the interval. Level five requires a due independent pass at least seven days after the first solo pass, plus state, recurrence, base, pattern and prediction evidence. The dashboard averages these levels. Study time is a visible, recently active 30-second sample. Practice independence is inferred from in-app activity.

### Partial

- [ ] The library covers the first examples of each module. Additional problems, the full 14-stage progression and all meaningful approach variants per problem remain incomplete. Java comparisons are available for a subset. Highlighting follows the reference pseudocode. It cannot identify the executing line in an arbitrary submission.
- [ ] The lab uses input caps instead of large-table virtualization. Advanced views include a CSS 3D stack and a 2D slice, a subset switchboard, probability intensities, movement choices, manual edits, trading and scheduling. Detailed transition animation, arbitrary tree and graph editing, binary-search probe playback, full per-variant state machines and animated reconstruction need more work.
- [ ] Practice includes recurrence blocks, table prediction, cache and storage reasoning, bug questions, pattern contrasts, manual optimization, coding and a mixed checkpoint with a fresh solution requirement. The boss reuses course questions and implementation contracts. Unique boss problems for each module, all requested achievements, a full decision tree and advanced filters are pending.
- [ ] Interview sessions select existing exercises with unseen ones preferred. Reports count submitted checks and prompts filled this session. No semantic grading or AI claims. Only the most recent report is stored. The timer is advisory. Lesson position, work and earned progress persist. Only one interview can be resumed. Reference playback and manual game moves reset when leaving the view.
- [ ] The code workspace uses a resizable two-panel layout with an embedded visualizer tab and console. Complete three-pane layout, detailed attempt archives, richer debugging and specialized line-by-line explanations are pending. Active account capacity is subject to the existing 2 MB snapshot limit.
- [ ] Automated phone-width, reduced-motion and keyboard checks cover representative flows. Manual screen-reader, high-contrast, low-end performance and full cross-browser audits remain pending.

### Infrastructure

- [ ] A live private judge run needs an authenticated profile, the quota RPC and a configured Judge0 endpoint. The local environment has no remote judge. The route creates ten generated cases per submission on the server and returns a private verdict, never the generated inputs or stdout. The existing server judge enforces resource and network limits. No new external service was contacted during tests.
- [ ] Local Java is available only on the configured development host. JavaScript remains available in the production browser. Python and C++ do not have execution infrastructure here.
- [ ] Public deployment remains pending.

## Continuation order

1. Implement round-trip Cherry Pickup in `lib/dp/course.ts`, `engine.ts` and `generate.ts`. Use simultaneous walkers indexed by step and two row positions, enforce walls, count shared squares once and compare all pairs of paths for boards through 4×4. Reuse the layer controls and add synchronized manual moves.
2. Add minimum partition difference, Last Stone Weight II and counting partitions with a specified difference to the subset lab. Cross-check all short inputs with bitmask enumeration. Add separate single-trade and unlimited Java comparisons and derive why the running minimum and greedy methods work.
3. Add dedicated boss contracts with fresh checks, diagnostic follow-ups, additional approach comparisons and the remaining variants in the table. Increase editor and accessibility coverage. Test private grading with disposable accounts in a configured environment. Keep the verified ledger independent unless a migration explicitly registers new exercises.

## Verification commands

Run `npx tsc --noEmit`, `npm run lint`, `npm test`, `node scripts/check-dp.ts`, `npm run check`, `bash tests/db.sh`, `npm run build` and `npm run e2e`. The Java reference checker compiles only authored reference methods and tests their answers against typed traces on example and seeded generated inputs. It never compiles student drafts on the host. With the development server and local account stack running, `npm run auth:check` tests account synchronization and a separate guest context.

With local Java installed and the development server on port 3177, run `node scripts/check-dp-ui.mjs` to check each default playground for browser errors and submit four Java references through Monaco. The tests use disposable browser contexts. Set `ARENA_URL` to target another local development port.

The unit suite enumerates all 3×3 wall layouts for both grid recurrences, arrays of up to four values from {0,1,2} for selection and signed assignments, and two-price histories through eight days for trading. It also checks seeded inputs, the size and dependency order of default traces, the revision schedule, invalid inputs and the optional judge boundary. The browser suite includes loading every default problem at 360 pixels wide, manual trades, switching subset objectives, inspecting cache hits, submitting code and resuming saved sessions.
