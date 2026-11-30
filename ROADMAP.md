# Roadmap

Open directions for the blackjack starting-hand simulator. Each item leaves this file when it ships; git keeps finished plans. Every item has an issue with its plan.

## Direction

An honest, fast Monte Carlo explorer for every two-card start: say exactly which rules it plays, show how certain each number is, and export what it computed. Stay a static page with no dependencies.

## Now

All four items below are built on `feat/simulation-worker` and leave this file when it merges.

**Simulations in a Web Worker** (stated 2026-11-19, [#4](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/4)). Keep the page responsive on large runs, and allow stopping one.

**Pool equivalent hands** (stated 2026-11-30, [#9](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/9)). Suits never matter and 10, J, Q, and K all count 10, so the 1,326 combinations are only 55 distinct starts. Show the 55 pooled value pairs by default, so the best hand is not just the luckiest copy of a group.

**Exports state their settings** (stated 2026-11-30, [#10](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/10)). Every CSV records the rules, the rounds per hand, and whether the run finished.

**Keyboard sorting** (stated 2026-11-30, [#11](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/11)). Column headers sort with the keyboard and announce their direction.

## Next

**Cheaper rounds** (stated 2026-11-30, [#12](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/12)). Stop rebuilding and filtering the deck every round; the 100,000 preset takes about 6 minutes today.

## Later

**Every CPU core** (stated 2026-11-30, [#13](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/13)). Split the hands across several workers, after the round loop is cheaper.

**Reproducible runs** (stated 2026-11-30, [#14](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/14)). An optional seed that repeats every count exactly.

**Dealer upcard breakdown** (stated 2026-11-30, [#15](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/15)). Show each start's results for each of the ten upcards.

**Basic-strategy player** (stated 2026-11-19, decided 2026-11-19, [#7](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/7)). The owner chose to add a basic-strategy player (dealer-upcard aware, with doubling and splitting) to compare against the threshold player.

## Not planned

**Betting, bankroll, or payouts.** The tool compares outcomes, not money.
