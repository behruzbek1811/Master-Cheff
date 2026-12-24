"use client";
import { useEffect, useRef, useState } from "react";
import { CandlestickSeries, createChart, IChartApi, ISeriesApi, LineSeries, UTCTimestamp } from "lightweight-charts";
import type { Candle } from "@/lib/market";
import type { Mark } from "@/lib/scenarios";

export type ChartPoint = { index: number; price: number };
type Props = { candles: Candle[]; marks?: Mark[]; overlays?: { color: string; data: { time: number; value: number }[] }[]; onPick?: (p: ChartPoint) => void; height?: number; digits?: number; fit?: boolean; keepLevels?: boolean };
const G = "#00d395", R = "#ff5c64";

export default function Chart({ candles, marks = [], overlays = [], onPick, height = 340, digits = 2, fit, keepLevels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ chart: IChartApi; candle: ISeriesApi<"Candlestick">; lines: ISeriesApi<"Line">[] } | null>(null);
  const pick = useRef(onPick); pick.current = onPick;
  const count = useRef(candles.length); count.current = candles.length;
  const [, tick] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    let raf = 0;
    try {
      const chart = createChart(host.current!, {
        autoSize: true,
        layout: { background: { color: "transparent" }, textColor: "#8996a3", attributionLogo: true },
        grid: { vertLines: { color: "#1a2630" }, horzLines: { color: "#1a2630" } },
        rightPriceScale: { borderColor: "#22313d" },
        timeScale: { borderColor: "#22313d", timeVisible: true },
      });
      const candle = chart.addSeries(CandlestickSeries, { upColor: G, downColor: R, borderVisible: false, wickUpColor: G, wickDownColor: R });
      api.current = { chart, candle, lines: [] };
      // Own tap detection: the library treats quick successive taps as a double-click and drops them.
      const el = host.current!;
      let down: { x: number; y: number } | null = null;
      el.onpointerdown = (e) => { down = { x: e.clientX, y: e.clientY }; };
      el.onpointerup = (e) => {
        if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return; // a drag pans the chart
        const box = el.getBoundingClientRect(), px = e.clientX - box.left, py = e.clientY - box.top;
        if (px > chart.timeScale().width() || py > box.height - chart.timeScale().height()) return; // axis
        const price = candle.coordinateToPrice(py), logical = chart.timeScale().coordinateToLogical(px);
        if (price === null || logical === null) return;
        pick.current?.({ price, index: Math.max(0, Math.min(count.current - 1, Math.round(logical))) });
      };
      // Re-project the overlay whenever the chart is panned, zoomed or resized.
      let last = "";
      const loop = () => {
        const range = chart.timeScale().getVisibleLogicalRange();
        const sig = `${range?.from},${range?.to},${candle.priceToCoordinate(1)},${candle.priceToCoordinate(2)},${host.current?.clientWidth}`;
        if (sig !== last) { last = sig; tick((n) => n + 1); }
        raf = requestAnimationFrame(loop);
      };
      loop();
    } catch { setError(true); }
    return () => { cancelAnimationFrame(raf); api.current?.chart.remove(); api.current = null; };
  }, []);

  useEffect(() => {
    const a = api.current; if (!a) return;
    a.candle.applyOptions({ priceFormat: { type: "price", precision: digits, minMove: 1 / 10 ** digits } });
    a.candle.setData(candles.map((c) => ({ ...c, time: c.time as UTCTimestamp })));
    a.lines.forEach((l) => a.chart.removeSeries(l));
    a.lines = overlays.map((o) => {
      const l = a.chart.addSeries(LineSeries, { color: o.color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
      l.setData(o.data.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      return l;
    });
  }, [candles, overlays, digits]);

  // Keep horizontal levels (stop, target) inside the visible price range.
  const levels = !keepLevels ? "" : marks.flatMap((m) => (m.type === "line" ? [m.price] : [])).join();
  useEffect(() => {
    const prices = levels ? levels.split(",").map(Number) : [];
    api.current?.candle.applyOptions({
      autoscaleInfoProvider: (base: () => { priceRange: { minValue: number; maxValue: number } } | null) => {
        const r = base();
        return r && prices.length ? { ...r, priceRange: { minValue: Math.min(r.priceRange.minValue, ...prices), maxValue: Math.max(r.priceRange.maxValue, ...prices) } } : r;
      },
    });
  }, [levels]);

  useEffect(() => { if (fit) api.current?.chart.timeScale().fitContent(); }, [fit, candles.length]);

  const a = api.current;
  const x = (i: number) => a?.chart.timeScale().logicalToCoordinate(i as never) ?? null;
  const y = (p: number) => a?.candle.priceToCoordinate(p) ?? null;
  const width = a ? a.chart.timeScale().width() : 0;

  if (error) return <div className="grid place-items-center rounded-xl border border-danger/40 text-sm text-danger" style={{ height }}>Chart could not be displayed. Reload the page.</div>;
  return (
    <div className="relative w-full" style={{ height }}>
      <div ref={host} className={`h-full w-full ${onPick ? "cursor-crosshair" : ""}`} data-testid="chart" />
      <svg className="pointer-events-none absolute left-0 top-0 z-10 overflow-hidden" width={width} height={Math.max(0, height - 28)}>
        {marks.map((m, i) => {
          const color = m.color ?? "#f5c451";
          const text = (tx: number, ty: number) => m.label && <text x={tx} y={ty} fill={color} fontSize="11" fontWeight="600">{m.label}</text>;
          if (m.type === "line") { const py = y(m.price); return py === null ? null : <g key={i}><line x1={0} x2={width} y1={py} y2={py} stroke={color} strokeWidth={2} strokeDasharray="6 4" />{text(6, py - 5)}</g>; }
          if (m.type === "rect") {
            const x1 = x(Math.min(m.from, m.to)), x2 = x(Math.max(m.from, m.to)), y1 = y(m.top), y2 = y(m.bottom);
            return x1 === null || x2 === null || y1 === null || y2 === null ? null : <g key={i}><rect x={x1 - 4} y={y1} width={x2 - x1 + 8} height={Math.max(2, y2 - y1)} fill={color} fillOpacity={0.16} stroke={color} />{text(x1, y1 - 5)}</g>;
          }
          if (m.type === "trend") {
            const x1 = x(m.a[0]), x2 = x(m.b[0]), y1 = y(m.a[1]), y2 = y(m.b[1]);
            return x1 === null || x2 === null || y1 === null || y2 === null ? null : <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} /><circle cx={x1} cy={y1} r={3} fill={color} /><circle cx={x2} cy={y2} r={3} fill={color} />{text(x2 + 4, y2)}</g>;
          }
          const c = candles[m.index]; if (!c) return null;
          const cx = x(m.index), ct = y(c.high), cb = y(c.low);
          return cx === null || ct === null || cb === null ? null : <g key={i}><rect x={cx - 9} y={ct - 4} width={18} height={cb - ct + 8} rx={5} fill="none" stroke={color} strokeWidth={2} />{text(cx - 9, ct - 8)}</g>;
        })}
      </svg>
    </div>
  );
}
