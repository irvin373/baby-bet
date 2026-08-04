# Baby Reveal Bet Pool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js + Supabase app where guests submit a gender-reveal bet (boy/girl + date/weight/length guesses) and view a live-on-load dashboard of the pool's split.

**Architecture:** Next.js App Router with two routes — `/` (bet slip, wireframe 1a) and `/dashboard` (split view, wireframe 1d). Writes go through a single Server Action (`submitBet`) using the Supabase anon key; RLS allows INSERT but never SELECT on `bets`, so aggregates are exposed only via a `SECURITY DEFINER` Postgres RPC (`get_pool_stats`). The dashboard is a plain Server Component fetch — no polling, no route handler, no websocket. Guest identity is a typed name, no login; duplicate bets are blocked by a DB unique constraint, with a `localStorage` flag for immediate client-side UX.

**Tech Stack:** Next.js 14 (App Router, TypeScript), Tailwind CSS, `@supabase/supabase-js`, Vitest for pure-logic unit tests.

## Global Constraints

- Single pool per deployment, selected via `NEXT_PUBLIC_POOL_CODE` — no multi-pool support, no admin UI.
- No login for guests — identification is a typed name only.
- No realtime subscription and no polling — dashboard numbers are as fresh as the last page load.
- `bets` table has no anon SELECT policy, ever — aggregates only via `get_pool_stats` RPC. Never add a SELECT policy on `bets` as a shortcut.
- Duplicate-bet prevention is both: DB unique constraint on `(pool_id, lower(guest_name))` AND a `localStorage` flag for fast client UX.
- Weight is stored as total ounces (`int`); length is optional (`numeric`, nullable).
- Testing scope: Vitest unit tests only for pure logic (formatting, validation, error mapping, localStorage helpers). Server Actions, the RPC, and page rendering are verified manually in a browser — do not attempt to unit-test Supabase network calls or React Server/Client Components.
- Out of scope, do not build: real money/stakes, multiple pools, the 1g party big-screen view, any settlement/winner screen, realtime websockets.

---

### Task 1: Project scaffolding & toolchain

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `postcss.config.mjs`
- Create: `.gitignore`
- Create: `vitest.config.ts`
- Test: `tests/sanity.test.ts`

**Interfaces:**
- Produces: an `npm test` command running Vitest against `tests/**/*.test.ts` with a jsdom environment and an `@/*` path alias resolving to the repo root; an `npm run typecheck` command; an `npm run build`/`npm run dev` pair for Next.js.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "baby-reveal",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.45.4",
    "next": "^14.2.15",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/node": "^20.14.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "autoprefixer": "^10.4.19",
    "jsdom": "^24.1.0",
    "postcss": "^8.4.39",
    "tailwindcss": "^3.4.7",
    "typescript": "^5.5.4",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    },
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `next.config.mjs`**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

- [ ] **Step 4: Create `postcss.config.mjs`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 5: Create `.gitignore`**

```
node_modules
.next
.env*.local
*.tsbuildinfo
next-env.d.ts
```

- [ ] **Step 6: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 7: Write the sanity test**

```ts
// tests/sanity.test.ts
import { describe, expect, it } from "vitest";

describe("toolchain sanity", () => {
  it("runs a basic assertion", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: installs without error, creates `package-lock.json` and `node_modules`.

- [ ] **Step 9: Run the sanity test**

Run: `npm test`
Expected: PASS — 1 test passed.

- [ ] **Step 10: Run typecheck**

Run: `npm run typecheck`
Expected: exits 0 (no `.ts`/`.tsx` app files yet, so this is a trivial pass).

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json tsconfig.json next.config.mjs postcss.config.mjs .gitignore vitest.config.ts tests/sanity.test.ts
git commit -m "chore: scaffold Next.js + Vitest toolchain"
```

---

### Task 2: Root layout, global styles, placeholder home page

**Files:**
- Create: `app/layout.tsx`
- Create: `app/globals.css`
- Create: `app/page.tsx`
- Create: `tailwind.config.ts`

**Interfaces:**
- Consumes: nothing from prior tasks.
- Produces: a working `npm run build` for the rest of the plan to build on; a `font-hand` Tailwind utility class (Patrick Hand font) used by later UI components.

- [ ] **Step 1: Create `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        hand: ["var(--font-patrick-hand)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 2: Create `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #f0eee9;
}
```

- [ ] **Step 3: Create `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Patrick_Hand } from "next/font/google";
import "./globals.css";

