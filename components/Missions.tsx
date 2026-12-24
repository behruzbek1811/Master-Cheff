"use client";
import { Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { missions } from "@/lib/game";
import { Bar } from "./ui";

export default function Missions({ period }: { period: "daily" | "weekly" }) {
  const { s, t, award } = useStore();
  return (
    <div className="card"><h2 className="mb-3 font-bold">{t(period === "daily" ? "Daily missions" : "Weekly challenges")}</h2>
      {missions(s, period).map((m) => {
        const claimed = s.ledger.some((e) => e.key === m.id);
        return <div key={m.id} className="mb-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-sm"><span>{t(m.title)}</span>
            {claimed ? <Check size={16} className="text-green" /> : m.have >= m.need ? <button className="btn-on !px-2 !py-1 !text-xs" onClick={() => award(m.id, m.xp, m.title)}>{t("Claim")} +{m.xp}</button> : <span className="num text-xs text-muted">{m.have}/{m.need} · +{m.xp} XP</span>}
          </div><Bar value={m.have} max={m.need} />
        </div>;
      })}
    </div>
  );
}
