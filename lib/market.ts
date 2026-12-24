/** Deterministic SIMULATED market data. Nothing here is a real or live price. */
export type Candle = { time: number; open: number; high: number; low: number; close: number };
export type Instrument = { id: string; name: string; market: "Forex" | "Gold" | "Crypto" | "Stocks" | "Indices"; price: number; vol: number; digits: number; lot: number; unit: string };

export const INSTRUMENTS: Instrument[] = [
  { id: "EURUSD", name: "EUR/USD", market: "Forex", price: 1.085, vol: 0.0006, digits: 5, lot: 100000, unit: "lots" },
  { id: "GBPUSD", name: "GBP/USD", market: "Forex", price: 1.268, vol: 0.0007, digits: 5, lot: 100000, unit: "lots" },
  { id: "XAUUSD", name: "XAU/USD", market: "Gold", price: 2350, vol: 0.0011, digits: 2, lot: 100, unit: "lots" },
  { id: "BTCUSD", name: "BTC/USD", market: "Crypto", price: 62000, vol: 0.003, digits: 1, lot: 1, unit: "BTC" },
  { id: "ETHUSD", name: "ETH/USD", market: "Crypto", price: 3100, vol: 0.0035, digits: 2, lot: 1, unit: "ETH" },
  { id: "DTEC", name: "DEMO-TECH", market: "Stocks", price: 180, vol: 0.0022, digits: 2, lot: 1, unit: "shares" },
  { id: "DNRG", name: "DEMO-ENERGY", market: "Stocks", price: 74, vol: 0.0018, digits: 2, lot: 1, unit: "shares" },
  { id: "SIM500", name: "SIM 500", market: "Indices", price: 5200, vol: 0.0012, digits: 1, lot: 1, unit: "units" },
  { id: "SIM100", name: "SIM 100", market: "Indices", price: 18200, vol: 0.0016, digits: 1, lot: 1, unit: "units" },
];
export const instrument = (id: string) => INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0];

export const TIMEFRAMES = { "15m": 1, "1H": 4, "4H": 16, "1D": 96 } as const;
export type Timeframe = keyof typeof TIMEFRAMES;
export const BASE_SECONDS = 900;
export const HISTORY = 6000; // 15m bars visible when a replay session starts
export const TOTAL = 14000;

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, Candle[]>();
export function series(symbol: string, seed: number): Candle[] {
  const key = `${symbol}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ins = instrument(symbol);
  const r = rng(seed * 7919 + [...symbol].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const out: Candle[] = [];
  let price = ins.price, drift = 0;
  const start = Date.UTC(2024, 0, 1) / 1000;
  for (let i = 0; i < TOTAL; i++) {
    if (i % 160 === 0) drift = (r() - 0.5) * ins.vol * 0.35; // trend regimes
    const open = price;
    const pull = (Math.log(ins.price / price)) * 0.0008; // keeps prices plausible
    const close = open * Math.exp(drift + pull + (r() + r() + r() - 1.5) * ins.vol * 1.6);
    const high = Math.max(open, close) * (1 + r() * ins.vol * 0.8);
    const low = Math.min(open, close) * (1 - r() * ins.vol * 0.8);
    out.push({ time: start + i * BASE_SECONDS, open, high, low, close });
    price = close;
  }
  cache.set(key, out);
  return out;
}

/** Aggregates only the bars up to `cursor`, so higher timeframes never leak the future. */
export function aggregate(base: Candle[], cursor: number, tf: Timeframe): Candle[] {
  const span = TIMEFRAMES[tf] * BASE_SECONDS;
  const out: Candle[] = [];
  for (let i = 0; i <= cursor && i < base.length; i++) {
    const c = base[i];
    const time = c.time - (c.time % span);
    const last = out[out.length - 1];
    if (last && last.time === time) {
      last.high = Math.max(last.high, c.high);
      last.low = Math.min(last.low, c.low);
      last.close = c.close;
    } else out.push({ ...c, time });
  }
  return out;
}

export function sma(c: Candle[], n: number) {
  const out: { time: number; value: number }[] = [];
  let sum = 0;
  for (let i = 0; i < c.length; i++) {
    sum += c[i].close;
    if (i >= n) sum -= c[i - n].close;
    if (i >= n - 1) out.push({ time: c[i].time, value: sum / n });
  }
  return out;
}
