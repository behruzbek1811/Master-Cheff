import type { Lang } from "../i18n";
import { en, choices as enChoices } from "./en";
import { uz, choices as uzChoices } from "./uz";
const texts = { en, uz }, picks = { en: enChoices, uz: uzChoices };
export const textOf = (lang: Lang, id: string) => texts[lang][id] ?? en[id];
export const choicesOf = (lang: Lang, id: string) => picks[lang][id] ?? enChoices[id];
