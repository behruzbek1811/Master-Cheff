"use client";
import Link from "next/link";
import { useState } from "react";
import Missions from "@/components/Missions";
import { Bar, money, Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { RULES, stats } from "@/lib/engine";
import { instrument, INSTRUMENTS } from "@/lib/market";
import { equity, startChallenge } from "@/lib/trading";

export default function Challenges() {
  const { s, set, t } = useStore();
  const [symbol, setSymbol] = useState("EURUSD");
  const [confirm, setConfirm] = useState(false);
  const ch = s.challenge;
  const eq = ch ? equity(s, "challenge") : RULES.start;
  const trades = s.trades.filter((x) => x.account === "challenge"), st = stats(trades);
  const reasons = trades.length ? trades.filter((x) => x.reason.trim().length >= 10).length / trades.length : 0;
  const worstDd = ch ? ((RULES.start - ch.minEquity) / RULES.start) * 100 : 0;
  // Score rewards process only: protection, written reasons and planned ratio. Profit is not scored.
  const score = trades.length ? Math.round(Math.max(0, 40 * (1 - worstDd / RULES.maxDrawdownPct)) + 30 * reasons + 30 * Math.min(1, st.plannedRR / 2)) : null;
  const rules = [t("Profit objective: +{n}%", { n: RULES.targetPct }), t("Maximum drawdown: {n}%", { n: RULES.maxDrawdownPct }), t("Daily loss limit: {n}%", { n: RULES.dailyLossPct }), t("Stop loss required; max {a}% risk per trade, {b}% open", { a: RULES.maxRiskPct, b: RULES.maxOpenRiskPct }), t("Trade on at least {n} different replay days", { n: RULES.minDays })];
  const meter = (label: string, value: number, max: number, danger?: boolean) => <div className="mb-3"><div className="num mb-1 flex justify-between text-sm"><span>{t(label)}</span><span>{value.toFixed(danger ? 2 : 0)} / {max}{label === "Trading days" ? "" : "%"}</span></div><Bar value={value} max={max} danger={danger} /></div>;
  return <>
    <Title title={t("Challenges")} sub={t("A virtual prop-firm test of discipline. No fees, no real money, no rewards to cash out.")} />
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card lg:col-span-2">
        <h2 className="mb-2 font-bold">{t("Virtual prop challenge")} · {money(RULES.start, 0)}</h2>
        <ul className="mb-4 list-disc pl-5 text-sm text-muted">{rules.map((r) => <li key={r}>{r}</li>)}</ul>
        {ch && <>
          <p className="mb-3">{t("Status")}: <b className={ch.status === "failed" ? "text-danger" : "text-green"}>{t(ch.status)}</b> · {instrument(ch.symbol).name} · {t("Equity")} <span className="num">{money(eq)}</span></p>
          {ch.why && <p className="mb-3 text-sm text-danger">{t(ch.why === "daily" ? "The daily loss limit was hit. Review your risk before trying again." : "Maximum drawdown was hit. Review your risk before trying again.")}</p>}
          {meter("Profit objective", Math.max(0, ((ch.balance - RULES.start) / RULES.start) * 100), RULES.targetPct)}
          {meter("Drawdown used", Math.max(0, ((RULES.start - eq) / RULES.start) * 100), RULES.maxDrawdownPct, true)}
          {meter("Daily loss used", Math.max(0, ((ch.dayStart - eq) / RULES.start) * 100), RULES.dailyLossPct, true)}
          {meter("Trading days", ch.days.length, RULES.minDays)}
          {score !== null && <p className="mb-3 text-sm">{t("Discipline score")}: <b className="num">{score}/100</b> <span className="text-muted">({t("protection, written reasons, planned R:R")})</span></p>}
        </>}
        <div className="flex flex-wrap gap-2">
          {ch?.status === "active" && <Link className="btn-primary" href="/simulator/?account=challenge">{t("Trade the challenge")}</Link>}
          <select aria-label={t("Market")} className="input !w-auto" value={symbol} onChange={(e) => setSymbol(e.target.value)}>{INSTRUMENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select>
          <button className={ch?.status === "active" ? "btn-ghost" : "btn-primary"} onClick={() => { if (ch?.status === "active" && !confirm) return setConfirm(true); set((x) => startChallenge(x, symbol)); setConfirm(false); }}>{t(confirm ? "Confirm: erase current attempt" : ch ? "Restart challenge" : "Start challenge")}</button>
        </div>
      </div>
      <div className="space-y-4"><Missions period="weekly" /><Missions period="daily" /></div>
    </div>
  </>;
}
