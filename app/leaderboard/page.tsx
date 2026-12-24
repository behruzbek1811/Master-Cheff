"use client";
import { Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { level, streak, totalXp } from "@/lib/game";

const SAMPLE = [["Madina", "🐬", 2140, 21], ["Jasur", "🐺", 1710, 14], ["Alex", "🦊", 1380, 9], ["Dilnoza", "🦉", 1020, 12], ["Timur", "🐯", 760, 5], ["Sara", "🐼", 540, 3], ["Bekzod", "🐢", 310, 2], ["Nina", "🐨", 120, 1]] as const;
export default function Leaderboard() {
  const { s, t } = useStore();
  const rows = [...SAMPLE.map(([name, avatar, xp, st]) => ({ name, avatar, xp: xp as number, st: st as number, me: false })), { name: s.profile.username, avatar: s.profile.avatar, xp: totalXp(s), st: streak(s), me: true }].sort((a, b) => b.xp - a.xp);
  return <>
    <Title title={t("Leaderboard")} sub={t("Ranked by learning XP, never by profit. Other players are sample data in demo mode.")} />
    <div className="card mx-auto max-w-2xl !p-2">{rows.map((r, i) => <div key={r.name + i} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${r.me ? "bg-green/10 ring-1 ring-green/50" : ""}`}>
      <span className="num w-7 text-muted">{i + 1}</span><span className="text-2xl">{r.avatar}</span><span className="flex-1 font-semibold">{r.name}{r.me && <span className="ml-2 text-xs text-green">{t("You")}</span>}</span>
      <span className="hidden text-xs text-muted sm:block">{t("Lvl")} {level(r.xp).lvl} · 🔥 {r.st}</span><span className="num w-20 text-right">{r.xp} XP</span></div>)}</div>
  </>;
}
