"use client";
import { useMemo, useState } from "react";
import { RotateCcw, Check, Eye } from "lucide-react";
import Chart, { ChartPoint } from "./Chart";
import { grade, Mark, scenario, ScenarioId, Verdict } from "@/lib/scenarios";
import { sma } from "@/lib/market";
import { useStore } from "@/lib/store";

const HINT = { line: "Tap the chart to place your horizontal line.", rect: "Tap two opposite corners to draw the rectangle.", trend: "Tap two points to draw the trendline.", candle: "Tap a candle to select it." };
const FEEDBACK: Record<Verdict, string> = { correct: "Correct!", high: "Not quite: your mark is too high.", low: "Not quite: your mark is too low.", place: "Right price area, but it starts at the wrong candle.", candle: "Not quite: that is a different candle.", angle: "Not quite: the line does not follow the swing lows, or the points are too close together." };

export default function ChartExercise({ id, task, why, onSolved }: { id: ScenarioId; task: string; why: string; onSolved: () => void }) {
  const { t } = useStore();
  const sc = scenario(id), ans = sc.answer;
  const [mark, setMark] = useState<Mark | null>(null);
  const [first, setFirst] = useState<ChartPoint | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [reveal, setReveal] = useState(false);
  const overlays = useMemo(() => (id === "ma" ? [{ color: "#5aa9ff", data: sma(sc.candles, 5) }] : []), [id, sc]);

  const pick = (p: ChartPoint) => {
    if (verdict === "correct" || reveal) return;
    setVerdict(null);
    if (ans.type === "line") return setMark({ type: "line", price: p.price });
    if (ans.type === "candle") return setMark({ type: "candle", index: p.index });
    if (!first) { setFirst(p); setMark({ type: "candle", index: p.index }); return; }
    setFirst(null);
    if (ans.type === "rect") setMark({ type: "rect", from: Math.min(first.index, p.index), to: Math.max(first.index, p.index), top: Math.max(first.price, p.price), bottom: Math.min(first.price, p.price) });
    else { const [a, b] = first.index <= p.index ? [first, p] : [p, first]; setMark({ type: "trend", a: [a.index, a.price], b: [b.index, b.price] }); }
  };
  const solution: Mark = ans.type === "line" ? { type: "line", price: ans.price } : ans.type === "candle" ? { type: "candle", index: ans.index } : ans.type === "rect" ? { type: "rect", from: ans.from, to: sc.candles.length - 1, top: ans.top, bottom: ans.bottom } : { type: "trend", a: ans.a, b: ans.b };
  const marks: Mark[] = [];
  if (mark) marks.push({ ...mark, color: verdict === "correct" ? "#00d395" : verdict ? "#ff5c64" : "#f5c451" });
  if (reveal) marks.push({ ...solution, color: "#5aa9ff", label: t("Answer") });
  const complete = mark && !first;

  return (
    <div>
      <p className="font-medium">{task}</p>
      <p className="mb-2 text-xs text-muted">{t(HINT[ans.type])}</p>
      <Chart candles={sc.candles} marks={marks} overlays={overlays} onPick={pick} fit height={320} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-primary" disabled={!complete || verdict !== null || reveal} onClick={() => { const v = grade(mark!, ans); setVerdict(v); if (v === "correct") onSolved(); }}><Check size={16} />{t("Check answer")}</button>
        <button className="btn-ghost" onClick={() => { setMark(null); setFirst(null); setVerdict(null); setReveal(false); }}><RotateCcw size={16} />{t("Clear")}</button>
        {verdict && verdict !== "correct" && <button className="btn-ghost" onClick={() => setReveal(true)}><Eye size={16} />{t("Show answer")}</button>}
      </div>
      {(verdict || reveal) && <div role="status" className={`fade mt-3 rounded-xl border p-3 text-sm ${verdict === "correct" ? "border-green/50 bg-green/10" : "border-danger/50 bg-danger/10"}`}>
        <b>{t(FEEDBACK[verdict ?? "candle"])}</b> {(verdict === "correct" || reveal) ? why : t("Try again, or show the answer.")}
      </div>}
    </div>
  );
}
