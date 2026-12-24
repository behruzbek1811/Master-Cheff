"use client";
import Link from "next/link";
import TopicGrid from "@/components/TopicGrid";
import { Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { classicOpen } from "@/lib/game";
import { CLASSIC } from "@/lib/content/topics";

export default function Technical() {
  const { s, t } = useStore();
  return <>
    <Title title={t("Technical Analysis")} sub={t("The classic path: find trends, levels and patterns directly on charts.")}><Link className="btn-ghost" href="/simulator/">{t("Practice in simulator")}</Link></Title>
    {!classicOpen(s) && <p className="mb-3 text-sm text-[#f5c451]">{t("Unlocks after the beginner level.")}</p>}
    <TopicGrid ids={CLASSIC} />
  </>;
}
