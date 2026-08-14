"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getLocalBet } from "@/lib/localStorage";
import { BetForm } from "@/components/BetForm";
import { Dashboard1d } from "@/components/Dashboard1d";
import { SchrodingerCatReveal } from "@/components/SchrodingerCatReveal";
import type { PoolStats } from "@/lib/poolStats";
import type { NameSuggestion } from "@/lib/nameSuggestions";

const REVEAL_DURATION_MS = 1200;

type View = "checking" | "form" | "revealing" | "dashboard";

export function BetSlipGate({
  poolCode,
  stats,
  nameSuggestions,
}: {
  poolCode: string;
  stats: PoolStats | null;
  nameSuggestions: NameSuggestion[];
}) {
  const router = useRouter();
  const [view, setView] = useState<View>("checking");

  useEffect(() => {
    setView(getLocalBet(poolCode) !== null ? "dashboard" : "form");
  }, [poolCode]);

  function handleBetPlaced() {
    setView("revealing");
    setTimeout(() => {
      router.refresh();
      setView("dashboard");
    }, REVEAL_DURATION_MS);
  }

  if (view === "checking") return null;

  if (view === "form") {
    return <BetForm poolCode={poolCode} onSuccess={handleBetPlaced} />;
  }

  if (view === "revealing") {
    return <SchrodingerCatReveal />;
  }

  if (!stats) {
    return (
      <p className="mx-auto max-w-sm text-center text-sm text-gray-600">
        Ya hiciste tu apuesta.
      </p>
    );
  }

  return (
    <Dashboard1d
      stats={stats}
      poolCode={poolCode}
      nameSuggestions={nameSuggestions}
    />
  );
}
