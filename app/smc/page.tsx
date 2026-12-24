"use client";
import Link from "next/link";
import TopicGrid from "@/components/TopicGrid";
import { Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { smcOpen } from "@/lib/game";
import { SMC } from "@/lib/content/topics";

export default function Smc() {
  const { s, t } = useStore();
  return <>
    <Title title={t("ICT & SMC Academy")} sub={t("Mark liquidity, structure, order blocks and fair value gaps, then get feedback.")}><Link className="btn-ghost" href="/simulator/">{t("Practice in simulator")}</Link></Title>
    <p className="mb-4 rounded-xl border border-line bg-bg2 p-3 text-sm text-muted">{t("ICT/SMC terms are one popular way of reading charts. They are interpretations, not proven laws, and they can fail.")}</p>
    {!smcOpen(s) && <p className="mb-3 text-sm text-[#f5c451]">{t("Unlocks after the beginner level, Market structure and Liquidity.")}</p>}
    <TopicGrid ids={SMC} />
  </>;
}
