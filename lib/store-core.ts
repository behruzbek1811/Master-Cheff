import type { State } from "./state";
import { today } from "./game";
/** XP is granted once per key, so repeating an action can never farm points. */
export const grant = (s: State, key: string, xp: number, label: string): State =>
  s.ledger.some((e) => e.key === key) ? s : { ...s, ledger: [...s.ledger, { key, xp, label, day: today() }] };
