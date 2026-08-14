"use server";

import { createServerSupabaseClient } from "@/lib/supabaseServer";
import { validateNameSuggestion } from "@/lib/validateNameSuggestion";

export type SuggestNameResult = { ok: true } | { ok: false; error: string };

export async function suggestName(
  poolCode: string,
  rawName: string
): Promise<SuggestNameResult> {
  const validation = validateNameSuggestion(rawName);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const supabase = createServerSupabaseClient();
  const { error } = await supabase.rpc("suggest_name", {
    p_invite_code: poolCode,
    p_name: validation.value,
  });

  if (error) {
    return { ok: false, error: "Algo salió mal, intenta de nuevo." };
  }

  return { ok: true };
}
