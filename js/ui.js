import { state } from "./state.js";

const SETTING_CONTROLS = [
  "playerStands",
  "dealerStands",
  "dealerHitsSoft17Toggle",
  "classicMode",
  "moddedMode",
  "simulationSelect",
  "customSimulations",
  "backToPresets",
];

const SORT_LABELS = {
  hand: "Hand",
  winRate: "Win Rate",
  lossRate: "Loss Rate",
  tieRate: "Tie Rate",
  wins: "Wins",
  losses: "Losses",
  ties: "Ties",
  total: "Total",
};

// Rounds per starting hand: the preset, or the custom amount (at least 1; blank means 1,000).
export function readSimulationCount() {
  if (document.getElementById("simulationSelect").value !== "custom") {
    return state.simulations;
  }
  const custom = parseInt(document.getElementById("customSimulations").value);
  return Number.isNaN(custom) ? 1000 : Math.max(1, custom);
}

export function updateUI() {
  const runButton = document.getElementById("runButton");
  const runButtonText = document.getElementById("runButtonText");
  const progressContainer = document.getElementById("progressContainer");
  const exportButton = document.getElementById("exportButton");
  const stopButton = document.getElementById("stopButton");
  stopButton.style.display = state.isRunning ? "block" : "none";
  // The worker keeps the settings it started with, so lock them until the run ends.
  for (const id of SETTING_CONTROLS) {
    document.getElementById(id).disabled = state.isRunning;
  }

  if (state.isRunning) {
    runButton.disabled = true;
    runButtonText.textContent = "Running...";
    progressContainer.style.display = "flex";
    exportButton.style.display = "none";
  } else {
    runButton.disabled = false;
    runButtonText.textContent = "Run";
    exportButton.style.display = state.results ? "flex" : "none";
    if (state.results) {
      progressContainer.style.display = "flex";
      exportButton.style.display = "flex";
    }
  }

  document.getElementById("simulationCount").textContent =
    readSimulationCount().toLocaleString();

  // Update ruleset display
  document.getElementById("rulePlayerStands").textContent = state.playerStands;
  document.getElementById("ruleDealerStands").textContent = state.dealerStands;
  document.getElementById("ruleSoft17").textContent = state.dealerHitsSoft17
    ? "Yes"
    : "No";
  document.getElementById("ruleCharlie").textContent =
    state.gameMode === "modded" ? "Enabled" : "Disabled";

  // Update notice
  const noticeTitle = document.getElementById("noticeTitle");
  const noticeDesc = document.getElementById("noticeDesc");
  if (state.gameMode === "modded") {
    noticeTitle.textContent = "5-Card Charlie Active";
    noticeDesc.textContent =
      "Five Card Charlie is enabled. Win 5-card non-bust hands.";
  } else {
    noticeTitle.textContent = "Standard Rules";
    noticeDesc.textContent = "Playing with traditional blackjack rules.";
  }
}

