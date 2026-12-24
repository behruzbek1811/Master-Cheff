"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Pause, Play, SkipForward, FastForward, Shuffle } from "lucide-react";
import Chart, { ChartPoint } from "./Chart";
import { Empty, money, SimBadge, Stat, Tip, Title } from "./ui";
import { useStore } from "@/lib/store";
import { aggregate, instrument, INSTRUMENTS, series, sma, TIMEFRAMES, Timeframe, TOTAL } from "@/lib/market";
import { Account, plan, pnlAt, Side, RULES } from "@/lib/engine";
import { advance, closePosition, equity, isDisciplined, newSession, place, PlaceError } from "@/lib/trading";
import { sessionOf, State } from "@/lib/state";
import type { Mark } from "@/lib/scenarios";

const ERR: Record<NonNullable<PlaceError>, string> = { nostop: "A stop loss is required.", stopside: "Stop must be below entry for a Buy and above it for a Sell.", targetside: "Take profit must be above entry for a Buy and below it for a Sell.", risk: "Risk is zero or above the allowed limit.", leverage: "Position too large (over 30× balance). Widen the stop or lower risk.", closed: "The challenge is not active for this market.", openrisk: "Total open risk would exceed the challenge limit." };

export default function Simulator() {
  const { s, set, t, toast } = useStore();
  const q = useSearchParams();
  const challenge = q.get("account") === "challenge" && !!s.challenge;
  const account: Account = challenge ? "challenge" : "practice";
  const [picked, setSymbol] = useState("EURUSD");
  const symbol = challenge ? s.challenge!.symbol : picked;
  const [tf, setTf] = useState<Timeframe>("15m");
  const [side, setSide] = useState<Side>("buy");
  const [stop, setStop] = useState(""), [target, setTarget] = useState(""), [risk, setRisk] = useState("1"), [reason, setReason] = useState("");
  const [error, setError] = useState<PlaceError>(null);
  const [playing, setPlaying] = useState(false);
  const [showMa, setShowMa] = useState(false);
  const [tool, setTool] = useState<"none" | "line" | "rect" | "stop" | "target">("none");
  const [drawings, setDrawings] = useState<Record<string, Mark[]>>({});
  const [first, setFirst] = useState<ChartPoint | null>(null);

  const ins = instrument(symbol), ses = sessionOf(s, symbol);
  const all = useMemo(() => aggregate(series(symbol, ses.seed), ses.cursor, tf), [symbol, ses.seed, ses.cursor, tf]);
  const candles = useMemo(() => all.slice(-300), [all]);
  const offset = all.length - candles.length;
  const overlays = useMemo(() => (showMa ? [{ color: "#5aa9ff", data: sma(all, 20).filter((d) => d.time >= candles[0].time) }] : []), [showMa, all, candles]);
  const price = series(symbol, ses.seed)[ses.cursor].close;
  const f = (n: number) => n.toFixed(ins.digits);
  const balance = challenge ? s.challenge!.balance : s.balance;
  const eq = equity(s, account);
  const pv = plan({ balance, riskPct: +risk, entry: price, stop: +stop, target: target ? +target : null });
  const positions = s.positions.filter((p) => p.account === account);
  const history = s.trades.filter((x) => x.account === account).slice().reverse();
  const ended = ses.cursor >= TOTAL - 1;

  /** Applies a transition and reports any trades it closed. */
  const run = (fn: (x: State) => State) => {
    const next = fn(s);
    const closed = next.trades.slice(s.trades.length);
    if (closed.length) toast(closed.map((c) => `${t(c.exitReason)}: ${money(c.pnl)} (${c.r.toFixed(2)}R)`).join(" · "));
    set(fn);
  };
  const next = () => run((x) => advance(x, symbol, TIMEFRAMES[tf]));

  useEffect(() => {
    if (!playing) return;
    if (ended) { setPlaying(false); return; }
    const id = setTimeout(next, 700);
    return () => clearTimeout(id);
  });
  useEffect(() => { setStop(""); setTarget(""); setError(null); setPlaying(false); setFirst(null); }, [symbol, ses.seed]);

  const submit = () => {
    const r = place(s, { account, symbol, side, stop: +stop, target: target ? +target : null, riskPct: +risk, reason });
    setError(r.error);
    if (!r.error) { set((x) => place(x, { account, symbol, side, stop: +stop, target: target ? +target : null, riskPct: +risk, reason }).state); setReason(""); setStop(""); setTarget(""); toast(t("Position opened")); }
  };
  const suggest = (sd: Side) => {
    setSide(sd); setError(null);
    const recent = candles.slice(-20);
    const range = recent.reduce((a, c) => a + c.high - c.low, 0) / recent.length;
    const d = sd === "buy" ? 1 : -1;
    setStop(f(price - d * range * 2)); setTarget(f(price + d * range * 4));
  };
  const onPick = (p: ChartPoint) => {
    if (tool === "stop") { setStop(f(p.price)); setTool("none"); }
    else if (tool === "target") { setTarget(f(p.price)); setTool("none"); }
    else if (tool === "line") setDrawings((d) => ({ ...d, [symbol + tf]: [...(d[symbol + tf] ?? []), { type: "line", price: p.price }] }));
    else if (tool === "rect") {
      const at = { index: p.index + offset, price: p.price };
      if (!first) return setFirst(at);
      setDrawings((d) => ({ ...d, [symbol + tf]: [...(d[symbol + tf] ?? []), { type: "rect", from: Math.min(first.index, at.index), to: Math.max(first.index, at.index), top: Math.max(first.price, at.price), bottom: Math.min(first.price, at.price) }] }));
      setFirst(null);
    }
  };
  const marks: Mark[] = [
    ...(drawings[symbol + tf] ?? []).map((m): Mark => (m.type === "rect" ? { ...m, from: m.from - offset, to: m.to - offset } : m)),
    ...positions.filter((p) => p.symbol === symbol).flatMap((p): Mark[] => [
      { type: "line", price: p.entry, color: "#f4f7fa", label: `${t(p.side === "buy" ? "Buy" : "Sell")} ${f(p.entry)}` },
      { type: "line", price: p.stop, color: "#ff5c64", label: "SL" },
      ...(p.target ? [{ type: "line", price: p.target, color: "#00d395", label: "TP" } as Mark] : []),
    ]),
    ...(+stop > 0 ? [{ type: "line", price: +stop, color: "#ff5c6488", label: t("Planned SL") } as Mark] : []),
    ...(+target > 0 ? [{ type: "line", price: +target, color: "#00d39588", label: t("Planned TP") } as Mark] : []),
  ];
  const ready = { riskPct: +risk, target: target ? +target : null, entry: price, stop: +stop, reason };

  return <>
    <Title title={t(challenge ? "Challenge account" : "Trading Simulator")} sub={t("Replay mode: decide first, then reveal the next candle.")}><SimBadge /></Title>
    {challenge && <div className="card mb-3 flex flex-wrap items-center justify-between gap-2 text-sm"><span>{t("Status")}: <b className={s.challenge!.status === "failed" ? "text-danger" : "text-green"}>{t(s.challenge!.status)}</b> · {t("Max risk per trade")} {RULES.maxRiskPct}%</span><Link className="btn-ghost" href="/challenges/">{t("View rules and progress")}</Link></div>}
    <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label={t("Balance")} value={<span data-testid="balance">{money(balance)}</span>} />
      <Stat label={t("Equity")} value={money(eq)} tone={eq > balance ? "up" : eq < balance ? "down" : undefined} hint={t("Balance plus profit or loss of open positions.")} />
      <Stat label={`${ins.name} · ${t("replay price")}`} value={f(price)} />
      <Stat label={t("Open positions")} value={positions.length} />
    </div>
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="card min-w-0 !p-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <select aria-label={t("Market")} className="input !w-auto" value={symbol} disabled={challenge} onChange={(e) => setSymbol(e.target.value)}>
            {[...new Set(INSTRUMENTS.map((i) => i.market))].map((m) => <optgroup key={m} label={t(m)}>{INSTRUMENTS.filter((i) => i.market === m).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</optgroup>)}
          </select>
          {(Object.keys(TIMEFRAMES) as Timeframe[]).map((k) => <button key={k} className={`${k === tf ? "btn-on" : "btn-ghost"} !px-2.5 !py-1`} onClick={() => { setTf(k); setFirst(null); }}>{k}</button>)}
          <button className={`${showMa ? "btn-on" : "btn-ghost"} !px-2.5 !py-1`} onClick={() => setShowMa(!showMa)}>SMA 20</button>
          <button className={`${tool === "line" ? "btn-on" : "btn-ghost"} !px-2.5 !py-1`} onClick={() => setTool(tool === "line" ? "none" : "line")}>— {t("Line")}</button>
          <button className={`${tool === "rect" ? "btn-on" : "btn-ghost"} !px-2.5 !py-1`} onClick={() => { setFirst(null); setTool(tool === "rect" ? "none" : "rect"); }}>▭ {t("Zone")}</button>
          {!!drawings[symbol + tf]?.length && <button className="btn-ghost !px-2.5 !py-1" onClick={() => setDrawings((d) => ({ ...d, [symbol + tf]: [] }))}>{t("Clear")}</button>}
        </div>
        <Chart candles={candles} marks={marks} overlays={overlays} digits={ins.digits} height={420} keepLevels onPick={tool === "none" ? undefined : onPick} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button className="btn-primary" onClick={next} disabled={ended}><SkipForward size={16} />{t("Next candle")}</button>
          <button className="btn-ghost" onClick={() => setPlaying(!playing)} disabled={ended}>{playing ? <Pause size={16} /> : <Play size={16} />}{t(playing ? "Pause" : "Play")}</button>
          <button className="btn-ghost" onClick={() => run((x) => advance(x, symbol, TIMEFRAMES[tf] * 10))} disabled={ended}><FastForward size={16} />+10</button>
          {!challenge && <button className="btn-ghost" disabled={s.positions.some((p) => p.symbol === symbol)} title={t("Close open positions first.")} onClick={() => { set((x) => newSession(x, symbol)); setDrawings({}); }}><Shuffle size={16} />{t("New session")}</button>}
          {ended && <span className="text-sm text-muted">{t("End of this data set. Start a new session.")}</span>}
        </div>
      </div>
      <div className="card space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button className={side === "buy" ? "btn-primary" : "btn-ghost"} onClick={() => suggest("buy")}>{t("Buy")}</button>
          <button className={side === "sell" ? "btn-danger" : "btn-ghost"} onClick={() => suggest("sell")}>{t("Sell")}</button>
        </div>
        <p className="text-xs text-muted">{t("Entry (market)")}: <b className="num text-ink">{f(price)}</b></p>
        {([["stop", "Stop loss", stop, setStop], ["target", "Take profit", target, setTarget]] as const).map(([key, label, val, setVal]) => <label key={key} className="block"><span className="label">{t(label)}</span>
          <div className="flex gap-1"><input className="input" inputMode="decimal" value={val} onChange={(e) => { setVal(e.target.value); setError(null); }} /><button type="button" className={`${tool === key ? "btn-on" : "btn-ghost"} !px-2 !text-xs`} onClick={() => setTool(tool === key ? "none" : key)}>{t("Pick")}</button></div></label>)}
        <label className="block"><span className="label flex items-center gap-1">{t("Risk %")} <Tip text={t("Share of the balance you lose if the stop is hit.")} /></span><input className="input" type="number" step="0.25" min="0.1" value={risk} onChange={(e) => { setRisk(e.target.value); setError(null); }} /></label>
        <label className="block"><span className="label">{t("Why this trade?")}</span><textarea className="input !font-sans" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("e.g. pullback to support in an uptrend")} /></label>
        <dl className="num grid grid-cols-2 gap-1 rounded-xl bg-bg p-3 text-xs">
          <dt className="text-muted">{t("Position size")}</dt><dd className="text-right">{pv.valid ? `${(pv.units / ins.lot).toFixed(ins.lot >= 100 ? 2 : 4)} ${t(ins.unit)}` : "—"}</dd>
          <dt className="text-muted">{t("Potential loss")}</dt><dd className="text-right text-danger">{pv.valid ? money(pv.riskAmount) : "—"}</dd>
          <dt className="text-muted">{t("Potential profit")}</dt><dd className="text-right text-green">{pv.valid && target ? money(pv.reward) : "—"}</dd>
          <dt className="text-muted">{t("Risk/reward")}</dt><dd className="text-right">{pv.valid && target ? `1:${pv.rr.toFixed(2)}` : "—"}</dd>
        </dl>
        {+risk > 2 && <p className="text-xs text-[#f5c451]">{t("Above 2% risk a short losing streak does serious damage.")}</p>}
        {error && <p role="alert" className="text-sm text-danger">{t(ERR[error])}</p>}
        <button className={`${side === "buy" ? "btn-primary" : "btn-danger"} w-full`} onClick={submit} disabled={challenge && s.challenge!.status !== "active"}>{t(side === "buy" ? "Open Buy" : "Open Sell")}</button>
        <p className="text-xs text-muted">{isDisciplined(ready as never) ? `✓ ${t("Disciplined plan: earns XP when closed after at least one candle.")}` : t("XP needs: risk ≤2%, R:R ≥1.5 and a written reason.")}</p>
      </div>
    </div>
    <div className="card mt-3"><h2 className="mb-2 font-bold">{t("Open positions")}</h2>
      {!positions.length ? <Empty text={t("No open positions. Analyse the chart, then plan a trade.")} /> : <Table head={["Market", "Side", "Entry", "SL", "TP", "P&L", ""]} t={t}>
        {positions.map((p) => { const d = instrument(p.symbol).digits; const px = series(p.symbol, sessionOf(s, p.symbol).seed)[sessionOf(s, p.symbol).cursor].close; const v = pnlAt(p, px); return <tr key={p.id} className="border-t border-line">
          <td>{instrument(p.symbol).name}</td><td>{t(p.side === "buy" ? "Buy" : "Sell")}</td><td>{p.entry.toFixed(d)}</td><td>{p.stop.toFixed(d)}</td><td>{p.target?.toFixed(d) ?? "—"}</td><td className={v >= 0 ? "text-green" : "text-danger"}>{money(v)}</td>
          <td><button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => run((x) => closePosition(x, p.id))}>{t("Close")}</button></td></tr>; })}
      </Table>}
    </div>
    <div className="card mt-3"><h2 className="mb-2 font-bold">{t("Trade history")}</h2>
      {!history.length ? <Empty text={t("Closed trades will appear here.")} /> : <Table head={["Market", "Side", "Entry", "Exit", "Exit by", "R", "P&L"]} t={t}>
        {history.slice(0, 25).map((p) => { const d = instrument(p.symbol).digits; return <tr key={p.id} className="border-t border-line" title={p.reason}>
          <td>{instrument(p.symbol).name}</td><td>{t(p.side === "buy" ? "Buy" : "Sell")}</td><td>{p.entry.toFixed(d)}</td><td>{p.exit.toFixed(d)}</td><td>{t(p.exitReason)}</td><td>{p.r.toFixed(2)}</td><td className={p.pnl >= 0 ? "text-green" : "text-danger"}>{money(p.pnl)}</td></tr>; })}
      </Table>}
    </div>
    <p className="mt-2 text-xs text-muted">{t("Simplified model: no spread, commission or swap; if one candle touches both SL and TP, the stop is filled.")}</p>
  </>;
}
function Table({ head, children, t }: { head: string[]; children: React.ReactNode; t: (k: string) => string }) {
  return <div className="overflow-x-auto"><table className="num w-full min-w-[560px] text-left text-sm [&_td]:py-2 [&_td]:pr-3"><thead><tr className="label">{head.map((h, i) => <th key={i} className="pb-1 font-medium">{h && t(h)}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}
