import { state } from "./state.js";
import { updateUI, displayResults, updateProgress, readSimulationCount } from "./ui.js";
import { sortResults, sortHands } from "./results.js";
import { exportCSV } from "./csv.js";
import { HAND_COUNT, poolByValue } from "./simulation.js";

let worker;
let handResults = [];
let actualSimulations;
let runSettings;

// Rebuilds the table from the hands received so far, keeping whatever sort the user chose.
function showResults() {
  if (!handResults.length) return;
  const pooled = poolByValue(handResults);
  state.results = {
    hands: sortHands([...handResults], state.sortColumn, state.sortDirection),
    pooled: sortHands(pooled, state.sortColumn, state.sortDirection),
    totalHands: handResults.length,
    // Pooled groups carry far more rounds than any single combination, so the best start is a value pair.
    bestHand: pooled.reduce((best, hand) =>
      hand.wins / hand.total > best.wins / best.total ? hand : best,
    ),
    settings: runSettings,
  };
  displayResults();
}

function stopSimulation() {
  if (!worker) return;
  worker.terminate();
  worker = null;
  state.isRunning = false;
  showResults();
  updateUI();
  document.getElementById("progressText").textContent = "Stopped";
  document.getElementById("progressTiming").textContent =
    `${(handResults.length * actualSimulations).toLocaleString()} rounds completed`;
  document.getElementById("progressAnnouncement").textContent =
    `Simulation stopped. ${handResults.length.toLocaleString()} starting hands analyzed.`;
}

function runSimulation() {
  if (state.isRunning) return;

  state.isRunning = true;
  updateUI();

  actualSimulations = readSimulationCount();
  handResults = [];
  state.results = null;
  state.sortColumn = "winRate";
  state.sortDirection = "desc";
  displayResults();
  runSettings = {
    simulations: actualSimulations,
    playerThreshold: state.playerStands,
    dealerThreshold: state.dealerStands,
    hitSoft17: state.dealerHitsSoft17,
    fiveCardCharlie: state.gameMode === "modded",
    startedAt: new Date().toISOString(),
  };
  updateProgress(0, HAND_COUNT, actualSimulations, 0);
  const activeWorker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  worker = activeWorker;
  worker.onmessage = ({ data }) => {
    if (worker !== activeWorker) return;
    if (data.type === "hand") {
      handResults.push(data.result);
      if (handResults.length % 100 === 0) showResults();
    } else if (data.type === "progress") {
      updateProgress(data.completed, data.total, actualSimulations, data.elapsedMs);
    } else if (data.type === "done") {
      worker.terminate();
      worker = null;
      state.isRunning = false;
      showResults();
      updateProgress(handResults.length, HAND_COUNT, actualSimulations, data.elapsedMs, true);
      updateUI();
    }
  };
  worker.onerror = () => {
    if (worker !== activeWorker) return;
    stopSimulation();
    document.getElementById("progressText").textContent = "Simulation failed";
  };
  worker.postMessage(runSettings);
}

document.addEventListener("DOMContentLoaded", () => {
  // Player Stands
  document.getElementById("playerStands").addEventListener("change", (e) => {
    state.playerStands = parseInt(e.target.value);
    updateUI();
  });

  // Dealer Stands
  document.getElementById("dealerStands").addEventListener("change", (e) => {
    state.dealerStands = parseInt(e.target.value);
    updateUI();
  });

  // Dealer Hits Soft 17 Toggle
  document
    .getElementById("dealerHitsSoft17Toggle")
    .addEventListener("click", (e) => {
      state.dealerHitsSoft17 = !state.dealerHitsSoft17;
      e.currentTarget.classList.toggle("active");
      updateUI();
    });

  // Game Mode Buttons
  document.getElementById("classicMode").addEventListener("click", () => {
    state.gameMode = "classic";
    document.getElementById("classicMode").classList.add("active");
    document.getElementById("moddedMode").classList.remove("active");
    updateUI();
  });

  document.getElementById("moddedMode").addEventListener("click", () => {
    state.gameMode = "modded";
    document.getElementById("moddedMode").classList.add("active");
    document.getElementById("classicMode").classList.remove("active");
    updateUI();
  });

  // Simulation Select
  document
    .getElementById("simulationSelect")
    .addEventListener("change", (e) => {
      const customInputGroup = document.getElementById("customInputGroup");
      if (e.target.value === "custom") {
        customInputGroup.style.display = "flex";
      } else {
        customInputGroup.style.display = "none";
        state.simulations = parseInt(e.target.value);
        updateUI();
      }
    });

  // Back to Presets
  document.getElementById("backToPresets").addEventListener("click", () => {
    document.getElementById("simulationSelect").value = "1000";
    document.getElementById("customInputGroup").style.display = "none";
    state.simulations = 1000;
    updateUI();
  });

  // Custom Simulations Input
  document.getElementById("customSimulations").addEventListener("input", () => {
    updateUI();
  });

  // Run Button
  document.getElementById("runButton").addEventListener("click", runSimulation);
  document.getElementById("stopButton").addEventListener("click", stopSimulation);

  // Export Button
  document
    .getElementById("exportButton")
    .addEventListener("click", () => exportCSV(state.results));

  // Sortable headers: the button inside each header works by mouse and keyboard.
  document.querySelectorAll(".sortable").forEach((th) => {
    th.querySelector("button").addEventListener("click", () => {
      sortResults(th.dataset.sort);
    });
  });

  // View toggle: 55 value pairs or every combination
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      displayResults();
    });
  });

  // Initial UI update
  updateUI();
});
