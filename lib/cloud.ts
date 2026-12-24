/** Optional Supabase sync. Null (local demo mode) unless both env vars are set at build time. */
import { createClient } from "@supabase/supabase-js";
import type { State } from "./state";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key) : null;
const uid = async () => (await db!.auth.getSession()).data.session?.user.id;

export const cloud = db && {
  async email() { return (await db.auth.getSession()).data.session?.user.email ?? null; },
  async signIn(email: string) { const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href } }); if (error) throw error; },
  async signOut() { await db.auth.signOut(); },
  async push(state: State) {
    const id = await uid(); if (!id) return;
    // Never overwrite cloud progress with the sample account.
    if (state.demo) return;
    const { error } = await db.from("user_progress").upsert({ user_id: id, state, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async pull(): Promise<unknown> {
    const id = await uid(); if (!id) return null;
    const { data, error } = await db.from("user_progress").select("state").eq("user_id", id).maybeSingle();
    if (error) throw error;
    return data?.state ?? null;
  },
};
