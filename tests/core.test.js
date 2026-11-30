import test from "node:test";
import assert from "node:assert/strict";
import {
  createDeck,
  getHandValue,
  isSoftHand,
  playerStrategy,
  dealerStrategy,
  isFiveCardCharlie,
} from "../js/rules.js";
import {
  generateAllHands, simulateHand, winInterval, HAND_COUNT, poolByValue, VALUE_PAIR_COUNT,
} from "../js/simulation.js";
import { sortHands } from "../js/results.js";
import { buildCSV, csvFilename } from "../js/csv.js";
import { runHands } from "../js/worker.js";
const cards = (...ranks) => ranks.map((rank) => ({ rank, suit: "♠" }));
test("deck and starting hands contain each unique combination once", () => {
  assert.equal(new Set(createDeck().map((c) => c.rank + c.suit)).size, 52);
  const hands = generateAllHands();
  assert.equal(hands.length, 1326);
  assert.equal(
    new Set(
      hands.map((h) =>
        h
          .map((c) => c.rank + c.suit)
          .sort()
          .join("|"),
      ),
    ).size,
    1326,
  );
});
test("aces adjust correctly and soft hands are recognized", () => {
  assert.equal(getHandValue(cards("A", "A", "9")), 21);
  assert.equal(getHandValue(cards("A", "K", "5")), 16);
  assert.equal(isSoftHand(cards("A", "6")), true);
  assert.equal(isSoftHand(cards("A", "6", "K")), false);
  assert.equal(isFiveCardCharlie(cards("2", "3", "4", "5", "6")), true);
  assert.equal(isFiveCardCharlie(cards("2", "3", "4", "5", "K")), false);
});
test("strategies respect thresholds and do not mutate inputs", () => {
  const hand = cards("A", "6");
  const deck = cards("2");
  assert.equal(dealerStrategy(hand, deck, 17, false).hand.length, 2);
  assert.equal(dealerStrategy(hand, deck, 17, true).hand.length, 3);
  assert.equal(playerStrategy(cards("5", "6"), cards("7"), 17).hand.length, 3);
  assert.equal(hand.length, 2);
  assert.equal(deck.length, 1);
});
test("simulation counts all rounds and produces bounded rates", () => {
  for (const mode of [false, true]) {
    const result = simulateHand(cards("A", "K"), 50, 17, 17, true, mode);
    assert.equal(result.wins + result.losses + result.ties, 50);
    assert.equal(result.total, 50);
    for (const key of ["winRate", "lossRate", "tieRate"])
      assert.ok(+result[key] >= 0 && +result[key] <= 100);
  }
});
test("CSV groups starting totals and includes detailed counts", () => {
  const hand = {
    hand: "A♠ K♠",
    cards: cards("A", "K"),
    winRate: "60.0",
    lossRate: "20.0",
    tieRate: "20.0",
    wins: 6,
    losses: 2,
    ties: 2,
    total: 10,
  };
  const csv = buildCSV({ hands: [hand] });
  assert.match(csv, /21,1,60\.00,\d+\.\d{2},\d+\.\d{2},20\.00,20\.00,6,2,2,10/);
  assert.match(csv, /"A♠ K♠",60\.0,\d+\.\d{2},\d+\.\d{2},20\.0,20\.0,6,2,2,10/);
});

test("the player threshold applies to soft hands: a soft 17 stands at 17", () => {
  const { hand } = playerStrategy(cards("A", "6"), cards("5", "5"), 17);
  assert.equal(hand.length, 2);
  assert.equal(isSoftHand(hand), true);
});

test("grouped CSV rates come from summed counts, not averaged rounded rates", () => {
  const h = (c, wins, total) => ({
    cards: c, wins, losses: total - wins, ties: 0, total,
    winRate: ((wins / total) * 100).toFixed(1),
    lossRate: (((total - wins) / total) * 100).toFixed(1),
    tieRate: "0.0",
  });
  const csv = buildCSV({ hands: [h(cards("10", "7"), 1, 3), h(cards("9", "8"), 1, 6)] });
  // 2 wins in 9 rounds is 22.22%; averaging 33.3 and 16.7 would give 25.00.
  assert.match(csv, /17,2,22\.22,\d+\.\d{2},\d+\.\d{2},77\.78,0\.00,2,7,0,9/);
});

