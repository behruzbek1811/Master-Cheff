"use client";
import { useEffect, useState } from "react";
import { Bar, Empty, money, Stat, Title } from "@/components/ui";
import { isState, useStore } from "@/lib/store";
import { achievements, level, shift, streak, totalXp } from "@/lib/game";
import { demo, fresh } from "@/lib/state";
import { stats } from "@/lib/engine";
import { instrument } from "@/lib/market";
import { textOf } from "@/lib/content";
import { LANGS, Lang } from "@/lib/i18n";
import { cloud } from "@/lib/cloud";
import { topic } from "@/lib/content/topics";

const AVATARS = ["🦉", "🦅", "🦊", "🐺", "🐯", "🐬", "🐢", "🚀"];
export default function Profile() {
  const { s, set, t, toast } = useStore();
  const [confirm, setConfirm] = useState<"" | "fresh" | "demo">("");
  const [email, setEmail] = useState(""), [user, setUser] = useState<string | null>(null), [err, setErr] = useState("");
  useEffect(() => { cloud?.email().then(setUser).catch(() => {}); }, []);
  const xp = totalXp(s), L = level(xp), st = stats(s.trades);
  const label = (key: string, fallback: string) => { const id = key.split(":")[1]; return (key.startsWith("lesson:") || key.startsWith("chart:")) && topic(id) ? textOf(s.settings.lang, id).title : t(fallback); };
  const reset = (kind: "fresh" | "demo") => {
    if (confirm !== kind) return setConfirm(kind);
    set((p) => (kind === "fresh" ? fresh(p.settings.lang) : demo(shift, p.settings.lang))); setConfirm(""); toast(t("Done"));
  };
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: "application/json" })); a.download = "trading-academy-progress.json"; a.click(); URL.revokeObjectURL(a.href); };
  const upload = async (file?: File) => {
    if (!file) return;
    try { const data = JSON.parse(await file.text()); if (!isState(data) || !(data.settings.lang in LANGS)) throw 0; set(() => data); setErr(""); toast(t("Done")); }
    catch { setErr(t("That file is not a valid progress backup.")); }
  };
  const cloudRun = (fn: () => Promise<unknown>) => fn().then(() => setErr("")).catch((e) => setErr(String(e.message ?? e)));
  return <>
    <Title title={t("Profile & Settings")} />
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card">
        <div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-bg text-4xl">{s.profile.avatar}</span><div className="flex-1"><div className="text-lg font-bold">{s.profile.username}</div><div className="text-sm text-muted">{t("Level")} {L.lvl} · {xp} XP · 🔥 {streak(s)}</div><Bar value={L.into} max={L.need} /></div></div>
        <label className="mt-4 block"><span className="label">{t("Username")}</span><input className="input" maxLength={24} value={s.profile.username} onChange={(e) => set((p) => ({ ...p, profile: { ...p.profile, username: e.target.value } }))} /></label>
        <div className="mt-3 flex flex-wrap gap-2">{AVATARS.map((a) => <button key={a} aria-label={a} className={`${s.profile.avatar === a ? "btn-on" : "btn-ghost"} !text-xl`} onClick={() => set((p) => ({ ...p, profile: { ...p.profile, avatar: a } }))}>{a}</button>)}</div>
      </div>
      <div className="card space-y-3"><h2 className="font-bold">{t("Account settings")}</h2>
        <label className="block"><span className="label">{t("Language")}</span><select className="input" value={s.settings.lang} onChange={(e) => set((p) => ({ ...p, settings: { ...p.settings, lang: e.target.value as Lang } }))}>{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.settings.unlockAll} onChange={(e) => set((p) => ({ ...p, settings: { ...p.settings, unlockAll: e.target.checked } }))} />{t("Preview mode: unlock all lessons")}</label>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => reset("fresh")}>{t(confirm === "fresh" ? "Confirm: erase progress" : "Start fresh account")}</button>
          <button className="btn-ghost" onClick={() => reset("demo")}>{t(confirm === "demo" ? "Confirm: erase progress" : "Load demo account")}</button>
          <button className="btn-ghost" onClick={download}>{t("Export backup")}</button>
          <label className="btn-ghost">{t("Import backup")}<input type="file" accept="application/json" className="hidden" onChange={(e) => upload(e.target.files?.[0])} /></label>
        </div>
        <div className="rounded-xl bg-bg p-3 text-sm">
          {!cloud ? <span className="text-muted">{t("Local demo mode: progress is saved in this browser only. See README to connect Supabase.")}</span> : user ? <div className="flex flex-wrap items-center gap-2"><span>{user}</span><button className="btn-ghost" onClick={() => cloudRun(async () => { const d = await cloud!.pull(); if (isState(d)) set(() => d); else toast(t("No cloud save yet.")); })}>{t("Load cloud save")}</button><button className="btn-ghost" onClick={() => cloudRun(async () => { await cloud!.signOut(); setUser(null); })}>{t("Sign out")}</button></div>
            : <div className="flex gap-2"><input className="input" type="email" placeholder="email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /><button className="btn-primary" disabled={!email.includes("@")} onClick={() => cloudRun(async () => { await cloud!.signIn(email); toast(t("Check your email for the sign-in link.")); })}>{t("Sign in")}</button></div>}
        </div>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      </div>
    </div>
    <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-5"><Stat label={t("Simulated trades")} value={st.total} /><Stat label={t("Win rate")} value={st.total ? `${st.winRate.toFixed(0)}%` : "—"} /><Stat label={t("Profit factor")} value={st.profitFactor?.toFixed(2) ?? "—"} hint={t("Gross profit divided by gross loss.")} /><Stat label={t("Average risk")} value={st.total ? `${st.avgRiskPct.toFixed(2)}%` : "—"} /><Stat label={t("Net result")} value={money(st.pnl)} /></div>
    <div className="card mb-4"><h2 className="mb-3 font-bold">{t("Achievements and badges")}</h2><div className="grid grid-cols-2 gap-3 md:grid-cols-5">{achievements(s).map((a) => <div key={a.id} className={`rounded-xl border p-3 text-center ${a.got ? "border-green/50 bg-green/5" : "border-line opacity-45 grayscale"}`}><div className="text-3xl">{a.icon}</div><div className="text-sm font-semibold">{t(a.title)}</div><div className="text-xs text-muted">{t(a.desc)}</div></div>)}</div></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card"><h2 className="mb-2 font-bold">{t("Learning history")}</h2>{!s.ledger.length ? <Empty text={t("Nothing yet.")} /> : <ul className="max-h-80 overflow-y-auto text-sm">{s.ledger.slice().reverse().slice(0, 50).map((e) => <li key={e.key} className="flex justify-between gap-2 border-t border-line py-2"><span>{label(e.key, e.label)}</span><span className="num shrink-0 text-muted">{e.day} · +{e.xp}</span></li>)}</ul>}</div>
      <div className="card"><h2 className="mb-2 font-bold">{t("Trading simulation history")}</h2>{!s.trades.length ? <Empty text={t("Closed trades will appear here.")} /> : <ul className="num max-h-80 overflow-y-auto text-sm">{s.trades.slice().reverse().slice(0, 50).map((x) => <li key={x.id} className="flex justify-between border-t border-line py-2"><span>{instrument(x.symbol).name} · {t(x.side === "buy" ? "Buy" : "Sell")}</span><span className={x.pnl >= 0 ? "text-green" : "text-danger"}>{money(x.pnl)} · {x.r.toFixed(2)}R</span></li>)}</ul>}</div>
    </div>
  </>;
}
