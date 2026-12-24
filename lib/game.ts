import { LEVELS, Level, SMC, CLASSIC } from "./content/topics";
import { stats } from "./engine";
import type { State } from "./state";

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const shift = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return today(d); };
export const totalXp = (s: State) => s.ledger.reduce((a, e) => a + e.xp, 0);
/** Level n needs 100·n more XP than level n-1. */
export function level(xp: number) {
  let lvl = 1, need = 100, rest = xp;
  while (rest >= need) { rest -= need; lvl++; need = lvl * 100; }
  return { lvl, into: rest, need };
}
export function streak(s: State) {
  const days = new Set(s.ledger.map((e) => e.day));
  let n = 0, i = days.has(today()) ? 0 : -1;
  while (days.has(shift(i))) { n++; i--; }
  return n;
}
export const done = (s: State, id: string) => !!s.lessons[id]?.completed;
const all = (s: State, ids: string[]) => ids.every((id) => done(s, id));
export function levelOpen(s: State, l: Level) {
  if (s.settings.unlockAll || l === "beginner") return true;
  if (l === "intermediate") return all(s, LEVELS.beginner);
  const avg = LEVELS.intermediate.reduce((a, id) => a + (s.lessons[id]?.score ?? 0), 0) / LEVELS.intermediate.length;
  return all(s, LEVELS.intermediate) && avg >= 0.8;
}
export const classicOpen = (s: State) => s.settings.unlockAll || all(s, LEVELS.beginner);
export const smcOpen = (s: State) => s.settings.unlockAll || all(s, [...LEVELS.beginner, "structure", "liquidity"]);
export function topicOpen(s: State, id: string) {
  if (s.settings.unlockAll || done(s, id)) return true;
  const lv = (Object.keys(LEVELS) as Level[]).find((l) => LEVELS[l].includes(id));
  if (lv && levelOpen(s, lv)) return true;
  return (CLASSIC.includes(id) && classicOpen(s)) || (SMC.includes(id) && smcOpen(s));
}

const count = (s: State, prefix: string, since: string) => s.ledger.filter((e) => e.key.startsWith(prefix) && e.day >= since).length;
export type Mission = { id: string; title: string; have: number; need: number; xp: number };
export function missions(s: State, period: "daily" | "weekly"): Mission[] {
  const since = period === "daily" ? today() : shift(-((new Date().getDay() + 6) % 7));
  const m = (id: string, title: string, prefix: string, need: number, xp: number): Mission => ({ id: `mission:${period}:${since}:${id}`, title, have: Math.min(need, count(s, prefix, since)), need, xp });
  return period === "daily"
    ? [m("lesson", "Complete a lesson", "lesson:", 1, 20), m("chart", "Solve a chart exercise", "chart:", 1, 15), m("mind", "Answer a psychology or risk scenario", "mind:", 1, 10), m("plan", "Close one well-planned trade", "trade:", 1, 15)]
    : [m("lessons", "Complete 3 lessons", "lesson:", 3, 60), m("charts", "Solve 5 chart exercises", "chart:", 5, 50), m("minds", "Make 4 disciplined decisions", "mind:", 4, 40)];
}

export type Achievement = { id: string; icon: string; title: string; desc: string; got: boolean };
export function achievements(s: State): Achievement[] {
  const n = Object.values(s.lessons).filter((l) => l.completed).length;
  const tr = s.trades;
  const a = (id: string, icon: string, title: string, desc: string, got: boolean) => ({ id, icon, title, desc, got });
  return [
    a("first", "🎓", "First steps", "Complete your first lesson", n >= 1),
    a("beginner", "📗", "Foundation built", "Finish the beginner level", all(s, LEVELS.beginner)),
    a("inter", "📘", "Structure reader", "Finish the intermediate level", all(s, LEVELS.intermediate)),
    a("adv", "🏛️", "Advanced analyst", "Finish the advanced level", all(s, LEVELS.advanced)),
    a("eye", "🎯", "Sharp eye", "Solve 10 chart exercises", s.ledger.filter((e) => e.key.startsWith("chart:")).length >= 10),
    a("risk", "🛡️", "Risk guardian", "5 trades in a row risking 2% or less", tr.length >= 5 && tr.slice(-5).every((t) => t.riskPct <= 2.001)),
    a("rr", "⚖️", "Good ratios", "Average planned R:R of 2+ over 5 trades", tr.length >= 5 && stats(tr.slice(-5)).plannedRR >= 2),
    a("mind", "🧠", "Cool head", "Solve every psychology scenario", s.ledger.filter((e) => e.key.startsWith("mind:p:")).length >= 8),
    a("streak", "🔥", "Seven days", "Keep a 7-day learning streak", streak(s) >= 7),
    a("prop", "🏆", "Disciplined pro", "Pass the trading challenge", s.challenge?.status === "passed"),
  ];
}
