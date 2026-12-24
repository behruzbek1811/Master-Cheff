"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { demo, fresh, State } from "./state";
import { shift, today } from "./game";
import { translate } from "./i18n";
import { cloud } from "./cloud";
import { grant } from "./store-core";

const KEY = "trading-academy:v1";
type Store = {
  s: State;
  set: (fn: (s: State) => State) => void;
  award: (key: string, xp: number, label: string) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  toast: (msg: string) => void;
  saveError: boolean;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

export const isState = (x: any): x is State => x?.version === 1 && Array.isArray(x.ledger) && Array.isArray(x.trades) && Array.isArray(x.positions) && typeof x.balance === "number" && !!x.settings && !!x.profile && !!x.lessons && !!x.sessions;

export { grant };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State | null>(null);
  const [msg, setMsg] = useState("");
  const [saveError, setSaveError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let loaded: State | null = null;
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (isState(raw)) loaded = raw;
    } catch { /* corrupt or blocked storage: fall back to the demo account */ }
    setS(loaded ?? demo(shift));
  }, []);

  useEffect(() => {
    if (!s) return;
    document.documentElement.lang = s.settings.lang;
    try { localStorage.setItem(KEY, JSON.stringify(s)); setSaveError(false); } catch { setSaveError(true); }
    const id = setTimeout(() => cloud?.push(s).catch(() => setSaveError(true)), 1500);
    return () => clearTimeout(id);
  }, [s]);

  const set = useCallback((fn: (s: State) => State) => setS((prev) => (prev ? fn(prev) : prev)), []);
  const toast = useCallback((m: string) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 2600); }, []);
  const lang = s?.settings.lang ?? "en";
  const t = useCallback((k: string, v?: Record<string, string | number>) => translate(lang, k, v), [lang]);
  const award = useCallback((key: string, xp: number, label: string) => {
    if (s && !s.ledger.some((e) => e.key === key)) toast(`+${xp} XP`);
    set((p) => grant(p, key, xp, label));
  }, [s, set, toast]);
  const value = useMemo(() => (s ? { s, set, award, t, toast, saveError } : null), [s, set, award, t, toast, saveError]);

  if (!value) return <div className="grid min-h-screen place-items-center text-muted"><div className="text-center"><div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-line border-t-green" />Loading Trading Academy…</div></div>;
  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center lg:bottom-8">
        {msg && <div className="fade rounded-xl border border-green bg-bg2 px-4 py-2 text-sm font-semibold text-green shadow-[0_0_30px_-8px_#00d395]">{msg}</div>}
      </div>
    </Ctx.Provider>
  );
}
