import { fetchPoolStats } from "@/lib/poolStats";
import { fetchNameSuggestions } from "@/lib/nameSuggestions";
import { BetSlipGate } from "@/components/BetSlipGate";

export const dynamic = "force-dynamic";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default async function Home() {
  const [stats, nameSuggestions] = await Promise.all([
    fetchPoolStats(POOL_CODE),
    fetchNameSuggestions(POOL_CODE),
  ]);

  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      {!stats && (
        <p className="mx-auto mb-6 max-w-sm text-center text-gray-600">
          No se pudieron cargar los datos, actualiza para intentar de nuevo.
        </p>
      )}
      <BetSlipGate
        poolCode={POOL_CODE}
        stats={stats}
        nameSuggestions={nameSuggestions}
      />
    </main>
  );
}
