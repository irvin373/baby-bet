"use client";

import { useEffect, useState } from "react";
import { getLocalBet } from "@/lib/localStorage";

export function YourCallBadge({ poolCode }: { poolCode: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const bet = getLocalBet(poolCode);
    if (bet) {
      const label = bet.pick === "boy" ? "NIÑO" : "NIÑA";
      setText(`Tu apuesta: ${label}`);
    }
  }, [poolCode]);

  if (!text) return null;
  return <p className="text-sm text-gray-600">{text}</p>;
}
