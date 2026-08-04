import { BetSlipGate } from "@/components/BetSlipGate";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      <BetSlipGate poolCode={POOL_CODE} />
    </main>
  );
}
