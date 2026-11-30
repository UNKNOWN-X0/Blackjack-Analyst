import {
  createDeck,
  shuffleDeck,
  getHandValue,
  playerStrategy,
  dealerStrategy,
  isFiveCardCharlie,
} from "./rules.js";

export function simulateRound(
  startingHand,
  playerThreshold,
  dealerThreshold,
  hitSoft17,
  fiveCardCharlie,
) {
  let deck = shuffleDeck(createDeck());

  // Remove starting cards from deck
  deck = deck.filter((card) => {
    for (const startCard of startingHand) {
      if (card.rank === startCard.rank && card.suit === startCard.suit) {
        return false;
      }
    }
    return true;
  });

  // Deal dealer hand
  const dealerHand = [deck.pop(), deck.pop()];

  // Player plays
  const playerHand = [...startingHand];
  const playerResult = playerStrategy(playerHand, deck, playerThreshold);
  const finalPlayerHand = playerResult.hand;
  deck = playerResult.deck;

  const playerValue = getHandValue(finalPlayerHand);

  // Check player bust
  if (playerValue > 21) {
    return "loss";
  }

  // Check 5-card Charlie
  if (fiveCardCharlie && isFiveCardCharlie(finalPlayerHand)) {
    return "win";
  }

  // Dealer plays
  const dealerResult = dealerStrategy(
    dealerHand,
    deck,
    dealerThreshold,
    hitSoft17,
  );
  const finalDealerHand = dealerResult.hand;
  const dealerValue = getHandValue(finalDealerHand);

  // Check dealer bust
  if (dealerValue > 21) {
    return "win";
  }

  // Check 5-card Charlie for dealer
  if (fiveCardCharlie && isFiveCardCharlie(finalDealerHand)) {
    return "loss";
  }

  // Compare hands
  if (playerValue > dealerValue) {
    return "win";
  } else if (playerValue < dealerValue) {
    return "loss";
  } else {
    return "tie";
  }
}

// 52 choose 2: every unordered pair of distinct cards.
export const HAND_COUNT = 1326;

export function generateAllHands() {
  const deck = createDeck();
  const hands = [];

  for (let i = 0; i < deck.length; i++) {
    for (let j = i + 1; j < deck.length; j++) {
      hands.push([deck[i], deck[j]]);
    }
  }

  return hands;
}

export function winInterval(wins, total) {
  if (total === 0) return { lower: 0, upper: 100 };
  const z = 1.96;
  const p = wins / total;
  const denominator = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denominator;
  const margin =
    (z / denominator) *
    Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total));
  return { lower: (center - margin) * 100, upper: (center + margin) * 100 };
}

export function simulateHand(
  hand,
  actualSimulations,
  playerThreshold,
  dealerThreshold,
  hitSoft17,
  fiveCardCharlie,
) {
  let wins = 0;
  let losses = 0;
  let ties = 0;

  // Run simulations for this hand
  for (let j = 0; j < actualSimulations; j++) {
    const outcome = simulateRound(
      hand,
      playerThreshold,
      dealerThreshold,
      hitSoft17,
      fiveCardCharlie,
    );
    if (outcome === "win") wins++;
    else if (outcome === "loss") losses++;
    else ties++;
  }

  return {
    hand: `${hand[0].rank}${hand[0].suit} ${hand[1].rank}${hand[1].suit}`,
    handText: `${hand[0].rank}, ${hand[1].rank}`,
    cards: hand,
    labels: [`${hand[0].rank}${hand[0].suit}`, `${hand[1].rank}${hand[1].suit}`],
    ...summarize(wins, losses, ties),
  };
}

// Rates (one decimal, as text), the Wilson win interval, and the counts behind them.
export function summarize(wins, losses, ties) {
  const total = wins + losses + ties;
  const pct = (n) => (total ? (n / total) * 100 : 0).toFixed(1);
  const { lower, upper } = winInterval(wins, total);
  return {
    winRate: pct(wins),
    lossRate: pct(losses),
    tieRate: pct(ties),
    winLower: lower,
    winUpper: upper,
    wins,
    losses,
    ties,
    total,
  };
}

// Suits never affect play and 10, J, Q, K all count 10, so a start is defined by its two card
// values: the 1,326 combinations form 55 equivalent groups.
export const VALUE_PAIR_COUNT = 55;
const VALUE_ORDER = ["A", "10", "9", "8", "7", "6", "5", "4", "3", "2"];
const valueLabel = (card) => (["J", "Q", "K"].includes(card.rank) ? "10" : card.rank);

export function poolByValue(hands) {
  const groups = new Map();
  for (const hand of hands) {
    const labels = hand.cards
      .map(valueLabel)
      .sort((a, b) => VALUE_ORDER.indexOf(a) - VALUE_ORDER.indexOf(b));
    const key = labels.join(", ");
    const group = groups.get(key) ?? { key, labels, cards: hand.cards, combos: 0, wins: 0, losses: 0, ties: 0 };
    group.combos++;
    group.wins += hand.wins;
    group.losses += hand.losses;
    group.ties += hand.ties;
    groups.set(key, group);
  }
  return [...groups.values()].map(({ key, labels, cards, combos, wins, losses, ties }) => ({
    hand: key,
    handText: key,
    cards,
    labels,
    combos,
    ...summarize(wins, losses, ties),
  }));
}
