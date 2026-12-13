# Arise Arena • Private beta design record

## 1. Product requirements
Serve 5–10 learners. A visitor must complete a real exercise before signup, choose a plan, recognize a pattern, assemble logic, implement with diminishing help and return to a fresh editor. Measure the proportion of problems independently re-solved on day seven among those old enough to review. Keep verified submissions separate from self-directed progress. No payment, external publishing, AI or public ranking.

## 2. Technical architecture
Next App Router serves the catalog and route-specific training views. Local storage supports guests. Supabase Auth issues bearer tokens. Server routes verify identity and allowlist membership before privileged operations. Save private study state per account. Judge0 receives Java source plus isolated input under CPU, memory and network limits. Compare results inside the trusted API. Never execute learner code on the web host. Use QuickJS WASM with no host bindings in a disposable worker for instant practice.

## 3. Database schema
auth.users → profiles (one per user) → private study snapshot, submissions, immutable XP ledger and per-day usage counters. Topics → problems → examples, tests, hints and solutions. Separate approved addresses and admin membership. Deny direct writes to privileged rows. Deduplicate rewards by learner and event. Extend with normalized curriculum, review, community and billing tables as each feature becomes active.

## 4. Design system
Deep Space uses a dark ink background, lavender accents and original pixel-art summit. Arise Original pairs navy and orange. Minimal Light uses paper and deep violet. Geist for navigation and headings, JetBrains Mono for source. 8px rhythm, visible focus, text feedback, reduced motion, single column on phones.

## 5. Component architecture
Shared shell → landing demo, plan form, dashboard, filterable curriculum, review queue, gym, account and admin. Gym owns stage selection. Editor loads on demand and keeps drafts per stage. Shared pure functions drive scheduling, mastery, cases and source assembly.

## 6. Educational content schema
Stable slug, ordered topic, difficulty, task, bounded input contract, examples, pattern, invariant, trap, ordered steps, complexity, Java method with a marked reasoning gap and separate private tests. Serialize lists and arrays consistently. Require executable reference validation before release.

## 7. Roadmap
Validate an array exercise first. Expand to ten array, five string, five list, five stack/queue and five search/sort tasks. Gate release on hosted authorization and execution checks. Subsequent milestones target 100, 250 and 500 problems with reflex training, interviews and eventually opt-in subscriptions.

## 8. Testing strategy
Compile only reviewed repository references in an offline QA script. Check examples, private cases and mutations. Test schedule and duplicate rewards, forged access, provider outage, draft restoration and keyboard/mobile paths. Run lint, type checks, production build and Chromium. Record unverified dependencies explicitly.

## 9. Cost assessment
Local guest practice costs ₹0 in provider fees. Supabase Free lists 500 MB database and 50,000 MAU (https://supabase.com/pricing). Vercel Hobby is restricted to personal noncommercial use (https://vercel.com/docs/plans/hobby). Budget separately for commercial hosting, SMTP, domain, database growth and isolated execution. Judge0 CE software does not include free hosting. At 10 learners × 10 requests/day × 30 days budget 3,000 execution jobs/month if batching tests. Recheck quotas and terms before launch. No free hosted execution assumed.
