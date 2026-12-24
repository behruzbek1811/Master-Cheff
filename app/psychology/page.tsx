"use client";
import { CheckCircle2 } from "lucide-react";
import Choice from "@/components/Choice";
import { Title } from "@/components/ui";
import { useStore } from "@/lib/store";
import { PSYCH } from "@/lib/content/psych";

export default function Psychology() {
  const { s, t, award } = useStore();
  return <>
    <Title title={t("Trading Psychology")} sub={t("Real situations. Choose what you would do and see the consequences.")} />
    <div className="grid gap-4 md:grid-cols-2">{PSYCH[s.settings.lang].map((c) => <article key={c.id} className="card card-hover">
      <div className="mb-2 flex justify-between"><span className="label !text-green">{c.theme}</span>{s.ledger.some((e) => e.key === `mind:p:${c.id}`) && <CheckCircle2 size={16} className="text-green" />}</div>
      <p className="mb-3 text-sm text-muted">{c.story}</p>
      <Choice key={s.settings.lang} seed={c.id} question={t("What do you do?")} options={c.choices.map((x) => x[0])} onPick={(ok) => ok && award(`mind:p:${c.id}`, 20, c.theme)} explain={(i) => c.choices[i][1]} />
    </article>)}</div>
  </>;
}
