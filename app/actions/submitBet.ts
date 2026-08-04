"use server";

import { createServerSupabaseClient } from "@/lib/supabaseServer";
import { mapInsertError } from "@/lib/mapInsertError";
import { validateBetInput } from "@/lib/validateBet";

export type SubmitBetResult = { ok: true } | { ok: false; error: string };

export async function submitBet(
  poolCode: string,
  rawInput: {
    guestName: string;
    pick: string;
    guessDate: string;
    guessWeightOz: string;
    guessLengthIn: string;
  }
): Promise<SubmitBetResult> {
  const validation = validateBetInput(rawInput);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const supabase = createServerSupabaseClient();

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select("id, close_date")
    .eq("invite_code", poolCode)
    .single();

  if (poolError || !pool) {
    return { ok: false, error: "Este grupo no existe." };
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (pool.close_date < todayStr) {
    return { ok: false, error: "Las apuestas de este grupo ya cerraron." };
  }

  const { error: insertError } = await supabase.from("bets").insert({
    pool_id: pool.id,
    guest_name: validation.value.guestName,
    pick: validation.value.pick,
    guess_date: validation.value.guessDate,
    guess_weight_oz: validation.value.guessWeightOz,
    guess_length_in: validation.value.guessLengthIn ?? null,
  });

  if (insertError) {
    return { ok: false, error: mapInsertError(insertError) };
  }

  return { ok: true };
}
