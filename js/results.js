import { state } from "./state.js";
import { displayResults } from "./ui.js";

const COUNT_FOR_RATE = { winRate: "wins", lossRate: "losses", tieRate: "ties" };
const rate = (hand, column) =>
  column in COUNT_FOR_RATE ? hand[COUNT_FOR_RATE[column]] / hand.total : hand[column];

// Sorts in place and returns the array. Rates compare exact counts, not rounded strings.
export function sortHands(hands, column, direction) {
  const sign = direction === "desc" ? -1 : 1;
  return hands.sort((a, b) =>
    column === "hand"
      ? sign * a.handText.localeCompare(b.handText)
      : sign * (rate(a, column) - rate(b, column)),
  );
}

export function sortResults(column) {
  if (!state.results) return;

  // Toggle direction if same column, otherwise default to desc
  if (state.sortColumn === column) {
    state.sortDirection = state.sortDirection === "desc" ? "asc" : "desc";
  } else {
    state.sortColumn = column;
    state.sortDirection = "desc";
  }

  sortHands(state.results.hands, state.sortColumn, state.sortDirection);
  sortHands(state.results.pooled, state.sortColumn, state.sortDirection);
  displayResults();
}
