export type LocalBet = {
  guestName: string;
  pick: "boy" | "girl";
  guessDate: string;
  guessWeightOz: number;
  guessLengthIn?: number;
};

function storageKey(poolCode: string): string {
  return `baby-reveal:bet:${poolCode}`;
}

export function saveLocalBet(poolCode: string, bet: LocalBet): void {
  try {
    window.localStorage.setItem(storageKey(poolCode), JSON.stringify(bet));
  } catch {
    // Ignore: localStorage may be blocked or full. The DB unique index is
    // the real duplicate guard, so this is just a degraded UX nicety.
  }
}

export function getLocalBet(poolCode: string): LocalBet | null {
  try {
    const raw = window.localStorage.getItem(storageKey(poolCode));
    if (!raw) return null;
    return JSON.parse(raw) as LocalBet;
  } catch {
    return null;
  }
}
