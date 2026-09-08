import { formatAvgDate } from "@/lib/format";
import type { PoolBet } from "@/lib/poolBets";

function BetChip({ bet }: { bet: PoolBet }) {
  return (
    <li
      className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${
        bet.pick === "boy"
          ? "border-blue-200 bg-blue-50"
          : "border-pink-200 bg-pink-50"
      }`}
    >
      <span>{bet.pick === "boy" ? "👦" : "👧"}</span>
      <span>{bet.guestName}</span>
      <span className="text-gray-500">{formatAvgDate(bet.guessDate)}</span>
    </li>
  );
}

export function BetsRow({ bets }: { bets: PoolBet[] }) {
  if (bets.length === 0) return null;

  const boyBets = bets.filter((b) => b.pick === "boy");
  const girlBets = bets.filter((b) => b.pick === "girl");

  return (
    <div className="mx-auto mt-6 max-w-lg rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <p className="mb-2 text-base">Todas las apuestas</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-2 text-sm text-gray-500">👦 NIÑO</p>
          <ul className="flex flex-col gap-2">
            {boyBets.map((b) => (
              <BetChip key={b.guestName} bet={b} />
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm text-gray-500">👧 NIÑA</p>
          <ul className="flex flex-col gap-2">
            {girlBets.map((b) => (
              <BetChip key={b.guestName} bet={b} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
