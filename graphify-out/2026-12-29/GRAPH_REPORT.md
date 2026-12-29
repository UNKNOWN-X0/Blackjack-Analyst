# Graph Report - Blackjack-Analyst  (2026-12-29)

## Corpus Check
- 24 files · ~9,171 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .css 1)

## Summary
- 157 nodes · 239 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d3b0986d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- core.test.js
- Application Interface and Guide
- steps
- Simulation and Results
- Project Configuration
- bug-report.yml
- Project instructions
- feature-request.yml
- Roadmap
- Contributor Covenant Code of Conduct
- contact_links
- pull_request_template.md
- quick.sh

## God Nodes (most connected - your core abstractions)
1. `getHandValue()` - 9 edges
2. `poolByValue()` - 8 edges
3. `simulateRound()` - 8 edges
4. `Contributor Covenant Code of Conduct` - 8 edges
5. `buildCSV()` - 7 edges
6. `runSimulation()` - 7 edges
7. `dealerStrategy()` - 6 edges
8. `simulateHand()` - 6 edges
9. `showResults()` - 6 edges
10. `sortHands()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `buildCSV()` --calls--> `poolByValue()`  [EXTRACTED]
  js/csv.js → js/simulation.js
- `buildCSV()` --calls--> `getHandValue()`  [EXTRACTED]
  js/csv.js → js/rules.js
- `buildCSV()` --calls--> `winInterval()`  [EXTRACTED]
  js/csv.js → js/simulation.js
- `generateAllHands()` --calls--> `createDeck()`  [EXTRACTED]
  js/simulation.js → js/rules.js
- `simulateRound()` --calls--> `createDeck()`  [EXTRACTED]
  js/simulation.js → js/rules.js

## Import Cycles
- None detected.

## Communities (13 total, 2 thin omitted)

### Community 0 - "core.test.js"
Cohesion: 0.19
Nodes (20): buildCSV(), csvFilename(), exportCSV(), settingsSection(), createDeck(), dealerStrategy(), getHandValue(), isFiveCardCharlie() (+12 more)

### Community 1 - "Application Interface and Guide"
Cohesion: 0.17
Nodes (11): Blackjack Analyst application page, Results table and CSV export controls, Simulation mode and sample-size controls, Player and dealer rule controls, Blackjack Analyst README, Grouped and per-hand CSV export, Five-Card Charlie game mode, Fixed-threshold player and dealer strategy (+3 more)

### Community 2 - "steps"
Cohesion: 0.15
Nodes (12): jobs, test, name, on, pull_request, push, run, uses (+4 more)

### Community 3 - "Simulation and Results"
Cohesion: 0.23
Nodes (17): handResults, runSimulation(), showResults(), stopSimulation(), COUNT_FOR_RATE, rate(), sortHands(), sortResults() (+9 more)

### Community 4 - "Project Configuration"
Cohesion: 0.33
Nodes (5): name, private, scripts, test, type

### Community 5 - "bug-report.yml"
Cohesion: 0.13
Nodes (14): description, label, options, render, body, attributes, id, type (+6 more)

### Community 6 - "Project instructions"
Cohesion: 0.50
Nodes (3): Agents, Project data, Project instructions

### Community 7 - "feature-request.yml"
Cohesion: 0.15
Nodes (12): description, label, body, attributes, id, type, validations, description (+4 more)

### Community 8 - "Roadmap"
Cohesion: 0.12
Nodes (12): Contributing, Report a problem, Send a change, Direction, Later, Next, Not planned, Now (+4 more)

### Community 9 - "Contributor Covenant Code of Conduct"
Cohesion: 0.17
Nodes (12): 1. Correction, 2. Warning, 3. Temporary Ban, 4. Permanent Ban, Attribution, Contributor Covenant Code of Conduct, Enforcement, Enforcement Guidelines (+4 more)

### Community 10 - "contact_links"
Cohesion: 0.33
Nodes (5): blank_issues_enabled, contact_links, about, name, url

## Knowledge Gaps
- **1 isolated node(s):** `Freshly shuffled single deck per round`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 73 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Contributor Covenant Code of Conduct` connect `Contributor Covenant Code of Conduct` to `Roadmap`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **What connects `Freshly shuffled single deck per round` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bug-report.yml` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `Roadmap` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._