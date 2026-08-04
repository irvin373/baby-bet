"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getLocalBet } from "@/lib/localStorage";
import { BetForm } from "@/components/BetForm";

export function BetSlipGate({ poolCode }: { poolCode: string }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (getLocalBet(poolCode)) {
      router.replace("/dashboard");
    } else {
      setChecked(true);
    }
  }, [poolCode, router]);

  if (!checked) return null;
  return <BetForm poolCode={poolCode} />;
}
