"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import { Activity, BookOpen, Brain, CandlestickChart, LayoutDashboard, LineChart, Menu, Shield, Swords, Trophy, User, X, Flame } from "lucide-react";
import { useStore } from "@/lib/store";
import { LANGS, Lang } from "@/lib/i18n";
import { level, streak, totalXp } from "@/lib/game";

const NAV = [
  ["/", "Dashboard", LayoutDashboard], ["/academy/", "Academy", BookOpen], ["/simulator/", "Simulator", CandlestickChart], ["/technical/", "Technical Analysis", LineChart], ["/smc/", "ICT & SMC", Activity],
  ["/risk/", "Risk Management", Shield], ["/psychology/", "Psychology", Brain], ["/challenges/", "Challenges", Swords], ["/leaderboard/", "Leaderboard", Trophy], ["/profile/", "Profile", User],
] as const;

export default function Shell({ children }: { children: ReactNode }) {
  const { s, set, t, saveError } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h.slice(0, -1)));
  const xp = totalXp(s);
  const links = NAV.map(([href, label, Icon]) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={on(href) ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${on(href) ? "bg-green/10 text-green shadow-[inset_2px_0_0_#00d395]" : "text-muted hover:bg-card hover:text-ink"}`}><Icon size={18} />{t(label)}</Link>
  ));
  return (
    <div className="lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-1 overflow-y-auto border-r border-line bg-bg2 p-3 lg:flex"><Logo />{links}</aside>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-bg/90 px-4 py-2.5 backdrop-blur">
        <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-[#f5a451]" title={t("Learning streak")}><Flame size={16} />{streak(s)}</span>
          <span className="num rounded-lg border border-line px-2 py-1">{t("Lvl")} {level(xp).lvl} · {xp} XP</span>
          <select aria-label={t("Language")} className="rounded-lg border border-line bg-bg2 px-2 py-1" value={s.settings.lang} onChange={(e) => set((p) => ({ ...p, settings: { ...p.settings, lang: e.target.value as Lang } }))}>
            {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </header>
      {open && <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setOpen(false)}><nav className="h-full w-64 overflow-y-auto bg-bg2 p-3" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Close"><X /></button></div>{links}</nav></div>}
      {saveError && <div role="alert" className="bg-danger/15 px-4 py-2 text-center text-sm text-danger">{t("Progress could not be saved. Check browser storage or your connection.")}</div>}
      <main className="fade mx-auto max-w-7xl p-4 pb-28 md:p-6 lg:pb-10" key={path}>{children}</main>
      <p className="px-4 pb-24 text-center text-xs text-muted lg:pb-6">{t("Education only. All trading is simulated; this is not financial advice.")}</p>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg2 lg:hidden">
        {[NAV[0], NAV[1], NAV[2], NAV[7], NAV[9]].map(([href, label, Icon]) => <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] ${on(href) ? "text-green" : "text-muted"}`}><Icon size={19} /><span className="max-w-full truncate px-1">{t(label)}</span></Link>)}
      </nav>
    </div>
  );
}
const Logo = () => <div className="mb-3 flex items-center gap-2 px-2 py-2 text-lg font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-green text-bg shadow-[0_0_18px_-4px_#00d395]"><CandlestickChart size={18} /></span>Trading<span className="-ml-1 text-green">Academy</span></div>;
