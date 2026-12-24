/** State transitions for the simulator. Pure functions of State, so they are testable. */
import { checkExit, close, evaluate, newChallenge, plan, pnlAt, Position, rollDay, RULES, Side, Trade, validate, Account, OrderError } from "./engine";
import { series, TOTAL } from "./market";
import { sessionOf, State } from "./state";
import { today } from "./game";
import { grant } from "./store-core";

export const priceOf = (s: State, symbol: string) => { const x = sessionOf(s, symbol); return series(symbol, x.seed)[x.cursor]; };
export const equity = (s: State, account: Account) =>
  (account === "practice" ? s.balance : s.challenge?.balance ?? 0) + s.positions.filter((p) => p.account === account).reduce((a, p) => a + pnlAt(p, priceOf(s, p.symbol).close), 0);

export type Order = { account: Account; symbol: string; side: Side; stop: number; target: number | null; riskPct: number; reason: string };
export type PlaceError = OrderError | "closed" | "openrisk";
export function place(s: State, o: Order): { state: State; error: PlaceError } {
  const fail = (error: PlaceError) => ({ state: s, error });
  const ch = s.challenge;
  if (o.account === "challenge" && (ch?.status !== "active" || ch.symbol !== o.symbol)) return fail("closed");
  const bar = priceOf(s, o.symbol);
  const balance = o.account === "practice" ? s.balance : ch!.balance;
  const error = validate(o.side, bar.close, o.stop, o.target, o.riskPct, balance, o.account === "challenge" ? RULES.maxRiskPct : 100);
  if (error) return fail(error);
  if (o.account === "challenge") {
    const open = s.positions.filter((p) => p.account === "challenge").reduce((a, p) => a + p.riskPct, 0);
    if (open + o.riskPct > RULES.maxOpenRiskPct + 1e-9) return fail("openrisk");
  }
  const pl = plan({ balance, riskPct: o.riskPct, entry: bar.close, stop: o.stop, target: o.target });
  const p: Position = { ...o, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, entry: bar.close, units: pl.units, risk: pl.riskAmount, openedAt: bar.time };
  let state: State = { ...s, positions: [...s.positions, p] };
  if (o.account === "challenge") {
    const rolled = rollDay(ch!, bar.time);
    state = { ...state, challenge: { ...rolled, days: rolled.days.includes(rolled.day) ? rolled.days : [...rolled.days, rolled.day] } };
  }
  return { state, error: null };
}

/** XP rewards process (stop, modest risk, sensible ratio, written reason), never profit, max 3 a day. */
export const isDisciplined = (t: Position) => t.riskPct <= 2.001 && t.target !== null && Math.abs(t.target - t.entry) / Math.abs(t.entry - t.stop) >= 1.5 - 1e-9 && t.reason.trim().length >= 10;

function book(s: State, closed: Trade[]): State {
  for (const tr of closed) {
    s = { ...s, positions: s.positions.filter((p) => p.id !== tr.id), trades: [...s.trades, tr] };
    if (tr.account === "practice") s = { ...s, balance: s.balance + tr.pnl };
    else if (s.challenge) s = { ...s, challenge: { ...s.challenge, balance: s.challenge.balance + tr.pnl } };
    // Closing by hand within the same candle earns nothing.
    if (isDisciplined(tr) && tr.closedAt > tr.openedAt) {
      const n = s.ledger.filter((e) => e.day === today() && e.key.startsWith("trade:")).length;
      if (n < 3) s = grant(s, `trade:${tr.id}`, 15, "Disciplined trade");
    }
  }
  return s;
}

function checkRules(s: State): State {
  if (s.challenge?.status !== "active") return s;
  const open = s.positions.filter((p) => p.account === "challenge");
  const ch = evaluate(s.challenge, equity(s, "challenge"), open.length);
  s = { ...s, challenge: ch };
  if (ch.status === "failed" && open.length) {
    const bar = priceOf(s, ch.symbol);
    s = book(s, open.map((p) => close(p, bar.close, bar.time, "rules")));
  }
  return s;
}

export function closePosition(s: State, id: string): State {
  const p = s.positions.find((x) => x.id === id);
  if (!p) return s;
  const bar = priceOf(s, p.symbol);
  return checkRules(book(s, [close(p, bar.close, bar.time, "manual")]));
}

/** Reveals `steps` base candles, filling stops and targets bar by bar. */
export function advance(s: State, symbol: string, steps: number): State {
  for (let i = 0; i < steps; i++) {
    const x = sessionOf(s, symbol);
    if (x.cursor >= TOTAL - 1) break;
    const cursor = x.cursor + 1;
    const bar = series(symbol, x.seed)[cursor];
    s = { ...s, sessions: { ...s.sessions, [symbol]: { ...x, cursor } } };
    if (s.challenge?.status === "active" && s.challenge.symbol === symbol) s = { ...s, challenge: rollDay(s.challenge, bar.time) };
    s = book(s, s.positions.filter((p) => p.symbol === symbol).map((p) => checkExit(p, bar)).filter((t): t is Trade => !!t));
    if (s.challenge?.symbol === symbol) s = checkRules(s);
  }
  return s;
}

export function newSession(s: State, symbol: string): State {
  if (s.positions.some((p) => p.symbol === symbol)) return s;
  const x = sessionOf(s, symbol);
  return { ...s, sessions: { ...s.sessions, [symbol]: { seed: x.seed + 1, cursor: 6000 } } };
}

export function startChallenge(s: State, symbol: string): State {
  s = { ...s, positions: s.positions.filter((p) => p.account !== "challenge"), trades: s.trades.filter((t) => t.account !== "challenge"), challenge: newChallenge(symbol) };
  return s.positions.some((p) => p.symbol === symbol) ? s : newSession(s, symbol);
}
