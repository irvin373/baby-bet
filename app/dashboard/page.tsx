import { fetchPoolStats } from "@/lib/poolStats";
import { Dashboard1d } from "@/components/Dashboard1d";

export const dynamic = "force-dynamic";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default async function DashboardPage() {
  const stats = await fetchPoolStats(POOL_CODE);

  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      {stats ? (
        <Dashboard1d stats={stats} poolCode={POOL_CODE} />
      ) : (
        <p className="mx-auto max-w-sm text-center text-gray-600">
          No se pudieron cargar los datos, actualiza para intentar de nuevo.
        </p>
      )}
    </main>
  );
}
