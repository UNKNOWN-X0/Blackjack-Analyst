import { getHandValue } from "./rules.js";
import { winInterval, poolByValue, HAND_COUNT } from "./simulation.js";

// What produced this file, so a saved export can be compared with another one later.
function settingsSection(results) {
  const s = results.settings;
  if (!s) return "";
  const completed = results.hands.length;
  return [
    "RUN SETTINGS",
    "Setting,Value",
    `Player stands at,${s.playerThreshold}`,
    `Dealer stands at,${s.dealerThreshold}`,
    `Dealer hits soft hand at threshold,${s.hitSoft17 ? "Yes" : "No"}`,
    `Mode,${s.fiveCardCharlie ? "Modded (Five-Card Charlie)" : "Classic"}`,
    `Rounds per starting hand,${s.simulations}`,
    `Combinations completed,${completed} of ${HAND_COUNT}`,
    `Run complete,${completed === HAND_COUNT ? "Yes" : "No (stopped early)"}`,
    `Started,${s.startedAt}`,
    "",
    "",
  ].join("\n") + "\n";
}

export function csvFilename(results) {
  const s = results?.settings;
  if (!s) return "blackjack-simulation-complete.csv";
  const soft = s.hitSoft17 ? "H" : "S";
  const mode = s.fiveCardCharlie ? "modded" : "classic";
  const partial = results.hands.length === HAND_COUNT ? "" : "-partial";
  return `blackjack-P${s.playerThreshold}-D${s.dealerThreshold}${soft}-${mode}-${s.simulations}${partial}.csv`;
}

export function buildCSV(results) {
  let csv = settingsSection(results);

  // Group hands by starting total value
  const groupedByTotal = {};

  results.hands.forEach((hand) => {
    const startingTotal = getHandValue(hand.cards);

    if (!groupedByTotal[startingTotal]) {
      groupedByTotal[startingTotal] = [];
    }
    groupedByTotal[startingTotal].push(hand);
  });

  // Group rates for each starting total
  csv += "GROUPED BY STARTING TOTAL\n";
  csv +=
    "Starting Total,Count,Win %,Win Lower 95 %,Win Upper 95 %,Loss %,Tie %,Total Wins,Total Losses,Total Ties,Total Simulations\n";

  // Sort by starting total (4 to 21)
  const sortedTotals = Object.keys(groupedByTotal)
    .map(Number)
    .sort((a, b) => a - b);

  sortedTotals.forEach((total) => {
    const hands = groupedByTotal[total];
    const count = hands.length;

    let totalWins = 0;
    let totalLosses = 0;
    let totalTies = 0;
    let totalSimulations = 0;

    hands.forEach((hand) => {
      totalWins += hand.wins;
      totalLosses += hand.losses;
      totalTies += hand.ties;
      totalSimulations += hand.total;
    });

    // Rates come from the summed counts, not from averaging rounded per-hand rates.
    const rate = (n) => (totalSimulations ? (n / totalSimulations) * 100 : 0).toFixed(2);
    const meanWinRate = rate(totalWins);
    const meanLossRate = rate(totalLosses);
    const meanTieRate = rate(totalTies);
    const interval = winInterval(totalWins, totalSimulations);

    csv += `${total},${count},${meanWinRate},${interval.lower.toFixed(2)},${interval.upper.toFixed(2)},${meanLossRate},${meanTieRate},${totalWins},${totalLosses},${totalTies},${totalSimulations}\n`;
  });

  // Suit and 10-value equivalent combinations pooled into 55 value pairs
  csv += "\n\nPOOLED BY CARD VALUES\n";
  csv += "Value Pair,Combinations,Win %,Win Lower 95 %,Win Upper 95 %,Loss %,Tie %,Wins,Losses,Ties,Total\n";
  poolByValue(results.hands)
    .sort((a, b) => b.wins / b.total - a.wins / a.total)
    .forEach((pair) => {
      csv += `"${pair.hand}",${pair.combos},${pair.winRate},${pair.winLower.toFixed(2)},${pair.winUpper.toFixed(2)},${pair.lossRate},${pair.tieRate},${pair.wins},${pair.losses},${pair.ties},${pair.total}\n`;
    });

  // Add separator
  csv += "\n\nDETAILED HAND DATA\n";

  // Original detailed data
  csv += "Hand,Win %,Win Lower 95 %,Win Upper 95 %,Loss %,Tie %,Wins,Losses,Ties,Total\n";
  results.hands.forEach((hand) => {
    const interval = winInterval(hand.wins, hand.total);
    csv += `"${hand.hand}",${hand.winRate},${interval.lower.toFixed(2)},${interval.upper.toFixed(2)},${hand.lossRate},${hand.tieRate},${hand.wins},${hand.losses},${hand.ties},${hand.total}\n`;
  });

  return csv;
}

export function exportCSV(results) {
  if (!results) return;
  const csv = buildCSV(results);
  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = csvFilename(results);
  a.click();
  window.URL.revokeObjectURL(url);
}
