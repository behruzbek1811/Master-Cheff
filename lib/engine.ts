/** Pure trading math: no UI, no storage. All trading is simulated. */
import { Candle } from "./market";

export type Side = "buy" | "sell";
export type Account = "practice" | "challenge";
export type Position = { id: string; account: Account; symbol: string; side: Side; entry: number; stop: number; target: number | null; units: number; risk: number; riskPct: number; openedAt: number; reason: string };
export type Trade = Position & { exit: number; closedAt: number; pnl: number; r: number; exitReason: "stop" | "target" | "manual" | "rules" };
export const MAX_LEVERAGE = 30;

export const pnlAt = (p: Pick<Position, "side" | "entry" | "units">, price: number) => (price - p.entry) * p.units * (p.side === "buy" ? 1 : -1);

export function plan(o: { balance: number; riskPct: number; entry: number; stop: number; target: number | null }) {
  const dist = Math.abs(o.entry - o.stop);
  const valid = [o.balance, o.riskPct, o.entry, o.stop].every((n) => Number.isFinite(n) && n > 0) && dist > 0;
  const riskAmount = valid ? (o.balance * o.riskPct) / 100 : 0;
  const units = valid ? riskAmount / dist : 0;
  const reward = valid && o.target ? Math.abs(o.target - o.entry) * units : 0;
  return { valid, units, riskAmount, reward, rr: riskAmount ? reward / riskAmount : 0, notional: units * o.entry, side: (o.stop < o.entry ? "buy" : "sell") as Side };
}

export type OrderError = "nostop" | "stopside" | "targetside" | "risk" | "leverage" | null;
export function validate(side: Side, entry: number, stop: number, target: number | null, riskPct: number, balance: number, maxRisk = 100): OrderError {
  if (!(stop > 0)) return "nostop";
  if (side === "buy" ? stop >= entry : stop <= entry) return "stopside";
  if (target !== null && (side === "buy" ? target <= entry : target >= entry)) return "targetside";
  if (!(riskPct > 0) || riskPct > maxRisk + 1e-9) return "risk";
  if (plan({ balance, riskPct, entry, stop, target }).notional > balance * MAX_LEVERAGE) return "leverage";
  return null;
}

export function close(p: Position, exit: number, time: number, exitReason: Trade["exitReason"]): Trade {
  const pnl = pnlAt(p, exit);
  return { ...p, exit, closedAt: time, pnl, r: p.risk ? pnl / p.risk : 0, exitReason };
}

/** If a bar touches both levels, the stop is assumed first (conservative). Gaps fill at the open. */
export function checkExit(p: Position, bar: Candle): Trade | null {
  const long = p.side === "buy";
  if (long ? bar.low <= p.stop : bar.high >= p.stop) return close(p, long ? Math.min(bar.open, p.stop) : Math.max(bar.open, p.stop), bar.time, "stop");
  if (p.target !== null && (long ? bar.high >= p.target : bar.low <= p.target)) return close(p, p.target, bar.time, "target");
  return null;
}

export function stats(trades: Trade[]) {
  const wins = trades.filter((t) => t.pnl > 0);
  const gross = wins.reduce((a, t) => a + t.pnl, 0);
  const loss = -trades.filter((t) => t.pnl < 0).reduce((a, t) => a + t.pnl, 0);
  const n = trades.length;
  return {
    total: n,
    winRate: n ? (wins.length / n) * 100 : 0,
    avgR: n ? trades.reduce((a, t) => a + t.r, 0) / n : 0,
    avgRiskPct: n ? trades.reduce((a, t) => a + t.riskPct, 0) / n : 0,
    plannedRR: n ? trades.reduce((a, t) => a + (t.target ? Math.abs(t.target - t.entry) / Math.abs(t.entry - t.stop) : 0), 0) / n : 0,
    profitFactor: loss ? gross / loss : null,
    pnl: trades.reduce((a, t) => a + t.pnl, 0),
  };
}

// ---------- Prop-firm style challenge ----------
export const RULES = { start: 10000, targetPct: 8, maxDrawdownPct: 10, dailyLossPct: 5, maxRiskPct: 1, maxOpenRiskPct: 2, minDays: 3 };
export type Challenge = { status: "active" | "passed" | "failed"; symbol: string; balance: number; day: number; dayStart: number; days: number[]; minEquity: number; why?: "drawdown" | "daily" };

export const newChallenge = (symbol: string): Challenge => ({ status: "active", symbol, balance: RULES.start, day: 0, dayStart: RULES.start, days: [], minEquity: RULES.start });

/** Rules are checked against equity (balance + floating P&L). */
export function evaluate(ch: Challenge, equity: number, openCount: number): Challenge {
  if (ch.status !== "active") return ch;
  const next = { ...ch, minEquity: Math.min(ch.minEquity, equity) };
  if (equity <= RULES.start * (1 - RULES.maxDrawdownPct / 100)) return { ...next, status: "failed", why: "drawdown" };
  if (equity <= ch.dayStart - RULES.start * (RULES.dailyLossPct / 100)) return { ...next, status: "failed", why: "daily" };
  if (openCount === 0 && ch.balance >= RULES.start * (1 + RULES.targetPct / 100) && ch.days.length >= RULES.minDays) return { ...next, status: "passed" };
  return next;
}
export const rollDay = (ch: Challenge, time: number): Challenge => {
  const day = Math.floor(time / 86400);
  return day === ch.day ? ch : { ...ch, day, dayStart: ch.balance };
};