test("Wilson interval handles boundaries and narrows with more rounds", () => {
  assert.deepEqual(winInterval(0, 0), { lower: 0, upper: 100 });
  assert.equal(winInterval(0, 100).lower, 0);
  assert.ok(Math.abs(winInterval(100, 100).upper - 100) < 1e-10);
  assert.ok(winInterval(45, 100).lower < 45);
  assert.ok(winInterval(45, 100).upper > 45);
  assert.ok(
    winInterval(450, 1000).upper - winInterval(450, 1000).lower <
      winInterval(45, 100).upper - winInterval(45, 100).lower,
  );
});

test("HAND_COUNT matches the generated starting hands", () => {
  assert.equal(generateAllHands().length, HAND_COUNT);
});

test("sortHands orders rates by exact counts, not rounded text", () => {
  const hand = (name, wins, total) => ({ handText: name, wins, losses: total - wins, ties: 0, total });
  // 333/1000 and 333/1001 both round to 33.3%; the exact rates differ.
  const hands = [hand("a", 333, 1000), hand("b", 333, 1001), hand("c", 500, 1000)];
  assert.deepEqual(sortHands([...hands], "winRate", "desc").map((h) => h.handText), ["c", "a", "b"]);
  assert.deepEqual(sortHands([...hands], "hand", "asc").map((h) => h.handText), ["a", "b", "c"]);
  assert.deepEqual(sortHands([...hands], "total", "asc").map((h) => h.handText), ["a", "c", "b"]);
});

test("worker loop matches the original simulation for a fixed random sequence", () => {
  const hands = generateAllHands().slice(0, 2);
  const originalRandom = Math.random;
  const seed = () => {
    let value = 42;
    return () => ((value = (1664525 * value + 1013904223) >>> 0) / 2 ** 32);
  };
  try {
    Math.random = seed();
    const expected = hands.map((hand) => simulateHand(hand, 10, 17, 17, true, false));
    Math.random = seed();
    const actual = [];
    runHands(hands, 10, 17, 17, true, false, (result) => actual.push(result));
    assert.deepEqual(actual, expected);
  } finally {
    Math.random = originalRandom;
  }
});

// Fake per-combination results: counts depend on the position so pooled sums are checkable.
const fakeResults = (hands) =>
  hands.map((cards, i) => ({ cards, hand: `${cards[0].rank}${cards[0].suit} ${cards[1].rank}${cards[1].suit}`,
    ...{ wins: i % 7, losses: 3, ties: 1, total: (i % 7) + 4, winRate: "0.0", lossRate: "0.0", tieRate: "0.0" } }));

test("pooling turns 1,326 combinations into 55 value pairs and keeps every count", () => {
  const hands = fakeResults(generateAllHands());
  const pooled = poolByValue(hands);
  assert.equal(pooled.length, VALUE_PAIR_COUNT);
  const sum = (list, key) => list.reduce((n, h) => n + h[key], 0);
  for (const key of ["wins", "losses", "ties", "total"]) assert.equal(sum(pooled, key), sum(hands, key));
  assert.equal(sum(pooled, "combos"), HAND_COUNT);
  const byKey = Object.fromEntries(pooled.map((p) => [p.hand, p]));
  // A and a 10-value card: 4 aces × 16 ten-value cards; a pair of aces: 4 choose 2.
  assert.equal(byKey["A, 10"].combos, 64);
  assert.equal(byKey["A, A"].combos, 6);
  assert.equal(byKey["10, 10"].combos, 120);
  assert.deepEqual(byKey["A, 10"].labels, ["A", "10"]);
});

test("CSV states the run settings and flags a stopped run", () => {
  const settings = { playerThreshold: 16, dealerThreshold: 17, hitSoft17: false, fiveCardCharlie: false,
    simulations: 500, startedAt: "2026-11-30T00:00:00.000Z" };
  const all = fakeResults(generateAllHands());
  const complete = buildCSV({ hands: all, settings });
  assert.match(complete, /^RUN SETTINGS\nSetting,Value\nPlayer stands at,16\nDealer stands at,17\n/);
  assert.match(complete, /Dealer hits soft hand at threshold,No\nMode,Classic\nRounds per starting hand,500\n/);
  assert.match(complete, /Combinations completed,1326 of 1326\nRun complete,Yes\n/);
  assert.match(complete, /POOLED BY CARD VALUES\nValue Pair,Combinations,/);
  assert.equal(csvFilename({ hands: all, settings }), "blackjack-P16-D17S-classic-500.csv");

  const stopped = { hands: all.slice(0, 40), settings: { ...settings, hitSoft17: true, fiveCardCharlie: true } };
  assert.match(buildCSV(stopped), /Combinations completed,40 of 1326\nRun complete,No \(stopped early\)/);
  assert.equal(csvFilename(stopped), "blackjack-P16-D17H-modded-500-partial.csv");
});
