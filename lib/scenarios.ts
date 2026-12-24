/** Hand-built teaching charts with exact, checkable answers. */
import { Candle, rng } from "./market";

export type Answer =
  | { type: "line"; price: number; tol: number }
  | { type: "rect"; from: number; top: number; bottom: number }
  | { type: "trend"; a: [number, number]; b: [number, number]; tol: number }
  | { type: "candle"; index: number };
export type Scenario = { candles: Candle[]; answer: Answer };

/** closes -> candles. Each open is the previous close; wicks are small and deterministic. */
function build(closes: number[], wicks: Record<number, [number?, number?]> = {}): Candle[] {
  const r = rng(11);
  let prev = closes[0] - 1;
  return closes.map((close, i) => {
    const open = prev;
    prev = close;
    const high = wicks[i]?.[0] ?? Math.max(open, close) + 0.25 + r() * 0.35;
    const low = wicks[i]?.[1] ?? Math.min(open, close) - 0.25 - r() * 0.35;
    return { time: Date.UTC(2024, 0, 1) / 1000 + i * 3600, open, high, low, close };
  });
}
const line = (c: Candle[], price: number): Answer => {
  const range = Math.max(...c.map((x) => x.high)) - Math.min(...c.map((x) => x.low));
  return { type: "line", price, tol: range * 0.045 };
};
const zone = (c: Candle[], i: number): Answer => ({ type: "rect", from: i, top: c[i].high, bottom: c[i].low });

function make(id: string): Scenario {
  switch (id) {
    case "support": { const c = build([110,108,105,101,104,108,111,107,103,101.2,105,109,112,108,104,101.1,106,110], {3:[undefined,100],9:[undefined,100.1],15:[undefined,100]}); return { candles: c, answer: line(c, 100) }; }
    case "resistance": { const c = build([100,103,107,110.8,106,103,105,108,110.6,107,104,102,106,109,110.9,106,103,101], {3:[112],8:[112],14:[112.1]}); return { candles: c, answer: line(c, 112) }; }
    case "trendline": { const c = build([103,101,105,109,112,108,106,110,115,118,114,111,116,121,124,120,116,121,126,129]); return { candles: c, answer: { type: "trend", a: [1, c[1].low], b: [16, c[16].low], tol: 2.2 } }; }
    case "breakout": { const c = build([101,104,108,109.5,105,102,106,109.4,106,103,107,109,115,118,116,119], {3:[110],7:[110],11:[110]}); return { candles: c, answer: { type: "candle", index: 12 } }; }
    case "engulfing": { const c = build([118,115,112,113,110,107,104,102,108.5,111,113,112,115], {}); return { candles: c, answer: { type: "candle", index: 8 } }; }
    case "hammer": { const c = build([120,117,114,115,111,108,105,105.6,109,112,111,114], {7:[105.9,99]}); return { candles: c, answer: { type: "candle", index: 7 } }; }
    case "doubletop": { const c = build([96,100,105,109,113,108,104,101,105,109,112.8,107,102,98,94,92], {4:[114],10:[114]}); return { candles: c, answer: line(c, c[7].low) }; }
    case "structure": { const c = build([100,104,108,105,103,108,113,110,107,112,118,115,112,117,122]); return { candles: c, answer: line(c, c[11 + 1].low) }; }
    case "ma": { const c = build([100,102,101,104,103,106,108,107,110,112,111,109,112,115,117,116,119,121,120,123,125,124,127]); return { candles: c, answer: { type: "candle", index: 11 } }; }
    case "bos": { const c = build([100,104,109,106,103,101,105,108,114,117,115,112,116]); return { candles: c, answer: line(c, c[2].high) }; }
    case "choch": { const c = build([100,106,103,110,107,114,111,118,115,112,108,106,109,105]); return { candles: c, answer: line(c, c[8 - 2].low) }; }
    case "bsl": { const c = build([101,105,109.6,106,103,107,109.7,105,102,106,108,104,107,113,108,104], {2:[110],6:[110.1],13:[114.5]}); return { candles: c, answer: line(c, 110.1) }; }
    case "ssl": { const c = build([112,108,103.4,107,110,106,103.3,108,111,107,105,108,104,104.5,110,114], {2:[undefined,103],6:[undefined,102.9],12:[undefined,100.5]}); return { candles: c, answer: line(c, 102.9) }; }
    case "sweep": { const c = build([112,108,103.4,107,110,106,103.3,108,111,107,105,108,104,109,113,117], {2:[undefined,103],6:[undefined,102.9],12:[108.5,99.5]}); return { candles: c, answer: { type: "candle", index: 12 } }; }
    case "ob": { const c = build([108,105,103,104,102,100,108,114,117,115,112,109,113]); return { candles: c, answer: zone(c, 5) }; }
    case "fvg": { const c = build([101,100,102,101,103,104,112,115,116,114,111,113,117], {5:[104.6,102.6],7:[115.8,110.5]}); return { candles: c, answer: { type: "rect", from: 5, top: 110.5, bottom: 104.6 } }; }
    case "inducement": { const c = build([100,104,108,112,116,113,111,114,117,120,116,113,115,112,108,105,111,118,123]); return { candles: c, answer: line(c, c[11].low) }; }
    case "range": { const c = build([101,100.5,104,108,113,117,119.5,116,113,115,111,108,106,109], {1:[undefined,100],6:[120]}); return { candles: c, answer: line(c, 110) }; }
    default: throw new Error("unknown scenario " + id);
  }
}
export const SCENARIO_IDS = ["support","resistance","trendline","breakout","engulfing","hammer","doubletop","structure","ma","bos","choch","bsl","ssl","sweep","ob","fvg","inducement","range"] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];
const cache: Record<string, Scenario> = {};
export const scenario = (id: ScenarioId) => (cache[id] ??= make(id));

