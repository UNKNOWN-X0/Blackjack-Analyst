import { generateAllHands, simulateHand } from "./simulation.js";

export function runHands(hands, simulations, playerThreshold, dealerThreshold, hitSoft17, fiveCardCharlie, report) {
  for (const hand of hands) {
    report(simulateHand(hand, simulations, playerThreshold, dealerThreshold, hitSoft17, fiveCardCharlie));
  }
}

// Only listen inside a worker: tests import runHands in Node, and a page import would hijack window.onmessage.
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  self.onmessage = ({ data }) => {
    const hands = generateAllHands();
    const startedAt = performance.now();
    let completed = 0;
    let lastUpdate = startedAt;
    runHands(hands, data.simulations, data.playerThreshold, data.dealerThreshold, data.hitSoft17, data.fiveCardCharlie, (result) => {
      self.postMessage({ type: "hand", result });
      completed++;
      const now = performance.now();
      if (now - lastUpdate >= 50 || completed === hands.length) {
        self.postMessage({ type: "progress", completed, total: hands.length, elapsedMs: now - startedAt });
        lastUpdate = now;
      }
    });
    self.postMessage({ type: "done", elapsedMs: performance.now() - startedAt });
  };
}
