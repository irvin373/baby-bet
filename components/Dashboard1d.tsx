import { formatAvgDate } from "@/lib/format";
import type { PoolStats } from "@/lib/poolStats";
import type { NameSuggestion } from "@/lib/nameSuggestions";
import { YourCallBadge } from "@/components/YourCallBadge";
import { NameSuggestions } from "@/components/NameSuggestions";

export function Dashboard1d({
  stats,
  poolCode,
  nameSuggestions,
}: {
  stats: PoolStats;
  poolCode: string;
  nameSuggestions: NameSuggestion[];
}) {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3 flex justify-between text-sm text-gray-500">
        <span>LA APUESTA</span>
        <span>quedan {stats.daysRemaining}d</span>
      </div>

      <h1 className="mb-4 text-2xl font-hand">
        {Math.round(stats.boyPct)} / {Math.round(stats.girlPct)}
      </h1>

      <div className="mb-2 flex gap-4 text-xs text-gray-600">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-blue-300" />
          NIÑO
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-pink-300" />
          NIÑA
        </span>
      </div>

      <div className="mb-3 flex h-32 overflow-hidden rounded-lg border-2 border-black">
        <div
          className="flex flex-col justify-center bg-blue-100 pl-3"
          style={{ flexBasis: `${stats.boyPct}%` }}
        >
          <span className="font-hand text-lg">NIÑO</span>
          <span className="font-hand text-3xl">{Math.round(stats.boyPct)}%</span>
          <span className="text-sm text-gray-600">{stats.boyCount} apuestas</span>
        </div>
        <div
          className="flex flex-col justify-center bg-pink-100 pl-3"
          style={{ flexBasis: `${stats.girlPct}%` }}
        >
          <span className="font-hand text-lg text-gray-600">NIÑA</span>
          <span className="font-hand text-3xl text-gray-600">
            {Math.round(stats.girlPct)}%
          </span>
          <span className="text-sm text-gray-600">{stats.girlCount} apuestas</span>
        </div>
      </div>

      <YourCallBadge poolCode={poolCode} />

      <div className="mt-4 border-t border-dashed border-gray-400 pt-3">
        <div className="flex justify-between text-base">
          <span>Fecha de llegada Promedio: </span>
          <span>{formatAvgDate(stats.avgGuessDate)}</span>
        </div>
      </div>

      <NameSuggestions poolCode={poolCode} suggestions={nameSuggestions} />
    </div>
  );
}
