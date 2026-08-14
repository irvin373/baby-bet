"use client";

import { useEffect, useState } from "react";
import { getLocalBet } from "@/lib/localStorage";

export function YourCallBadge({ poolCode }: { poolCode: string }) {
  const [text, setText] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);

  useEffect(() => {
    const bet = getLocalBet(poolCode);
    if (bet) {
      const label = bet.pick === "boy" ? "NIÑO" : "NIÑA";
      setText(`Tu apuesta: ${label}`);
      setDate(bet.guessDate);
    }
  }, [poolCode]);

  if (!text) return null;
  return (
    <div className="mt-4">
      <p className="text-sm text-gray-600">{text}</p>
      {date && <p className="text-sm text-gray-600">Tu fecha: {date}</p>}
    </div>
  );
}
