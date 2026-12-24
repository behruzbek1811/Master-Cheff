"use client";
import { useState } from "react";
import Choice from "@/components/Choice";
import { Bar, money, Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { plan, MAX_LEVERAGE } from "@/lib/engine";
import { RISK_CASES } from "@/lib/content/risk";

export default function Risk() {
  const { s, t, award } = useStore();
  const [v, setV] = useState({ balance: "10000", riskPct: "1", entry: "100", stop: "95", target: "110" });
  const n = { balance: +v.balance, riskPct: +v.riskPct, entry: +v.entry, stop: +v.stop, target: v.target ? +v.target : null };
  const p = plan(n);
  const wrongSide = p.valid && n.target !== null && (p.side === "buy" ? n.target <= n.entry : n.target >= n.entry);
  const after = (k: number) => 100 * Math.pow(1 - Math.min(99, Math.max(0, n.riskPct || 0)) / 100, k);
  const fields = [["balance", "Account balance ($)"], ["riskPct", "Risk %"], ["entry", "Entry price"], ["stop", "Stop-loss price"], ["target", "Take-profit price"]] as const;
  const out = [["Direction", p.valid ? t(p.side === "buy" ? "Buy" : "Sell") : "—"], ["Position size (units)", p.valid ? p.units.toLocaleString("en-US", { maximumFractionDigits: 4 }) : "—"], ["Potential loss", p.valid ? money(p.riskAmount) : "—"], ["Potential profit", p.valid && n.target && !wrongSide ? money(p.reward) : "—"], ["Risk/reward", p.valid && n.target && !wrongSide ? `1:${p.rr.toFixed(2)}` : "—"], ["Break-even win rate", p.valid && p.rr && !wrongSide ? `${(100 / (1 + p.rr)).toFixed(0)}%` : "—"]];
  return <>
    <Title title={t("Risk Management Lab")} sub={t("You cannot control the market, but you can control how much one idea can cost you.")} />
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card"><h2 className="mb-3 font-bold">{t("Position calculator")}</h2>
        <div className="grid grid-cols-2 gap-3">{fields.map(([k, label]) => <label key={k}><span className="label">{t(label)}</span><input className="input" type="number" step="any" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} data-testid={k} /></label>)}</div>
        {!p.valid && <p role="alert" className="mt-3 text-sm text-danger">{t("Enter positive numbers; entry and stop must differ.")}</p>}
        {wrongSide && <p role="alert" className="mt-3 text-sm text-danger">{t("Take profit is on the wrong side of the entry.")}</p>}
        <dl className="mt-4 grid grid-cols-2 gap-2">{out.map(([k, val]) => <div key={k} className="rounded-xl bg-bg p-3"><dt className="label">{t(k)}</dt><dd className="num text-lg font-bold">{val}</dd></div>)}</dl>
        {p.valid && p.notional > n.balance * MAX_LEVERAGE && <p className="mt-2 text-xs text-[#f5c451]">{t("This size needs more than 30× leverage.")}</p>}
      </div>
      <div className="card"><h2 className="mb-1 font-bold">{t("Why it matters")}</h2><p className="mb-4 text-sm text-muted">{t("Balance left after a losing streak at your risk level:")}</p>
        {[3, 5, 10, 20].map((k) => <div key={k} className="mb-3"><div className="num mb-1 flex justify-between text-sm"><span>{t("{n} losses in a row", { n: k })}</span><span>{after(k).toFixed(1)}%</span></div><Bar value={after(k)} max={100} danger={after(k) < 75} /></div>)}
        <p className="text-sm text-muted">{t("After losing {a}% you need a {b}% gain to recover.", { a: (100 - after(10)).toFixed(0), b: (10000 / after(10) - 100).toFixed(0) })}</p>
      </div>
    </div>
    <h2 className="mb-3 mt-6 text-lg font-bold">{t("Choose the disciplined option")}</h2>
    <div className="grid gap-4 md:grid-cols-2">{RISK_CASES.map((c) => <div key={c.id} className="card">
      <Choice key={s.settings.lang} seed={c.id} question={t(c.q)} options={c.options.map((o) => t(o))} onPick={(ok) => ok && award(`mind:r:${c.id}`, 15, "Risk decision")} explain={(i) => (i === 0 ? t(c.why) : t("That increases the damage a bad run can do. Try again."))} />
    </div>)}</div>
  </>;
}
