# Designing Summit Sprint for sustained learning

December 13, 2026

## What to optimize

A successful visit ends with a learner able to do something they found difficult earlier. The strongest test comes later, when they can recover the idea on a fresh input and implement it without hints. Time on site and repeat clicks alone cannot answer that question.

## Evidence and product decisions

| Evidence | Decision in Arise Arena | Limits |
| --- | --- | --- |
| [Agarwal, Nunes and Blunt reviewed retrieval practice in classrooms](https://pdf.poojaagarwal.com/Agarwal_etal_2021_EDPR.pdf). Benefits appeared across many settings. | Ask for a sequence of moves before showing the answer. On a miss, preserve the correct prefix, identify the first incorrect position and offer a clue. | This interaction tests reconstruction and recognition. Writing code from scratch remains a separate skill. |
| [Cepeda and colleagues synthesized distributed practice studies](https://pubmed.ncbi.nlm.nih.gov/16719566/). Timing matters for later retrieval. | Return assisted puzzles the next day. Increase the scheduled gap after independent success. Exclude early repetitions from the recall score. | The research covers verbal memory. The 1, 2, 4, 7 and 14 day schedule is a product choice to test. |
| [An IES-funded randomized trial tested interleaving in school mathematics](https://nces.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice). Learners practiced selecting the relevant strategy across different problem types. | A sprint mixes three or five distinct topics. Topics needing another attempt get priority. | This is indirect evidence for programming. A user can choose the first topic and practice a single subject in the Gym. |
| [Research on adaptive Parsons problems](https://web.eecs.umich.edu/~xwanghci/papers/ICER22.pdf) explored how ordering code fragments can support novice programmers who get stuck. | Shuffle pseudocode lines, allow undo, show the assembled algorithm, and connect it to the relevant coding exercise. | The study was exploratory and small. Arranging fragments earns no coding mastery credit. |
| [Bureau and colleagues studied predictors of autonomous learning motivation](https://pmc.ncbi.nlm.nih.gov/articles/PMC8935530/). Competence and autonomy were relevant across many studies. | Let the learner choose length, starting topic, format and weekly goal. Make hints available without losing prior progress. | These associations support a design hypothesis. They do not establish an optimal weekly goal. |
| [Sailer and Homner reviewed game elements in learning](https://link.springer.com/article/10.1007/s10648-019-09498-w). Outcomes varied across contexts and implementations. | Animate the climber when a checkpoint is reached, show an explicit ending and cap practice XP at 10 per day for sprints. | The trail is feedback. Its effect on voluntary return and learning needs evaluation. |

## How the learning signals work

A completed stop is marked independent, with hint, corrected or worked example. An answer shown by the app never counts as an independent solve. The scheduler uses local calendar days. A first independent attempt schedules two days out. Later independent reviews advance through four, seven and fourteen days. Assistance schedules the next day. An early independent repeat cannot promote the interval.

Analytics keeps the latest eight scheduled review outcomes per puzzle format and topic. The independent review measure counts first-try unassisted successes over those recorded reviews. If there have been no scheduled returns, the measure is unavailable. It is distinct from the Gym's blank-editor coding record.

## What to evaluate with learners

1. Give a new learner a tree puzzle. Observe whether they can identify the next move, undo an error, read feedback and explain why the parent comes between the two subtrees.
2. Return on a later day. Ask them to traverse a tree with different values and then implement the algorithm in a blank editor. Record independent success separately from an assisted correction.
3. Compare a mixed sprint with a single-topic practice session of similar duration. Use unseen inputs and a delayed coding task. Ask learners where the session became confusing and whether the stopping point felt natural.
4. Check that the interface remains usable with a keyboard, reduced motion, small screens and all three themes. Watch for excessive scrolling between code choices and the answer.

No learner study was conducted for this release. The app uses the existing progress store. No external analytics, notifications, experiments on users, or public rankings were added.
