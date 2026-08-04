"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { submitBet } from "@/app/actions/submitBet";
import { saveLocalBet } from "@/lib/localStorage";
import { kgToOz } from "@/lib/format";

export function BetForm({ poolCode }: { poolCode: string }) {
  const router = useRouter();
  const [pick, setPick] = useState<"boy" | "girl" | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guessDate, setGuessDate] = useState("");
  const [guessWeightKg, setGuessWeightKg] = useState("");
  const [guessLengthIn, setGuessLengthIn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!pick) {
      setError("Elige niño o niña.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const guessWeightOz = String(kgToOz(Number(guessWeightKg)));

    const result = await submitBet(poolCode, {
      guestName,
      pick,
      guessDate,
      guessWeightOz,
      guessLengthIn,
    });

    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    saveLocalBet(poolCode, {
      guestName: guestName.trim(),
      pick,
      guessDate,
      guessWeightOz: Number(guessWeightOz),
      guessLengthIn: guessLengthIn ? Number(guessLengthIn) : undefined,
    });
    router.push("/dashboard");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm rounded-lg border border-black/10 bg-white p-4 shadow-sm"
    >
      <h1 className="mb-4 text-2xl font-hand">Haz tu apuesta</h1>

      <input
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        placeholder="Tu nombre"
        value={guestName}
        onChange={(e) => setGuestName(e.target.value)}
      />

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setPick("boy")}
          className={`rounded-lg border-2 p-4 text-center text-xl font-hand ${
            pick === "boy"
              ? "border-black bg-blue-100"
              : "border-dashed border-gray-400 text-gray-500"
          }`}
        >
          NIÑO
        </button>
        <button
          type="button"
          onClick={() => setPick("girl")}
          className={`rounded-lg border-2 p-4 text-center text-xl font-hand ${
            pick === "girl"
              ? "border-black bg-pink-100"
              : "border-dashed border-gray-400 text-gray-500"
          }`}
        >
          NIÑA
        </button>
      </div>

      <label className="mb-1 block text-sm text-gray-600">Fecha de llegada</label>
      <input
        type="date"
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        value={guessDate}
        onChange={(e) => setGuessDate(e.target.value)}
      />

      <label className="mb-1 block text-sm text-gray-600">Peso (kg)</label>
      <input
        type="number"
        step="0.01"
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        value={guessWeightKg}
        onChange={(e) => setGuessWeightKg(e.target.value)}
      />

      <label className="mb-1 block text-sm text-gray-600">
        Longitud (in, opcional)
      </label>
      <input
        type="number"
        className="mb-4 w-full border-b-2 border-dashed border-gray-400 bg-transparent py-1 text-lg text-gray-400 outline-none"
        value={guessLengthIn}
        onChange={(e) => setGuessLengthIn(e.target.value)}
      />

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg border-2 border-black bg-black py-3 text-center text-lg text-white disabled:opacity-50"
      >
        {submitting ? "Confirmando…" : "Confirmar apuesta"}
      </button>
    </form>
  );
}
