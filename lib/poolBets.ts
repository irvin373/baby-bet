import { createServerSupabaseClient } from "@/lib/supabaseServer";

export type PoolBet = {
  guestName: string;
  pick: "boy" | "girl";
  guessDate: string;
};

type RawPoolBet = {
  guest_name: string;
  pick: "boy" | "girl";
  guess_date: string;
};

export async function fetchPoolBets(poolCode: string): Promise<PoolBet[]> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_pool_bets", {
    p_invite_code: poolCode,
  });

  if (error || !data) {
    return [];
  }

  return (data as RawPoolBet[]).map((b) => ({
    guestName: b.guest_name,
    pick: b.pick,
    guessDate: b.guess_date,
  }));
}