export function displayResults() {
  const emptyState = document.getElementById("emptyState");
  const resultsTable = document.getElementById("resultsTable");
  const resultsTableBody = document.getElementById("resultsTableBody");
  const resultsInfo = document.getElementById("resultsInfo");
  const bestHandCard = document.getElementById("bestHandCard");

  if (!state.results) {
    emptyState.style.display = "block";
    resultsTable.style.display = "none";
    bestHandCard.style.display = "none";
    return;
  }

  emptyState.style.display = "none";
  resultsTable.style.display = "block";
  bestHandCard.style.display = "block";

  const pooledView = state.view === "pooled";
  const rows = pooledView ? state.results.pooled : state.results.hands;
  document.querySelectorAll("[data-view]").forEach((button) => {
    const active = button.dataset.view === state.view;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  // Update results info
  const direction = state.sortDirection === "desc" ? "Desc" : "Asc";
  const analyzed = state.isRunning ? "Combinations Analyzed So Far" : "Combinations Analyzed";
  const shown = pooledView ? `${rows.length} Value Pairs • ` : "";
  resultsInfo.innerHTML = `Sorted by ${SORT_LABELS[state.sortColumn]} (${direction}) • <span class="highlight">${shown}${analyzed}: ${state.results.totalHands}</span>`;

  // Update best hand: always a pooled value pair
  const bestHand = state.results.bestHand;
  document.getElementById("bestCard1").textContent = bestHand.labels[0];
  document.getElementById("bestCard2").textContent = bestHand.labels[1];
  document.getElementById("bestWinRate").textContent = `${bestHand.winRate}%`;
  document.getElementById("bestWinCount").textContent =
    `${bestHand.wins.toLocaleString()} / ${bestHand.total.toLocaleString()} Wins · ${bestHand.combos} combinations`;
  const runnerUp = [...state.results.pooled]
    .sort((a, b) => b.wins / b.total - a.wins / a.total)[1];
  document.getElementById("bestUncertainty").textContent =
    runnerUp && bestHand.winLower <= runnerUp.winUpper
      ? "Lead is within sampling uncertainty (95% intervals overlap)."
      : "Lead exceeds the runner-up's 95% interval.";

  // Update sort indicators
  document.querySelectorAll(".sortable").forEach((th) => {
    th.classList.remove("active", "asc", "desc");
    const active = th.dataset.sort === state.sortColumn;
    if (active) th.classList.add("active", state.sortDirection);
    th.setAttribute(
      "aria-sort",
      active ? (state.sortDirection === "desc" ? "descending" : "ascending") : "none",
    );
  });

  // Build table
  resultsTableBody.innerHTML = "";
  rows.forEach((hand) => {
    const row = document.createElement("tr");
    const combos = hand.combos
      ? `<span class="combo-count">×${hand.combos}</span>`
      : "";
    row.innerHTML = `
            <td>${hand.hand}${combos}</td>
            <td class="text-right win-rate">${hand.winRate}% <small>(${hand.winLower.toFixed(1)}–${hand.winUpper.toFixed(1)}%)</small></td>
            <td class="text-right loss-rate">${hand.lossRate}%</td>
            <td class="text-right tie-rate">${hand.tieRate}%</td>
            <td class="text-right result-count">${hand.wins.toLocaleString()}</td>
            <td class="text-right result-count">${hand.losses.toLocaleString()}</td>
            <td class="text-right result-count">${hand.ties.toLocaleString()}</td>
            <td class="text-right result-count">${hand.total.toLocaleString()}</td>
            <td class="text-right">
                <div class="visual-bars">
                    <div class="bar bar-win" style="width: ${hand.winRate}%" title="Win: ${hand.winRate}%"></div>
                    <div class="bar bar-loss" style="width: ${hand.lossRate}%" title="Loss: ${hand.lossRate}%"></div>
                    <div class="bar bar-tie" style="width: ${hand.tieRate}%" title="Tie: ${hand.tieRate}%"></div>
                </div>
            </td>
        `;
    resultsTableBody.appendChild(row);
  });
}

// Progress is presentation only; round simulation and game rules stay independent.
export function updateProgress(
  completed,
  total,
  iterations,
  elapsedMs,
  finished = false,
) {
  const container = document.getElementById("progressContainer");
  const bar = document.getElementById("simulationProgress");
  const percent = Math.floor((completed / total) * 100);
  const formatTime = (ms) => {
    const seconds = Math.max(0, Math.round(ms / 1000));
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  };

  container.dataset.complete = String(finished);
  document.getElementById("progressFill").style.width = `${percent}%`;
  bar.setAttribute("aria-valuenow", String(percent));
  bar.setAttribute(
    "aria-valuetext",
    `${completed.toLocaleString()} of ${total.toLocaleString()} starting hands completed`,
  );
  document.getElementById("progressText").textContent = finished
    ? "Complete — 100%"
    : completed === total
      ? "Preparing results…"
      : `Analyzing hands — ${percent}%`;
  document.getElementById("progressDetail").textContent =
    `${completed.toLocaleString()} / ${total.toLocaleString()} hands · ${iterations.toLocaleString()} rounds per hand`;

  const remaining =
    completed > 0 && elapsedMs >= 1000
      ? `About ${formatTime((elapsedMs / completed) * (total - completed))} remaining`
      : "Estimating time remaining…";
  document.getElementById("progressTiming").textContent = finished
    ? `${(total * iterations).toLocaleString()} rounds completed in ${formatTime(elapsedMs)}`
    : `${formatTime(elapsedMs)} elapsed · ${remaining}`;
  // Announce only the start and finish, not every visual refresh.
  if (completed === 0 || finished) {
    document.getElementById("progressAnnouncement").textContent = finished
      ? `Simulation complete. ${total.toLocaleString()} starting hands analyzed.`
      : "Simulation started.";
  }
}
