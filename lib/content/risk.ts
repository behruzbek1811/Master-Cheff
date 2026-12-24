/** Risk exercises: option 0 is correct. Strings are i18n keys. */
export const RISK_CASES = [
  { id: "r1", q: "New account of $10,000, you are still learning. What risk per trade?", options: ["0.5–1%", "10%", "25%"], why: "Small risk survives long losing streaks: ten losses at 1% cost under 10%." },
  { id: "r2", q: "You are down 6% this week and confidence is low. What now?", options: ["Reduce risk per trade and review", "Double risk to recover", "Keep trading until even"], why: "Cutting size in a drawdown limits damage while you find the cause." },
  { id: "r3", q: "The best stop is far away, making the position tiny. What do you do?", options: ["Accept the smaller size", "Move the stop closer to trade bigger", "Trade without a stop"], why: "The chart decides the stop; risk decides the size." },
  { id: "r4", q: "You already risk 1% on EUR/USD and see the same setup on GBP/USD.", options: ["Split the risk between them", "Add another full 2%", "Ignore correlation"], why: "Correlated pairs often move together, so their risks add up." },
];
