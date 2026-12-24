"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import Chart from "./Chart";
import ChartExercise from "./ChartExercise";
import Choice from "./Choice";
import { Empty } from "./ui";
import { useStore, grant } from "@/lib/store";
import { topic } from "@/lib/content/topics";
import { textOf, choicesOf } from "@/lib/content";
import { example as workedExample, Mark } from "@/lib/scenarios";
import { topicOpen } from "@/lib/game";

export default function Lesson({ id }: { id: string }) {
  const { s, set, t, toast } = useStore();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [attempt, setAttempt] = useState(0);
  const tp = topic(id)!, tx = textOf(s.settings.lang, id), rec = s.lessons[id] ?? {};
  if (!topicOpen(s, id)) return <Empty text={t("This lesson is locked. Finish the earlier lessons first.")}><Link className="btn-primary" href="/academy/"><Lock size={15} />{t("Academy")}</Link></Empty>;
  const sc = workedExample(tp.scenario), a = sc.answer;
  const example: Mark[] = !tp.practice ? [] : a.type === "line" ? [{ type: "line", price: a.price }] : a.type === "candle" ? [{ type: "candle", index: a.index }] : a.type === "rect" ? [{ type: "rect", from: a.from, to: sc.candles.length - 1, top: a.top, bottom: a.bottom }] : [{ type: "trend", a: a.a, b: a.b }];

  /** A lesson completes when the exercise is solved and the best quiz score is at least 2 of 3. */
  const save = (patch: { exercise?: boolean; score?: number }) => {
    const next = { ...rec, ...patch, score: Math.max(rec.score ?? 0, patch.score ?? 0) };
    const finished = !!next.exercise && next.score >= 0.66;
    if (finished && !rec.completed) toast(`${t("Lesson complete")} · +50 XP`);
    set((p) => {
      let n = { ...p, lessons: { ...p.lessons, [id]: { ...next, completed: rec.completed || finished } } };
      if (patch.exercise && tp.practice) n = grant(n, `chart:${id}`, 15, tx.title);
      if (finished) n = grant(n, `lesson:${id}`, 50, tx.title);
      return n;
    });
  };
  const answer = (i: number, ok: boolean) => {
    const next = [...answers]; next[i] = ok; setAnswers(next);
    if (next.filter((x) => x !== undefined).length === tx.quiz.length) save({ score: next.filter(Boolean).length / tx.quiz.length });
  };
  const answered = answers.filter((x) => x !== undefined).length;

  return <div className="mx-auto max-w-3xl space-y-4">
    <Link href="/academy/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-green"><ArrowLeft size={15} />{t("Academy")}</Link>
    <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold">{tx.title}</h1>
      <span className={`rounded-full border px-3 py-1 text-xs ${rec.completed ? "border-green text-green" : "border-line text-muted"}`}>{rec.completed ? <><CheckCircle2 size={13} className="mr-1 inline" />{t("Completed")}</> : t("In progress · +50 XP")}</span></div>
    <section className="card"><h2 className="label mb-2">1 · {t("Explanation")}</h2>{tx.body.map((p) => <p key={p} className="mb-3 leading-relaxed">{p}</p>)}<p className="rounded-xl border-l-2 border-green bg-green/5 p-3 text-sm">{tx.tip}</p></section>
    <section className="card"><h2 className="label mb-2">2 · {t("Visual example")}</h2><Chart candles={sc.candles} marks={example} fit height={240} /><p className="mt-2 text-xs text-muted">{t("Illustrative chart built for this lesson; not real market data.")}</p></section>
    <section className="card"><h2 className="label mb-2">3 · {t("Interactive exercise")}{rec.exercise && " ✓"}</h2>
      {tp.practice ? <ChartExercise id={tp.scenario} task={tx.task} why={tx.why} onSolved={() => save({ exercise: true })} /> : <Choice seed={id + "x"} question={tx.task} options={choicesOf(s.settings.lang, id)} onPick={(ok) => ok && save({ exercise: true })} explain={(i) => (i === 0 ? tx.why : t("Not quite. Try another option."))} />}
    </section>
    <section className="card"><h2 className="label mb-3">4 · {t("Quiz")}{rec.score ? ` · ${t("best")} ${Math.round(rec.score * 100)}%` : ""}</h2>
      {tx.quiz.map(([q, ...opts], i) => <Choice key={`${attempt}-${i}`} seed={`${id}${i}${attempt}`} question={q} options={opts} onPick={(ok) => answers[i] === undefined && answer(i, ok)} explain={(sel) => (sel === 0 ? t("Correct!") : `${t("Correct answer")}: ${opts[0]}`)} />)}
      {answered === tx.quiz.length && <div className="flex flex-wrap items-center gap-3"><b>{t("Score")}: {answers.filter(Boolean).length}/{tx.quiz.length}</b><button className="btn-ghost" onClick={() => { setAnswers([]); setAttempt(attempt + 1); }}><RotateCcw size={15} />{t("Retake quiz")}</button></div>}
      {!rec.completed && <p className="mt-2 text-xs text-muted">{t("To complete: solve the exercise and score at least 2 of 3.")}</p>}
    </section>
  </div>;
}
