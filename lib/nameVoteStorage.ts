function storageKey(poolCode: string): string {
  return `baby-reveal:votes:${poolCode}`;
}

function readVoted(poolCode: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey(poolCode));
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function hasVotedForName(poolCode: string, name: string): boolean {
  return readVoted(poolCode).includes(name.trim().toLowerCase());
}

export function markVotedForName(poolCode: string, name: string): void {
  try {
    const voted = readVoted(poolCode);
    const key = name.trim().toLowerCase();
    if (!voted.includes(key)) {
      window.localStorage.setItem(
        storageKey(poolCode),
        JSON.stringify([...voted, key])
      );
    }
  } catch {
    // Ignore: localStorage may be blocked or full. Worst case, the guest
    // can vote for the same name again — no real stakes, just a UX nicety.
  }
}