const patrickHand = Patrick_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-patrick-hand",
});

export const metadata: Metadata = {
  title: "Baby Reveal Bet Pool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${patrickHand.variable} font-hand`}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Create a placeholder `app/page.tsx`**

Task 10 will replace the body of this file with the real bet slip. For now it just proves the build works.

```tsx
export default function Home() {
  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      <p>Baby Reveal Bet Pool — coming soon.</p>
    </main>
  );
}
```

- [ ] **Step 5: Verify the build**

Run: `npm run build`
Expected: build succeeds with no errors.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css app/page.tsx tailwind.config.ts
git commit -m "feat: add root layout, global styles, placeholder home page"
```

---

### Task 3: Supabase schema migration & seed

**Files:**
- Create: `supabase/migrations/0001_init.sql`
- Create: `supabase/seed.sql`
- Test: `tests/schema.test.ts`

**Interfaces:**
- Produces: the `pools` and `bets` tables, RLS policies, and the `get_pool_stats(p_invite_code text)` RPC that Tasks 7–11 depend on. This SQL is applied to the actual Supabase project out-of-band (Supabase CLI or SQL editor) — it is not run by the app or by `npm test`.

- [ ] **Step 1: Create the migration file**

```sql
-- supabase/migrations/0001_init.sql

create table pools (
  id           uuid primary key default gen_random_uuid(),
  invite_code  text unique not null,       -- e.g. "4127", shown in the UI
  couple_names text not null,              -- e.g. "JB & Sam"
  close_date   date not null
);

create table bets (
  id               uuid primary key default gen_random_uuid(),
  pool_id          uuid not null references pools(id),
  guest_name       text not null,
  pick             text not null check (pick in ('boy', 'girl')),
  guess_date       date not null,
  guess_weight_oz  int,
  guess_length_in  numeric,
  created_at       timestamptz not null default now()
);

-- Postgres table constraints only accept bare column names; deduping on a
-- case-folded name requires an expression, so it must be a unique index.
create unique index bets_pool_guest_unique on bets (pool_id, lower(guest_name));

alter table pools enable row level security;
alter table bets enable row level security;

create policy "pools are publicly readable" on pools
  for select using (true);

create policy "anyone can submit a bet" on bets
  for insert with check (true);
-- deliberately no select policy on bets: individual bets are never
-- readable via the anon key, only through the aggregate RPC below.

create function get_pool_stats(p_invite_code text)
returns table (
  total_bets       int,
  boy_count        int,
  girl_count       int,
  boy_pct          numeric,
  girl_pct         numeric,
  avg_guess_date   date,
  avg_weight_oz    numeric,
  avg_length_in    numeric,
  days_remaining   int
)
language sql
security definer
set search_path = public
as $$
  select
    count(b.id)::int,
    count(b.id) filter (where b.pick = 'boy')::int,
    count(b.id) filter (where b.pick = 'girl')::int,
    round(100.0 * count(b.id) filter (where b.pick = 'boy') / greatest(count(b.id), 1), 1),
    round(100.0 * count(b.id) filter (where b.pick = 'girl') / greatest(count(b.id), 1), 1),
    to_timestamp(avg(extract(epoch from b.guess_date)))::date,
    avg(b.guess_weight_oz),
    avg(b.guess_length_in),
    greatest(0, (p.close_date - current_date))::int
  from pools p
  left join bets b on b.pool_id = p.id
  where p.invite_code = p_invite_code
  group by p.close_date;
$$;

grant execute on function get_pool_stats(text) to anon, authenticated;
```

This matches the spec's Data Model exactly, including `avg_length_in` — `guess_length_in` is captured on every bet, so the aggregate is available even though the wireframe 1d dashboard (Task 12) only displays average date and weight.

- [ ] **Step 2: Create the dev seed file**

```sql
-- supabase/seed.sql
insert into pools (invite_code, couple_names, close_date)
values ('4127', 'JB & Sam', '2026-08-12')
on conflict (invite_code) do nothing;
```

- [ ] **Step 3: Write a smoke test for the migration file**

This can't execute against a real database in this test suite, so it's a guard against accidentally deleting or renaming the objects later code depends on.

```ts
// tests/schema.test.ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("supabase/migrations/0001_init.sql", "utf8");

describe("schema migration", () => {
  it("defines the pools table", () => {
    expect(sql).toContain("create table pools");
  });

  it("defines the bets table with the dedup constraint", () => {
    expect(sql).toContain("create table bets");
    expect(sql).toContain(
      "create unique index bets_pool_guest_unique on bets (pool_id, lower(guest_name))"
    );
  });

  it("enables RLS on both tables with no select policy on bets", () => {
    expect(sql).toContain("alter table pools enable row level security");
    expect(sql).toContain("alter table bets enable row level security");
    // pools legitimately has a public select policy; bets must not.
    expect(sql).not.toMatch(/on bets[\s\S]*?for select/);
  });

  it("defines the aggregate RPC and grants execute to anon", () => {
    expect(sql).toContain("create function get_pool_stats(p_invite_code text)");
    expect(sql).toContain("security definer");
    expect(sql).toContain("grant execute on function get_pool_stats(text) to anon, authenticated");
  });
});
```

- [ ] **Step 4: Run the test**

Run: `npm test -- tests/schema.test.ts`
Expected: PASS — 4 tests passed.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/0001_init.sql supabase/seed.sql tests/schema.test.ts
git commit -m "feat: add pools/bets schema, RLS, and get_pool_stats RPC"
```

---

### Task 4: Formatting helpers

**Files:**
- Create: `lib/format.ts`
- Test: `tests/format.test.ts`

**Interfaces:**
- Produces: `formatWeightOz(oz: number | null | undefined): string`, `formatAvgDate(date: string | null | undefined): string` — used by `components/Dashboard1d.tsx` in Task 12.

- [ ] **Step 1: Write the failing tests**

```ts
// tests/format.test.ts
import { describe, expect, it } from "vitest";
import { formatAvgDate, formatWeightOz } from "@/lib/format";

describe("formatWeightOz", () => {
  it("converts total ounces to lb/oz", () => {
    expect(formatWeightOz(116)).toBe("7 lb 4 oz");
  });

  it("handles an exact number of pounds", () => {
    expect(formatWeightOz(128)).toBe("8 lb 0 oz");
  });

  it("returns a dash for null", () => {
    expect(formatWeightOz(null)).toBe("—");
  });

  it("returns a dash for undefined", () => {
    expect(formatWeightOz(undefined)).toBe("—");
  });
});

describe("formatAvgDate", () => {
  it("formats an ISO date as month + day", () => {
    expect(formatAvgDate("2026-08-21")).toBe("Aug 21");
  });

  it("returns a dash for null", () => {
    expect(formatAvgDate(null)).toBe("—");
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/format.test.ts`
Expected: FAIL with "Cannot find module '@/lib/format'".

- [ ] **Step 3: Implement `lib/format.ts`**

```ts
export function formatWeightOz(oz: number | null | undefined): string {
  if (oz == null) return "—";
  const pounds = Math.floor(oz / 16);
  const ounces = Math.round(oz % 16);
  return `${pounds} lb ${ounces} oz`;
}

export function formatAvgDate(date: string | null | undefined): string {
  if (!date) return "—";
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/format.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts tests/format.test.ts
git commit -m "feat: add weight and date formatting helpers"
```

---

### Task 5: Bet input validation

**Files:**
- Create: `lib/validateBet.ts`
- Test: `tests/validateBet.test.ts`

**Interfaces:**
- Produces: `type BetInput = { guestName: string; pick: "boy" | "girl"; guessDate: string; guessWeightOz: number; guessLengthIn?: number }`, `type ValidationResult = { ok: true; value: BetInput } | { ok: false; error: string }`, `function validateBetInput(input: { guestName: unknown; pick: unknown; guessDate: unknown; guessWeightOz?: unknown; guessLengthIn?: unknown }): ValidationResult` — consumed by `app/actions/submitBet.ts` in Task 8.

- [ ] **Step 1: Write the failing tests**

```ts
// tests/validateBet.test.ts
import { describe, expect, it } from "vitest";
import { validateBetInput } from "@/lib/validateBet";

const validInput = {
  guestName: "Jamie",
  pick: "boy",
  guessDate: "2026-08-19",
  guessWeightOz: "116",
  guessLengthIn: "20",
};

describe("validateBetInput", () => {
  it("accepts a fully filled-in bet", () => {
    const result = validateBetInput(validInput);
    expect(result).toEqual({
      ok: true,
      value: {
        guestName: "Jamie",
        pick: "boy",
        guessDate: "2026-08-19",
        guessWeightOz: 116,
        guessLengthIn: 20,
      },
    });
  });

  it("accepts a bet with no length guess", () => {
    const result = validateBetInput({ ...validInput, guessLengthIn: "" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guessLengthIn).toBeUndefined();
    }
  });

  it("trims the guest name", () => {
    const result = validateBetInput({ ...validInput, guestName: "  Jamie  " });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guestName).toBe("Jamie");
    }
  });

  it("rejects an empty name", () => {
    const result = validateBetInput({ ...validInput, guestName: "   " });
    expect(result).toEqual({ ok: false, error: "Enter a name." });
  });

  it("rejects a pick that isn't boy or girl", () => {
    const result = validateBetInput({ ...validInput, pick: "unicorn" });
    expect(result).toEqual({ ok: false, error: "Pick boy or girl." });
  });

  it("rejects a malformed date", () => {
    const result = validateBetInput({ ...validInput, guessDate: "not-a-date" });
    expect(result).toEqual({ ok: false, error: "Enter a valid arrival date." });
  });

  it("rejects a missing weight", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "" });
    expect(result).toEqual({ ok: false, error: "Enter a valid weight." });
  });

  it("rejects a negative length", () => {
    const result = validateBetInput({ ...validInput, guessLengthIn: "-5" });
    expect(result).toEqual({ ok: false, error: "Enter a valid length." });
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/validateBet.test.ts`
Expected: FAIL with "Cannot find module '@/lib/validateBet'".

- [ ] **Step 3: Implement `lib/validateBet.ts`**

```ts
export type BetInput = {
  guestName: string;
  pick: "boy" | "girl";
  guessDate: string;
  guessWeightOz: number;
  guessLengthIn?: number;
};

export type ValidationResult =
  | { ok: true; value: BetInput }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateBetInput(input: {
  guestName: unknown;
  pick: unknown;
  guessDate: unknown;
  guessWeightOz?: unknown;
  guessLengthIn?: unknown;
}): ValidationResult {
  const guestName = typeof input.guestName === "string" ? input.guestName.trim() : "";
  if (!guestName) {
    return { ok: false, error: "Enter a name." };
  }
  if (guestName.length > 100) {
    return { ok: false, error: "Name is too long." };
  }

  if (input.pick !== "boy" && input.pick !== "girl") {
    return { ok: false, error: "Pick boy or girl." };
  }

  if (
    typeof input.guessDate !== "string" ||
    !DATE_RE.test(input.guessDate) ||
    Number.isNaN(new Date(input.guessDate).getTime())
  ) {
    return { ok: false, error: "Enter a valid arrival date." };
  }

  const weightProvided =
    input.guessWeightOz !== undefined &&
    input.guessWeightOz !== null &&
    input.guessWeightOz !== "";
  const weightNum = weightProvided ? Number(input.guessWeightOz) : NaN;
  if (!weightProvided || !Number.isFinite(weightNum) || weightNum <= 0) {
    return { ok: false, error: "Enter a valid weight." };
  }

  let guessLengthIn: number | undefined;
  const lengthProvided =
    input.guessLengthIn !== undefined &&
    input.guessLengthIn !== null &&
    input.guessLengthIn !== "";
  if (lengthProvided) {
    const lengthNum = Number(input.guessLengthIn);
    if (!Number.isFinite(lengthNum) || lengthNum <= 0) {
      return { ok: false, error: "Enter a valid length." };
    }
    guessLengthIn = lengthNum;
  }

  return {
    ok: true,
    value: {
      guestName,
      pick: input.pick,
      guessDate: input.guessDate,
      guessWeightOz: weightNum,
      guessLengthIn,
    },
  };
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/validateBet.test.ts`
Expected: PASS — 8 tests passed.

- [ ] **Step 5: Commit**

```bash
git add lib/validateBet.ts tests/validateBet.test.ts
git commit -m "feat: add bet input validation"
```

---

### Task 6: localStorage bet persistence

**Files:**
- Create: `lib/localStorage.ts`
- Test: `tests/localStorage.test.ts`

**Interfaces:**
- Consumes: nothing (standalone, browser-only helper).
- Produces: `type LocalBet = { guestName: string; pick: "boy" | "girl"; guessDate: string; guessWeightOz: number; guessLengthIn?: number }`, `saveLocalBet(poolCode: string, bet: LocalBet): void`, `getLocalBet(poolCode: string): LocalBet | null` — consumed by `components/BetForm.tsx` (Task 9), `components/BetSlipGate.tsx` (Task 10), and `components/YourCallBadge.tsx` (Task 12).

- [ ] **Step 1: Write the failing tests**

```ts
// tests/localStorage.test.ts
import { beforeEach, describe, expect, it } from "vitest";
import { getLocalBet, saveLocalBet } from "@/lib/localStorage";

const bet = {
  guestName: "Jamie",
  pick: "boy" as const,
  guessDate: "2026-08-19",
  guessWeightOz: 116,
  guessLengthIn: 20,
};

beforeEach(() => {
  window.localStorage.clear();
});

describe("localStorage bet persistence", () => {
  it("returns null when nothing is saved", () => {
    expect(getLocalBet("4127")).toBeNull();
  });

  it("round-trips a saved bet", () => {
    saveLocalBet("4127", bet);
    expect(getLocalBet("4127")).toEqual(bet);
  });

  it("keeps bets for different pool codes separate", () => {
    saveLocalBet("4127", bet);
    expect(getLocalBet("9999")).toBeNull();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/localStorage.test.ts`
Expected: FAIL with "Cannot find module '@/lib/localStorage'".

- [ ] **Step 3: Implement `lib/localStorage.ts`**

```ts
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
  window.localStorage.setItem(storageKey(poolCode), JSON.stringify(bet));
}

export function getLocalBet(poolCode: string): LocalBet | null {
  const raw = window.localStorage.getItem(storageKey(poolCode));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LocalBet;
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/localStorage.test.ts`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Commit**

```bash
git add lib/localStorage.ts tests/localStorage.test.ts
git commit -m "feat: add localStorage bet persistence helpers"
```

---

### Task 7: Supabase server client & insert-error mapping

**Files:**
- Create: `lib/supabaseServer.ts`
- Create: `lib/mapInsertError.ts`
- Create: `.env.local.example`
- Test: `tests/mapInsertError.test.ts`

**Interfaces:**
- Produces: `createServerSupabaseClient(): SupabaseClient` — consumed by `app/actions/submitBet.ts` (Task 8) and `lib/poolStats.ts` (Task 11). `mapInsertError(error: { code?: string } | null): string` — consumed by `app/actions/submitBet.ts` (Task 8).

- [ ] **Step 1: Write the failing test for the error mapper**

```ts
// tests/mapInsertError.test.ts
import { describe, expect, it } from "vitest";
import { mapInsertError } from "@/lib/mapInsertError";

describe("mapInsertError", () => {
  it("maps a unique-violation code to a duplicate-name message", () => {
    expect(mapInsertError({ code: "23505" })).toBe(
      "That name already has a bet in this pool."
    );
  });

  it("maps any other code to a generic message", () => {
    expect(mapInsertError({ code: "XX000" })).toBe(
      "Something went wrong, try again."
    );
  });

  it("maps a null error to a generic message", () => {
    expect(mapInsertError(null)).toBe("Something went wrong, try again.");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/mapInsertError.test.ts`
Expected: FAIL with "Cannot find module '@/lib/mapInsertError'".

- [ ] **Step 3: Implement `lib/mapInsertError.ts`**

```ts
export function mapInsertError(error: { code?: string } | null): string {
  if (error?.code === "23505") {
    return "That name already has a bet in this pool.";
  }
  return "Something went wrong, try again.";
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/mapInsertError.test.ts`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Implement `lib/supabaseServer.ts`**

This isn't unit-tested — it just wires up env vars, and is exercised for real in Task 13's manual verification.

```ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function createServerSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Missing Supabase environment variables.");
  }
  return createClient(url, anonKey);
}
```

- [ ] **Step 6: Create `.env.local.example`**

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_POOL_CODE=4127
```

- [ ] **Step 7: Commit**

```bash
git add lib/supabaseServer.ts lib/mapInsertError.ts .env.local.example tests/mapInsertError.test.ts
git commit -m "feat: add Supabase server client and insert-error mapper"
```

---

### Task 8: submitBet Server Action

**Files:**
- Create: `app/actions/submitBet.ts`

**Interfaces:**
- Consumes: `validateBetInput` from `@/lib/validateBet` (Task 5), `createServerSupabaseClient` from `@/lib/supabaseServer` (Task 7), `mapInsertError` from `@/lib/mapInsertError` (Task 7).
- Produces: `type SubmitBetResult = { ok: true } | { ok: false; error: string }`, `async function submitBet(poolCode: string, rawInput: { guestName: string; pick: string; guessDate: string; guessWeightOz: string; guessLengthIn: string }): Promise<SubmitBetResult>` — consumed by `components/BetForm.tsx` (Task 9).

Not unit-tested (requires a live Supabase connection) — verified manually in Task 13.

- [ ] **Step 1: Implement `app/actions/submitBet.ts`**

```ts
"use server";

import { createServerSupabaseClient } from "@/lib/supabaseServer";
import { mapInsertError } from "@/lib/mapInsertError";
import { validateBetInput } from "@/lib/validateBet";

export type SubmitBetResult = { ok: true } | { ok: false; error: string };

export async function submitBet(
  poolCode: string,
  rawInput: {
    guestName: string;
    pick: string;
    guessDate: string;
    guessWeightOz: string;
    guessLengthIn: string;
  }
): Promise<SubmitBetResult> {
  const validation = validateBetInput(rawInput);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const supabase = createServerSupabaseClient();

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select("id, close_date")
    .eq("invite_code", poolCode)
    .single();

  if (poolError || !pool) {
    return { ok: false, error: "This pool doesn't exist." };
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (pool.close_date < todayStr) {
    return { ok: false, error: "This pool's book has closed." };
  }

  const { error: insertError } = await supabase.from("bets").insert({
    pool_id: pool.id,
    guest_name: validation.value.guestName,
    pick: validation.value.pick,
    guess_date: validation.value.guessDate,
    guess_weight_oz: validation.value.guessWeightOz,
    guess_length_in: validation.value.guessLengthIn ?? null,
  });

  if (insertError) {
    return { ok: false, error: mapInsertError(insertError) };
  }

  return { ok: true };
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add app/actions/submitBet.ts
git commit -m "feat: add submitBet server action"
```

---

### Task 9: BetForm client component (wireframe 1a)

**Files:**
- Create: `components/BetForm.tsx`

**Interfaces:**
- Consumes: `submitBet` from `@/app/actions/submitBet` (Task 8), `saveLocalBet` from `@/lib/localStorage` (Task 6).
- Produces: `function BetForm({ poolCode }: { poolCode: string }): JSX.Element` — consumed by `components/BetSlipGate.tsx` (Task 10).

Not unit-tested (interactive React component) — verified manually in Task 13.

- [ ] **Step 1: Implement `components/BetForm.tsx`**

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { submitBet } from "@/app/actions/submitBet";
import { saveLocalBet } from "@/lib/localStorage";

export function BetForm({ poolCode }: { poolCode: string }) {
  const router = useRouter();
  const [pick, setPick] = useState<"boy" | "girl" | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guessDate, setGuessDate] = useState("");
  const [guessWeightOz, setGuessWeightOz] = useState("");
  const [guessLengthIn, setGuessLengthIn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!pick) {
      setError("Pick boy or girl.");
      return;
    }
    setSubmitting(true);
    setError(null);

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
      <h1 className="mb-4 text-2xl font-hand">Place your call</h1>

      <input
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        placeholder="Your name"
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
          BOY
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
          GIRL
        </button>
      </div>

      <label className="mb-1 block text-sm text-gray-600">Arrival date</label>
      <input
        type="date"
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        value={guessDate}
        onChange={(e) => setGuessDate(e.target.value)}
      />

      <label className="mb-1 block text-sm text-gray-600">Weight (oz)</label>
      <input
        type="number"
        className="mb-3 w-full border-b-2 border-black/80 bg-transparent py-1 text-lg outline-none"
        value={guessWeightOz}
        onChange={(e) => setGuessWeightOz(e.target.value)}
      />

      <label className="mb-1 block text-sm text-gray-600">
        Length (in, optional)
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
        {submitting ? "Locking in…" : "Lock in bet"}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add components/BetForm.tsx
git commit -m "feat: add BetForm component (wireframe 1a)"
```

---

### Task 10: BetSlipGate and wiring into the home page

**Files:**
- Create: `components/BetSlipGate.tsx`
- Modify: `app/page.tsx` (replace the Task 2 placeholder body)

**Interfaces:**
- Consumes: `getLocalBet` from `@/lib/localStorage` (Task 6), `BetForm` from `@/components/BetForm` (Task 9).
- Produces: `function BetSlipGate({ poolCode }: { poolCode: string }): JSX.Element | null`.

Not unit-tested (browser redirect behavior) — verified manually in Task 13.

- [ ] **Step 1: Implement `components/BetSlipGate.tsx`**

```tsx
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
```

- [ ] **Step 2: Replace `app/page.tsx`**

```tsx
import { BetSlipGate } from "@/components/BetSlipGate";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      <BetSlipGate poolCode={POOL_CODE} />
    </main>
  );
}
```

- [ ] **Step 3: Run the build**

Run: `npm run build`
Expected: build succeeds with no errors.

- [ ] **Step 4: Commit**

```bash
git add components/BetSlipGate.tsx app/page.tsx
git commit -m "feat: wire bet slip page with already-bet redirect guard"
```

---

### Task 11: Pool stats fetcher

**Files:**
- Create: `lib/poolStats.ts`

**Interfaces:**
- Consumes: `createServerSupabaseClient` from `@/lib/supabaseServer` (Task 7).
- Produces: `type PoolStats = { totalBets: number; boyCount: number; girlCount: number; boyPct: number; girlPct: number; avgGuessDate: string | null; avgWeightOz: number | null; avgLengthIn: number | null; daysRemaining: number }`, `async function fetchPoolStats(poolCode: string): Promise<PoolStats | null>` — consumed by `app/dashboard/page.tsx` (Task 12).

Not unit-tested (requires a live Supabase connection) — verified manually in Task 13.

- [ ] **Step 1: Implement `lib/poolStats.ts`**

```ts
import { createServerSupabaseClient } from "@/lib/supabaseServer";

export type PoolStats = {
  totalBets: number;
  boyCount: number;
  girlCount: number;
  boyPct: number;
  girlPct: number;
  avgGuessDate: string | null;
  avgWeightOz: number | null;
  avgLengthIn: number | null;
  daysRemaining: number;
};

type RawPoolStats = {
  total_bets: number;
  boy_count: number;
  girl_count: number;
  boy_pct: number;
  girl_pct: number;
  avg_guess_date: string | null;
  avg_weight_oz: number | null;
  avg_length_in: number | null;
  days_remaining: number;
};

export async function fetchPoolStats(poolCode: string): Promise<PoolStats | null> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .rpc("get_pool_stats", { p_invite_code: poolCode })
    .single<RawPoolStats>();

  if (error || !data) {
    return null;
  }

  return {
    totalBets: data.total_bets,
    boyCount: data.boy_count,
    girlCount: data.girl_count,
    boyPct: data.boy_pct,
    girlPct: data.girl_pct,
    avgGuessDate: data.avg_guess_date,
    avgWeightOz: data.avg_weight_oz,
    avgLengthIn: data.avg_length_in,
    daysRemaining: data.days_remaining,
  };
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add lib/poolStats.ts
git commit -m "feat: add pool stats fetcher"
```

---

### Task 12: Dashboard (wireframe 1d)

**Files:**
- Create: `components/YourCallBadge.tsx`
- Create: `components/Dashboard1d.tsx`
- Create: `app/dashboard/page.tsx`

**Interfaces:**
- Consumes: `getLocalBet` from `@/lib/localStorage` (Task 6), `formatWeightOz`/`formatAvgDate` from `@/lib/format` (Task 4), `PoolStats`/`fetchPoolStats` from `@/lib/poolStats` (Task 11).
- Produces: the `/dashboard` route.

Not unit-tested (React Server/Client Components) — verified manually in Task 13.

- [ ] **Step 1: Implement `components/YourCallBadge.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { getLocalBet } from "@/lib/localStorage";

export function YourCallBadge({ poolCode }: { poolCode: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const bet = getLocalBet(poolCode);
    if (bet) {
      setText(`Your call: ${bet.pick.toUpperCase()}`);
    }
  }, [poolCode]);

  if (!text) return null;
  return <p className="text-sm text-gray-600">{text}</p>;
}
```

- [ ] **Step 2: Implement `components/Dashboard1d.tsx`**

```tsx
import { formatAvgDate, formatWeightOz } from "@/lib/format";
import type { PoolStats } from "@/lib/poolStats";
import { YourCallBadge } from "@/components/YourCallBadge";

export function Dashboard1d({
  stats,
  poolCode,
}: {
  stats: PoolStats;
  poolCode: string;
}) {
  return (
    <div className="mx-auto max-w-sm rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3 flex justify-between text-sm text-gray-500">
        <span>THE BOOK</span>
        <span>{stats.daysRemaining}d left</span>
      </div>

      <h1 className="mb-4 text-2xl font-hand">
        {Math.round(stats.boyPct)} / {Math.round(stats.girlPct)}
      </h1>

      <div className="mb-3 flex h-32 overflow-hidden rounded-lg border-2 border-black">
        <div
          className="flex flex-col justify-center bg-blue-100 pl-3"
          style={{ flexBasis: `${stats.boyPct}%` }}
        >
          <span className="font-hand text-lg">BOY</span>
          <span className="font-hand text-3xl">{Math.round(stats.boyPct)}%</span>
          <span className="text-sm text-gray-600">{stats.boyCount} bets</span>
        </div>
        <div
          className="flex flex-col justify-center bg-pink-100 pl-3"
          style={{ flexBasis: `${stats.girlPct}%` }}
        >
          <span className="font-hand text-lg text-gray-600">GIRL</span>
          <span className="font-hand text-3xl text-gray-600">
            {Math.round(stats.girlPct)}%
          </span>
          <span className="text-sm text-gray-600">{stats.girlCount} bets</span>
        </div>
      </div>

      <YourCallBadge poolCode={poolCode} />

      <div className="mt-4 border-t border-dashed border-gray-400 pt-3">
        <div className="mb-2 flex justify-between text-base">
          <span>Arrival date</span>
          <span>{formatAvgDate(stats.avgGuessDate)}</span>
        </div>
        <div className="flex justify-between text-base">
          <span>Weight</span>
          <span>{formatWeightOz(stats.avgWeightOz)}</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Implement `app/dashboard/page.tsx`**

```tsx
import { fetchPoolStats } from "@/lib/poolStats";
import { Dashboard1d } from "@/components/Dashboard1d";

const POOL_CODE = process.env.NEXT_PUBLIC_POOL_CODE ?? "";

export default async function DashboardPage() {
  const stats = await fetchPoolStats(POOL_CODE);

  return (
    <main className="min-h-screen bg-[#f0eee9] px-4 py-10">
      {stats ? (
        <Dashboard1d stats={stats} poolCode={POOL_CODE} />
      ) : (
        <p className="mx-auto max-w-sm text-center text-gray-600">
          Couldn&apos;t load the latest numbers, refresh to try again.
        </p>
      )}
    </main>
  );
}
```

- [ ] **Step 4: Run the build**

Run: `npm run build`
Expected: build succeeds with no errors.

- [ ] **Step 5: Commit**

```bash
git add components/YourCallBadge.tsx components/Dashboard1d.tsx app/dashboard/page.tsx
git commit -m "feat: add dashboard page (wireframe 1d)"
```

---

### Task 13: End-to-end manual verification

**Files:** none (verification only).

**Interfaces:** none.

- [ ] **Step 1: Provision a Supabase project**

Create a project at supabase.com (or use an existing dev project). Apply `supabase/migrations/0001_init.sql` and `supabase/seed.sql` via the SQL editor, in that order.

- [ ] **Step 2: Set local environment variables**

Copy `.env.local.example` to `.env.local` and fill in the project's URL, anon key, and set `NEXT_PUBLIC_POOL_CODE=4127` (matching the seeded pool).

- [ ] **Step 3: Run the dev server**

Run: `npm run dev`
Expected: server starts on `http://localhost:3000` with no errors.

- [ ] **Step 4: Walk through the happy path**

In a browser: open `/`, confirm the bet slip renders. Enter a name, pick BOY, fill in date and weight, submit. Confirm redirect to `/dashboard` showing 100% BOY, 1 bet, "Your call: BOY".

- [ ] **Step 5: Verify the duplicate-name guard**

Open `/` in a private/incognito window (fresh `localStorage`), submit a bet using the *same name* as Step 4. Confirm the form shows "That name already has a bet in this pool." and does not redirect.

- [ ] **Step 6: Verify the already-bet redirect**

In the original (non-incognito) browser, navigate back to `/`. Confirm it redirects straight to `/dashboard` without showing the form again.

- [ ] **Step 7: Verify the closed-book path**

In the Supabase SQL editor, temporarily set the seeded pool's `close_date` to yesterday. Attempt a new bet from a fresh browser session; confirm it's rejected with "This pool's book has closed." Reset `close_date` back to its original value afterward.

- [ ] **Step 8: Confirm no dashboard auto-refresh**

With `/dashboard` open, submit another bet from a different browser session, then confirm the already-open dashboard tab does *not* update its numbers until manually refreshed — this is the intended fetch-on-load behavior, not a bug.
