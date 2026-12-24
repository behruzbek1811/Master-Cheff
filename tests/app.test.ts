import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { checkExit, evaluate, newChallenge, plan, validate, Position } from "../lib/engine";
import { aggregate, series } from "../lib/market";
import { grade, Mark, scenario, SCENARIO_IDS } from "../lib/scenarios";
import { TOPICS, LEVELS, CLASSIC, SMC } from "../lib/content/topics";
import { en, choices } from "../lib/content/en";
import { uz, choices as uzChoices } from "../lib/content/uz";
import { PSYCH } from "../lib/content/psych";
import { uzUI } from "../lib/i18n/uz";
import { achievements, levelOpen, missions, shift } from "../lib/game";
import { demo, fresh } from "../lib/state";
import { advance, closePosition, place, priceOf, startChallenge } from "../lib/trading";

const pos: Position = { id: "a", account: "practice", symbol: "EURUSD", side: "buy", entry: 100, stop: 95, target: 110, units: 20, risk: 100, riskPct: 1, openedAt: 0, reason: "" };

test("position sizing and risk/reward", () => {
  const p = plan({ balance: 10000, riskPct: 1, entry: 100, stop: 95, target: 115 });
  assert.equal(p.units, 20); assert.equal(p.riskAmount, 100); assert.equal(p.reward, 300); assert.equal(p.rr, 3);
  assert.equal(plan({ balance: 10000, riskPct: 1, entry: 100, stop: 100, target: null }).valid, false);
});
test("order validation", () => {
  assert.equal(validate("buy", 100, 0, null, 1, 10000), "nostop");
  assert.equal(validate("buy", 100, 105, null, 1, 10000), "stopside");
  assert.equal(validate("sell", 100, 105, 110, 1, 10000), "targetside");
  assert.equal(validate("buy", 100, 95, 110, 2, 10000, 1), "risk");
  assert.equal(validate("buy", 100, 99.999, null, 1, 10000), "leverage");
});
test("stop wins when a bar hits both; gaps fill at open", () => {
  assert.equal(checkExit(pos, { time: 1, open: 100, high: 111, low: 94, close: 100 })!.pnl, -100);
  assert.equal(checkExit(pos, { time: 1, open: 90, high: 92, low: 89, close: 91 })!.exit, 90);
  assert.equal(checkExit(pos, { time: 1, open: 101, high: 111, low: 100, close: 110 })!.r, 2);
});
test("higher timeframes never include future bars", () => {
  const base = series("EURUSD", 1);
  for (const tf of ["1H", "4H", "1D"] as const) {
    const a = aggregate(base, 6001, tf), last = a[a.length - 1];
    assert.equal(last.close, base[6001].close);
  }
});
test("challenge rules", () => {
  const c = newChallenge("EURUSD");
  assert.equal(evaluate(c, 9000, 1).why, "drawdown");
  assert.equal(evaluate(c, 9500, 1).why, "daily");
  assert.equal(evaluate({ ...c, balance: 10800, days: [1, 2, 3] }, 10800, 0).status, "passed");
  assert.equal(evaluate({ ...c, balance: 10800, days: [1] }, 10800, 0).status, "active");
});
test("simulator flow: open, advance, close, balance matches history", () => {
  let s = fresh();
  const price = priceOf(s, "EURUSD").close;
  const r = place(s, { account: "practice", symbol: "EURUSD", side: "buy", stop: price * 0.99, target: price * 1.02, riskPct: 1, reason: "testing a planned trade" });
  assert.equal(r.error, null);
  s = advance(r.state, "EURUSD", 1);
  if (s.positions.length) s = closePosition(s, s.positions[0].id);
  assert.equal(s.trades.length, 1);
  assert.ok(Math.abs(s.balance - (10000 + s.trades[0].pnl)) < 1e-9);
  assert.equal(s.ledger.filter((e) => e.key.startsWith("trade:")).length, 1);
});
test("XP for trades is capped at 3 per day and needs a held candle", () => {
  let s = fresh();
  const open = () => { const p = priceOf(s, "EURUSD").close; s = place(s, { account: "practice", symbol: "EURUSD", side: "buy", stop: p * 0.98, target: p * 1.05, riskPct: 1, reason: "testing a planned trade" }).state; };
  open(); s = closePosition(s, s.positions[0].id);
  assert.equal(s.ledger.length, 0);
  for (let i = 0; i < 6; i++) { open(); s = advance(s, "EURUSD", 1); if (s.positions.length) s = closePosition(s, s.positions[0].id); }
  assert.equal(s.ledger.length, 3);
});
test("challenge blocks risk above 1%", () => {
  const s = startChallenge(fresh(), "EURUSD");
  const p = priceOf(s, "EURUSD").close;
  assert.equal(place(s, { account: "challenge", symbol: "EURUSD", side: "buy", stop: p * 0.99, target: null, riskPct: 2, reason: "" }).error, "risk");
});
test("every chart exercise is solvable and its answer is consistent", () => {
  for (const id of SCENARIO_IDS) {
    const { candles, answer: a } = scenario(id);
    for (const c of candles) assert.ok(c.high >= Math.max(c.open, c.close) && c.low <= Math.min(c.open, c.close), id);
    const m: Mark = a.type === "line" ? { type: "line", price: a.price } : a.type === "candle" ? { type: "candle", index: a.index } : a.type === "rect" ? { type: "rect", from: a.from, to: a.from + 2, top: a.top, bottom: a.bottom } : { type: "trend", a: a.a, b: a.b };
    assert.equal(grade(m, a), "correct", id);
  }
  const fvg = scenario("fvg").candles;
  assert.ok(fvg[7].low > fvg[5].high, "fvg gap exists");
  const bos = scenario("bos").candles;
  assert.ok(bos.slice(3).some((c) => c.close > bos[2].high), "bos level is broken by a close");
  const choch = scenario("choch").candles;
  assert.ok(choch.slice(8).some((c) => c.close < choch[6].low), "choch level is broken by a close");
  const sw = scenario("sweep").candles;
  assert.ok(sw[12].low < sw[6].low && sw[12].close > sw[2].low, "sweep closes back above");
});
test("content is complete in both languages", () => {
  const ids = new Set(TOPICS.map((t) => t.id));
  [...Object.values(LEVELS).flat(), ...CLASSIC, ...SMC].forEach((id) => assert.ok(ids.has(id), id));
  for (const t of TOPICS) for (const d of [en, uz]) { assert.ok(d[t.id]?.quiz.length === 3, t.id); }
  for (const t of TOPICS.filter((t) => !t.practice)) assert.ok(choices[t.id] && uzChoices[t.id], t.id);
  assert.deepEqual(PSYCH.en.map((c) => c.id), PSYCH.uz.map((c) => c.id));
});
test("every UI string has an Uzbek translation", () => {
  const files = ["app", "components"].flatMap((d) => (readdirSync(d, { recursive: true }) as string[]).filter((f) => f.endsWith("tsx")).map((f) => `${d}/${f}`));
  const keys = new Set<string>();
  for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) keys.add(m[1]);
  const s = demo(shift);
  [...achievements(s).flatMap((a) => [a.title, a.desc]), ...missions(s, "daily").map((m) => m.title), ...missions(s, "weekly").map((m) => m.title)].forEach((k) => keys.add(k));
  assert.deepEqual([...keys].filter((k) => !(k in uzUI)), []);
});
test("unlock progression", () => {
  assert.equal(levelOpen(fresh(), "intermediate"), false);
  assert.equal(levelOpen(demo(shift), "intermediate"), true);
  assert.equal(levelOpen(demo(shift), "advanced"), false);
});
