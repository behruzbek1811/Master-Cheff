"use client";
import { Lock } from "lucide-react";
import TopicGrid from "@/components/TopicGrid";
import { Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { levelOpen } from "@/lib/game";
import { LEVELS, Level } from "@/lib/content/topics";

const RULE: Record<Level, string> = { beginner: "Start here.", intermediate: "Unlocks after all beginner lessons.", advanced: "Unlocks after all intermediate lessons with an average quiz score of 80%." };
export default function Academy() {
  const { s, t } = useStore();
  return <>
    <Title title={t("Trading Academy")} sub={t("Each lesson has an explanation, a chart example, an exercise and a quiz.")} />
    {(Object.keys(LEVELS) as Level[]).map((l) => <section key={l} className="mb-6">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold capitalize">{t(l)}{!levelOpen(s, l) && <Lock size={15} />}</h2>
      <p className="mb-3 text-xs text-muted">{t(RULE[l])}</p>
      <TopicGrid ids={LEVELS[l]} />
    </section>)}
  </>;
}
