import { LEVELS } from "./content/topics";
import { close, Challenge, Position, Trade } from "./engine";
import { instrument, series, HISTORY } from "./market";
import type { Lang } from "./i18n";

export type Session = { seed: number; cursor: number };
export type State = {
  version: 1; demo: boolean;
  profile: { username: string; avatar: string };
  settings: { lang: Lang; unlockAll: boolean };
  ledger: { key: string; xp: number; day: string; label: string }[];
  lessons: Record<string, { exercise?: boolean; score?: number; completed?: boolean }>;
  balance: number;
  positions: Position[];
  trades: Trade[];
  sessions: Record<string, Session>;
  challenge: Challenge | null;
};
export const START_BALANCE = 10000;
export const fresh = (lang: Lang = "en"): State => ({ version: 1, demo: false, profile: { username: "Trader", avatar: "🦉" }, settings: { lang, unlockAll: false }, ledger: [], lessons: {}, balance: START_BALANCE, positions: [], trades: [], sessions: {}, challenge: null });
export const sessionOf = (s: State, symbol: string): Session => s.sessions[symbol] ?? { seed: 1, cursor: HISTORY };

/** Sample data for the demo account. Dates are relative to today. */
export function demo(shift: (n: number) => string, lang: Lang = "en"): State {
  const s = fresh(lang);
  s.demo = true;
  s.profile = { username: "Demo Trader", avatar: "🦅" };
  [...LEVELS.beginner, "structure", "trends", "liquidity"].forEach((id, i) => {
    s.lessons[id] = { exercise: true, score: 1, completed: true };
    s.ledger.push({ key: `lesson:${id}`, xp: 50, day: shift(-Math.max(1, 6 - Math.floor(i / 2))), label: id });
  });
  const bars = series("EURUSD", 1);
  const risks = [1, 1, 0.5, 1, 2, 1, 1, 0.5], results = [1.8, -1, 2, -1, 1.5, -1, 2.2, 0.8];
  let bal = START_BALANCE;
  results.forEach((r, i) => {
    const bar = bars[HISTORY - 900 + i * 90];
    const side = i % 2 ? "sell" : "buy", dir = side === "buy" ? 1 : -1, dist = instrument("EURUSD").price * 0.002;
    const risk = (bal * risks[i]) / 100;
    const p: Position = { id: `demo${i}`, account: "practice", symbol: "EURUSD", side, entry: bar.close, stop: bar.close - dir * dist, target: bar.close + dir * dist * 2, units: risk / dist, risk, riskPct: risks[i], openedAt: bar.time, reason: "Sample trade" };
    const t = close(p, bar.close + dir * dist * r, bar.time + 3600, r < 0 ? "stop" : "manual");
    s.trades.push(t);
    bal += t.pnl;
  });
  s.balance = bal;
  return s;
}
