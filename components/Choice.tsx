"use client";
import { useMemo, useState } from "react";
import { rng } from "@/lib/market";

/** Options are passed with the correct one first and shuffled here. */
export default function Choice({ question, options, seed, onPick, explain }: { question: string; options: readonly string[]; seed: string; onPick?: (correct: boolean) => void; explain?: (i: number) => React.ReactNode }) {
  const order = useMemo(() => {
    const r = rng([...seed].reduce((a, c) => (a * 33 + c.charCodeAt(0)) | 0, 5));
    return options.map((_, i) => [r(), i] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }, [seed, options.length]);
  const [sel, setSel] = useState<number | null>(null);
  return (
    <fieldset className="mb-4">
      <legend className="mb-2 font-medium">{question}</legend>
      <div className="grid gap-2">
        {order.map((i) => <button key={i} className={`btn justify-start border text-left font-normal ${sel === null ? "border-line bg-bg2 hover:border-green2" : sel === i ? (i === 0 ? "border-green bg-green/10" : "border-danger bg-danger/10") : "border-line bg-bg2 opacity-60"}`} onClick={() => { setSel(i); onPick?.(i === 0); }}>{sel === i ? (i === 0 ? "✓ " : "✗ ") : ""}{options[i]}</button>)}
      </div>
      {sel !== null && explain && <div role="status" className="fade mt-2 text-sm text-muted">{explain(sel)}</div>}
    </fieldset>
  );
}
