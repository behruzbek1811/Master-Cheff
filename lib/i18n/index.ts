/** UI strings are keyed by their English text. To add Russian: create ru.ts, add content files, extend LANGS. */
import { uzUI } from "./uz";
export const LANGS = { en: "English", uz: "Oʻzbekcha" } as const;
export type Lang = keyof typeof LANGS;
const dicts: Record<Lang, Record<string, string>> = { en: {}, uz: uzUI };
export function translate(lang: Lang, key: string, vars?: Record<string, string | number>) {
  let out = dicts[lang]?.[key] ?? key;
  for (const [k, v] of Object.entries(vars ?? {})) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}
