import { MysteryBoxReveal } from "@/components/MysteryBoxReveal";
import { BetsRow } from "@/components/BetsRow";
import { fetchPoolBets } from "@/lib/poolBets";

export const dynamic = "force-dynamic";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default async function RevelacionPage() {
  const bets = await fetchPoolBets(POOL_CODE);

  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      <MysteryBoxReveal />
      <BetsRow bets={bets} />
    </main>
  );
}
