"use client";
import Link from "next/link";
import { CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { done, topicOpen } from "@/lib/game";
import { textOf } from "@/lib/content";

export default function TopicGrid({ ids, open }: { ids: string[]; open?: boolean }) {
  const { s, t } = useStore();
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {ids.map((id, i) => {
        const ok = open ?? topicOpen(s, id), d = done(s, id);
        const body = <><div className="flex items-center justify-between"><span className="num text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>{d ? <CheckCircle2 size={18} className="text-green" /> : ok ? <PlayCircle size={18} className="text-muted" /> : <Lock size={16} className="text-muted" />}</div><div className="mt-2 font-semibold">{textOf(s.settings.lang, id).title}</div><div className="mt-1 text-xs text-muted">{d ? t("Completed") : ok ? "+50 XP" : t("Locked")}</div></>;
        return ok ? <Link key={id} href={`/academy/${id}/`} className="card card-hover">{body}</Link> : <div key={id} className="card opacity-50" aria-disabled>{body}</div>;
      })}
    </div>
  );
}
