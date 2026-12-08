# Project instructions

This file follows the [Project AGENTS standard](../../STANDARDS.md#project-agents-standard)
and supplements the shared rules in [workspace AGENTS.md](../../AGENTS.md). It records
verified project-specific facts. See [ADD-ONS.md](../../ADD-ONS.md)
for the complete workspace add-on inventory and upkeep notes; it is a catalog,
not a separate workflow guide.

## Project data

- **Graphify:** This repository has a persistent index at `graphify-out/graph.json`. Follow the workspace [Graphify graph standard](../../STANDARDS.md#graphify-graph-standard).
- **Archify:** Diagrams for this repository belong in its `.archify/` folder. Follow the workspace [Archify diagram standard](../../STANDARDS.md#archify-diagram-standard); HTML diagrams are snapshots.

## Agents

This project's specialists live in `.claude/agents/` and run on the tiers in the workspace [ROLES.md](../../ROLES.md); the department lead hands them work.

- `bj-sim-verifier`: Simulation verifier for Blackjack Analyst. Use to check that the Monte Carlo results, rules and strategy are correct: compare against published basic-strategy and house-edge figures, independent recomputation, and convergence.
