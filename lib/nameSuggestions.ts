import { createServerSupabaseClient } from "@/lib/supabaseServer";

export type NameSuggestion = {
  name: string;
  votes: number;
};

export async function fetchNameSuggestions(
  poolCode: string
): Promise<NameSuggestion[]> {
  const supabase = createServerSupabaseClient();

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select("id")
    .eq("invite_code", poolCode)
    .single();

  if (poolError || !pool) {
    return [];
  }

  const { data, error } = await supabase
    .from("name_suggestions")
    .select("name, votes")
    .eq("pool_id", pool.id)
    .order("votes", { ascending: false })
    .order("name", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data;
}
