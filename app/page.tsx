import { fetchPoolStats } from "@/lib/poolStats";
import { Dashboard1d } from "@/components/Dashboard1d";
import { BetSlipGate } from "@/components/BetSlipGate";

export const dynamic = "force-dynamic";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default async function Home() {
  const stats = await fetchPoolStats(POOL_CODE);

  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      {stats ? (
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 sm:flex-row sm:justify-center">
          <BetSlipGate poolCode={POOL_CODE} />
          <Dashboard1d stats={stats} poolCode={POOL_CODE} />
        </div>
      ) : (
        <>
          <p className="mx-auto mb-6 max-w-sm text-center text-gray-600">
            No se pudieron cargar los datos, actualiza para intentar de nuevo.
          </p>
          <BetSlipGate poolCode={POOL_CODE} />
        </>
      )}
    </main>
  );
}
