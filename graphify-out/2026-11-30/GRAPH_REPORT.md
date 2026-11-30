# Graph Report - Blackjack-Analyst  (2026-11-30)

## Corpus Check
- 16 files · ~6,899 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .css 1)

## Summary
- 94 nodes · 180 edges · 8 communities (7 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `41421eac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- core.test.js
- Application Interface and Guide
- steps
- Simulation and Results
- Project Configuration
- csv.js
- Project instructions
- Roadmap

## God Nodes (most connected - your core abstractions)
1. `getHandValue()` - 9 edges
2. `simulateRound()` - 8 edges
3. `poolByValue()` - 8 edges
4. `runSimulation()` - 7 edges
5. `buildCSV()` - 7 edges
6. `showResults()` - 6 edges
7. `sortHands()` - 6 edges
8. `simulateHand()` - 6 edges
9. `displayResults()` - 6 edges
10. `Roadmap` - 6 edges

## Surprising Connections (you probably didn't know these)
- `showResults()` --calls--> `poolByValue()`  [EXTRACTED]
  js/app.js → js/simulation.js
- `buildCSV()` --calls--> `getHandValue()`  [EXTRACTED]
  js/csv.js → js/rules.js
- `showResults()` --calls--> `sortHands()`  [EXTRACTED]
  js/app.js → js/results.js
- `showResults()` --calls--> `displayResults()`  [EXTRACTED]
  js/app.js → js/ui.js
- `stopSimulation()` --calls--> `updateUI()`  [EXTRACTED]
  js/app.js → js/ui.js

## Import Cycles
- None detected.

## Communities (8 total, 1 thin omitted)

### Community 0 - "core.test.js"
Cohesion: 0.22
Nodes (15): createDeck(), dealerStrategy(), getHandValue(), isFiveCardCharlie(), isSoftHand(), playerStrategy(), shuffleDeck(), generateAllHands() (+7 more)

### Community 1 - "Application Interface and Guide"
Cohesion: 0.17
Nodes (11): Blackjack Analyst application page, Results table and CSV export controls, Simulation mode and sample-size controls, Player and dealer rule controls, Blackjack Analyst README, Grouped and per-hand CSV export, Five-Card Charlie game mode, Fixed-threshold player and dealer strategy (+3 more)

### Community 2 - "steps"
Cohesion: 0.15
Nodes (12): jobs, test, name, on, pull_request, push, run, uses (+4 more)

### Community 3 - "Simulation and Results"
Cohesion: 0.26
Nodes (15): handResults, runSimulation(), showResults(), stopSimulation(), COUNT_FOR_RATE, rate(), sortHands(), sortResults() (+7 more)

### Community 4 - "Project Configuration"
Cohesion: 0.33
Nodes (5): name, private, scripts, test, type

### Community 5 - "csv.js"
Cohesion: 0.46
Nodes (7): buildCSV(), csvFilename(), exportCSV(), settingsSection(), poolByValue(), summarize(), winInterval()

### Community 8 - "Roadmap"
Cohesion: 0.29
Nodes (6): Direction, Later, Next, Not planned, Now, Roadmap

## Knowledge Gaps
- **1 isolated node(s):** `Freshly shuffled single deck per round`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 32 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `poolByValue()` connect `csv.js` to `core.test.js`, `Simulation and Results`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `Freshly shuffled single deck per round` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `sortHands()` connect `Simulation and Results` to `core.test.js`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._