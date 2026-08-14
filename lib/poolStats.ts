import { createServerSupabaseClient } from "@/lib/supabaseServer";

export type PoolStats = {
  totalBets: number;
  boyCount: number;
  girlCount: number;
  boyPct: number;
  girlPct: number;
  avgGuessDate: string | null;
  daysRemaining: number;
};

type RawPoolStats = {
  total_bets: number;
  boy_count: number;
  girl_count: number;
  boy_pct: number;
  girl_pct: number;
  avg_guess_date: string | null;
  days_remaining: number;
};

export async function fetchPoolStats(poolCode: string): Promise<PoolStats | null> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .rpc("get_pool_stats", { p_invite_code: poolCode })
    .single<RawPoolStats>();

  if (error || !data) {
    return null;
  }

  return {
    totalBets: data.total_bets,
    boyCount: data.boy_count,
    girlCount: data.girl_count,
    boyPct: data.boy_pct,
    girlPct: data.girl_pct,
    avgGuessDate: data.avg_guess_date,
    daysRemaining: data.days_remaining,
  };
}
