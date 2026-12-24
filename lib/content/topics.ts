import type { ScenarioId } from "../scenarios";
export type Level = "beginner" | "intermediate" | "advanced";
/** Language-neutral structure. Text lives in content/en.ts and content/uz.ts. */
export type Topic = { id: string; scenario: ScenarioId; practice: boolean };
const t = (id: string, scenario: ScenarioId, practice = true): Topic => ({ id, scenario, practice });
export const TOPICS: Topic[] = [
  t("trading","support",false), t("markets","structure",false), t("assets","ma",false), t("candles","hammer"), t("bullbear","structure",false), t("orders","breakout",false), t("sr","support"), t("risk101","range",false),
  t("structure","structure"), t("trends","trendline"), t("breakouts","breakout"), t("priceaction","engulfing"), t("patterns","doubletop"), t("liquidity","bsl"), t("rr","support",false), t("sizing","range",false),
  t("bos","bos"), t("ob","ob"), t("fvg","fvg"), t("inducement","inducement"), t("sweeps","sweep"), t("mtf","resistance"), t("strategies","breakout"), t("advrisk","range",false),
  t("trendlines","trendline"), t("candlepatterns","engulfing"), t("ma","ma"),
  t("bsl","bsl"), t("ssl","ssl"), t("choch","choch"), t("premium","range"), t("dealing","range"),
];
export const topic = (id: string) => TOPICS.find((x) => x.id === id);

export const LEVELS: Record<Level, string[]> = {
  beginner: ["trading","markets","assets","candles","bullbear","orders","sr","risk101"],
  intermediate: ["structure","trends","breakouts","priceaction","patterns","liquidity","rr","sizing"],
  advanced: ["bos","ob","fvg","inducement","sweeps","mtf","strategies","advrisk"],
};
export const CLASSIC = ["trends","sr","trendlines","candlepatterns","patterns","ma","breakouts","priceaction"];
export const SMC = ["liquidity","bsl","ssl","bos","choch","ob","fvg","inducement","premium","dealing","structure","mtf"];
