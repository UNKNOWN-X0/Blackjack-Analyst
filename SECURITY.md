# Security policy

Blackjack Analyst is a static page that runs entirely in your browser. There is no server, account, or stored data: simulations run in a Web Worker on your device, and **Export CSV** saves a file locally. The attack surface is the page itself, for example a way to make it run injected script or send data anywhere.

## Supported versions

Only the live site and the `main` branch are supported. Fixes go to the live site; old versions are not patched.

## Reporting a vulnerability

Report it privately through [GitHub's private vulnerability reporting](https://github.com/UNKNOWN-X0/Blackjack-Analyst/security/advisories/new) (Security tab → Report a vulnerability). Please do not open a public issue. Include your browser, what an attacker could do, and steps to reproduce.

You can expect a first reply within a week. Once a fix is live, the advisory is published with credit to you unless you prefer otherwise.
