"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useStore, grant } from "@/lib/store";
import { achievements, done, level, levelOpen, missions, streak, totalXp } from "@/lib/game";
import { LEVELS, Level } from "@/lib/content/topics";
import { textOf } from "@/lib/content";
import { stats } from "@/lib/engine";
import { Bar, Empty, money, Stat, Title } from "@/components/ui";
import Missions from "@/components/Missions";

export default function Dashboard() {
  const { s, t } = useStore();
  const xp = totalXp(s), L = level(xp), st = stats(s.trades);
  const levels = Object.keys(LEVELS) as Level[];
  const ids = levels.flatMap((l) => LEVELS[l]);
  const next = levels.filter((l) => levelOpen(s, l)).flatMap((l) => LEVELS[l]).find((id) => !done(s, id)) ?? ids.find((id) => !done(s, id));
  const got = achievements(s).filter((a) => a.got);
  const completed = ids.filter((id) => done(s, id)).length;
  return (
    <>
      <Title title={t("Welcome back, {name}", { name: s.profile.username })} sub={t("Learn. Analyze. Practice. Improve.")}>
        {s.demo && <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t("Demo account · sample data")}</span>}
      </Title>
      <div className="card mb-4 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-card to-[#0f2a26]">
        <div className="min-w-60 flex-1">
          <div className="label">{t("Level")} {L.lvl} · {xp} XP</div>
          <div className="my-2 max-w-md"><Bar value={L.into} max={L.need} /></div>
          <div className="text-sm text-muted">{t("{n} XP to next level", { n: L.need - L.into })}</div>
          {next && <div className="mt-2 font-semibold">{t("Next lesson")}: {textOf(s.settings.lang, next).title}</div>}
        </div>
        <Link href={next ? `/academy/${next}/` : "/simulator/"} className="btn-primary !px-6 !py-3">{t(next ? "Continue Learning" : "Practice in simulator")}<ArrowRight size={18} /></Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label={t("Virtual balance")} value={money(s.balance)} />
        <Stat label={t("Simulated trades")} value={st.total} />
        <Stat label={t("Win rate")} value={st.total ? `${st.winRate.toFixed(0)}%` : "—"} />
        <Stat label={t("Planned R:R")} value={st.total ? `1:${st.plannedRR.toFixed(1)}` : "—"} hint={t("Average reward you aimed for per unit of risk.")} />
        <Stat label={t("Average result")} value={st.total ? `${st.avgR.toFixed(2)}R` : "—"} tone={st.avgR > 0 ? "up" : st.avgR < 0 ? "down" : undefined} hint={t("R is the amount you risked on a trade.")} />
        <Stat label={t("Learning streak")} value={`🔥 ${streak(s)}`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card"><h2 className="mb-3 font-bold">{t("Learning progress")}</h2>
          <div className="num mb-3 text-3xl font-bold text-green">{Math.round((completed / ids.length) * 100)}%</div>
          {levels.map((l) => { const n = LEVELS[l].filter((id) => done(s, id)).length; return <div key={l} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span className="capitalize">{t(l)}</span><span className="num text-muted">{n}/{LEVELS[l].length}</span></div><Bar value={n} max={LEVELS[l].length} /></div>; })}
        </div>
        <Missions period="daily" />
        <div className="card"><h2 className="mb-3 font-bold">{t("Recent achievements")}</h2>
          {got.length ? got.slice(-4).reverse().map((a) => <div key={a.id} className="mb-3 flex items-center gap-3"><span className="text-2xl">{a.icon}</span><div><div className="font-semibold">{t(a.title)}</div><div className="text-xs text-muted">{t(a.desc)}</div></div></div>) : <Empty text={t("No achievements yet. Finish your first lesson.")} />}
        </div>
      </div>
    </>
  );
}
