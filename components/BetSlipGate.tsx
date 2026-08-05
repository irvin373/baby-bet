"use client";

import { useEffect, useState } from "react";
import { getLocalBet } from "@/lib/localStorage";
import { BetForm } from "@/components/BetForm";

export function BetSlipGate({ poolCode }: { poolCode: string }) {
  const [checked, setChecked] = useState(false);
  const [alreadyBet, setAlreadyBet] = useState(false);

  useEffect(() => {
    setAlreadyBet(getLocalBet(poolCode) !== null);
    setChecked(true);
  }, [poolCode]);

  if (!checked) return null;
  if (alreadyBet) {
    return (
      <p className="mx-auto max-w-sm text-center text-sm text-gray-600">
        Ya hiciste tu apuesta.
      </p>
    );
  }
  return <BetForm poolCode={poolCode} />;
}