export type Mark =
  | { type: "line"; price: number; label?: string; color?: string }
  | { type: "rect"; from: number; to: number; top: number; bottom: number; label?: string; color?: string }
  | { type: "trend"; a: [number, number]; b: [number, number]; label?: string; color?: string }
  | { type: "candle"; index: number; label?: string; color?: string };

export type Verdict = "correct" | "high" | "low" | "place" | "candle" | "angle";
export function grade(mark: Mark, ans: Answer): Verdict {
  if (ans.type === "line" && mark.type === "line") return Math.abs(mark.price - ans.price) <= ans.tol ? "correct" : mark.price > ans.price ? "high" : "low";
  if (ans.type === "candle" && mark.type === "candle") return Math.abs(mark.index - ans.index) === 0 ? "correct" : "candle";
  if (ans.type === "rect" && mark.type === "rect") {
    const inter = Math.max(0, Math.min(mark.top, ans.top) - Math.max(mark.bottom, ans.bottom));
    const union = Math.max(mark.top, ans.top) - Math.min(mark.bottom, ans.bottom);
    if (inter / union < 0.45) return (mark.top + mark.bottom) / 2 > (ans.top + ans.bottom) / 2 ? "high" : "low";
    return Math.abs(Math.min(mark.from, mark.to) - ans.from) <= 2 ? "correct" : "place";
  }
  if (ans.type === "trend" && mark.type === "trend") {
    const slope = (ans.b[1] - ans.a[1]) / (ans.b[0] - ans.a[0]);
    const at = (x: number) => ans.a[1] + slope * (x - ans.a[0]);
    const ok = [mark.a, mark.b].every(([x, y]) => Math.abs(y - at(x)) <= ans.tol) && Math.abs(mark.b[0] - mark.a[0]) >= 6;
    return ok ? "correct" : "angle";
  }
  return "candle";
}

/** Worked example for a lesson: same idea, different prices and position, so the exercise isn't pre-answered. */
export function example(id: ScenarioId): Scenario {
  const { candles, answer: a } = scenario(id);
  const lead = 5, f = (v: number) => v * 1.4 + 37, step = candles[1].time - candles[0].time;
  const head = candles.slice(0, lead).map((c) => ({ ...c })).reverse().map((c, i) => ({ time: candles[0].time - (lead - i) * step, open: f(c.close), close: f(c.open), high: f(c.high), low: f(c.low) }));
  const all = [...head, ...candles.map((c) => ({ time: c.time, open: f(c.open), high: f(c.high), low: f(c.low), close: f(c.close) }))];
  const answer: Answer = a.type === "line" ? { ...a, price: f(a.price) } : a.type === "candle" ? { ...a, index: a.index + lead } : a.type === "rect" ? { ...a, from: a.from + lead, top: f(a.top), bottom: f(a.bottom) } : { ...a, a: [a.a[0] + lead, f(a.a[1])], b: [a.b[0] + lead, f(a.b[1])] };
  return { candles: all, answer };
}
