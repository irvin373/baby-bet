"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { suggestName } from "@/app/actions/suggestName";
import { hasVotedForName, markVotedForName } from "@/lib/nameVoteStorage";
import type { NameSuggestion } from "@/lib/nameSuggestions";

export function NameSuggestions({
  poolCode,
  suggestions,
}: {
  poolCode: string;
  suggestions: NameSuggestion[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [votedNames, setVotedNames] = useState<Set<string> | null>(null);

  useEffect(() => {
    setVotedNames(
      new Set(
        suggestions
          .map((s) => s.name)
          .filter((n) => hasVotedForName(poolCode, n))
      )
    );
  }, [poolCode, suggestions]);

  async function submitName(value: string) {
    setPending(value);
    setError(null);
    const result = await suggestName(poolCode, value);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    markVotedForName(poolCode, value);
    router.refresh();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await submitName(name);
    setName("");
  }

  async function handleVote(suggestionName: string) {
    if (hasVotedForName(poolCode, suggestionName)) return;
    await submitName(suggestionName);
  }

  return (
    <div className="mt-4 border-t border-dashed border-gray-400 pt-3">
      <p className="mb-2 text-base">Sugerencias de nombres</p>

      <form onSubmit={handleSubmit} className="mb-2 flex gap-2">
        <input
          className="flex-1 border-b-2 border-black/80 bg-transparent py-1 text-sm outline-none"
          placeholder="Sugiere un nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          type="submit"
          disabled={pending !== null}
          className="rounded-lg border-2 border-black px-3 text-sm disabled:opacity-50"
        >
          Sugerir
        </button>
      </form>

      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}

      {suggestions.length > 0 && (
        <ul className="flex flex-col gap-1">
          {suggestions.map((s) => {
            const voted = votedNames?.has(s.name) ?? true;
            return (
              <li
                key={s.name}
                className="flex items-center justify-between text-sm"
              >
                <span>{s.name}</span>
                <span className="flex items-center gap-2">
                  <span className="text-gray-500">{s.votes}</span>
                  <button
                    type="button"
                    onClick={() => handleVote(s.name)}
                    disabled={voted || pending !== null}
                    className="text-gray-500 disabled:opacity-30"
                  >
                    👍
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
