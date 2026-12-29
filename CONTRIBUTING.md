# Contributing

Thanks for helping. Blackjack Analyst aims to be an honest, fast Monte Carlo explorer for every two-card start: it says exactly which rules it plays, shows how certain each number is, and exports what it computed. It stays a static page with no dependencies and no build step. See [ROADMAP.md](ROADMAP.md) for what is planned; betting, bankroll, and payouts are out of scope.

## Report a problem

- **A result that looks wrong:** open a [bug report](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/new?template=bug-report.yml) with the rules, mode, and rounds per hand you used, what you expected, and what you saw. An exported CSV states all the settings and helps most.
- **Something broken on the page:** the same bug report, with your browser and steps to reproduce.
- **An idea:** open a [feature request](https://github.com/UNKNOWN-X0/Blackjack-Analyst/issues/new?template=feature-request.yml).
- **A security problem:** see [SECURITY.md](SECURITY.md); do not open a public issue.

## Send a change

1. Read the README's **Understanding the model** section; a rule change must update its rule table.
2. Make the change on a branch. Keep the rules and simulation modules free of DOM code.
3. Run the quick checks (script syntax and the unit tests) with Node.js 22 or newer:

   ```sh
   tests/quick.sh
   ```

4. Preview the page over HTTP (see the README's **Run it yourself**) and check the controls, a run, Stop, sorting, both views, and the CSV download.
5. Open a pull request against `main`; the **Checks** workflow must pass before it can merge.

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
