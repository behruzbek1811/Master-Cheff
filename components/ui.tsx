"use client";
import { ReactNode } from "react";
import { Info } from "lucide-react";
import { useStore } from "@/lib/store";

export const money = (n: number, d = 2) => `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
export function Title({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight">{title}</h1>{sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}</div>{children}</div>;
}
export const Bar = ({ value, max, danger }: { value: number; max: number; danger?: boolean }) => (
  <div className="h-2 overflow-hidden rounded-full bg-bg" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemax={max}><div className={`h-full rounded-full transition-all duration-700 ${danger ? "bg-danger" : "bg-gradient-to-r from-green2 to-green"}`} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></div>
);
export function Stat({ label, value, tone, hint }: { label: string; value: ReactNode; tone?: "up" | "down"; hint?: string }) {
  return <div className="card card-hover"><div className="label flex items-center gap-1">{label}{hint && <Tip text={hint} />}</div><div className={`num mt-1 text-xl font-bold ${tone === "up" ? "text-green" : tone === "down" ? "text-danger" : ""}`}>{value}</div></div>;
}
export function Tip({ text }: { text: string }) {
  return <span tabIndex={0} className="group relative inline-flex cursor-help" aria-label={text}><Info size={13} /><span role="tooltip" className="pointer-events-none absolute left-1/2 top-5 z-30 hidden w-44 group-hover:block group-focus:block -translate-x-1/2 rounded-lg border border-line bg-bg2 p-2 text-xs font-normal normal-case tracking-normal text-ink shadow-xl">{text}</span></span>;
}
export const Empty = ({ text, children }: { text: string; children?: ReactNode }) => <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">{text}{children && <div className="mt-3">{children}</div>}</div>;
export function SimBadge() {
  const { t } = useStore();
  return <span className="rounded-full border border-[#f5c451]/40 bg-[#f5c451]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f5c451]">{t("Simulated data · not live")}</span>;
}
