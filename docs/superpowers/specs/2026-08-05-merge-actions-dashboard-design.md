# Merge bet form and dashboard into one screen

## Problem

`/` shows the bet form (`BetSlipGate` → `BetForm`), `/dashboard` shows pool
stats (`Dashboard1d`). Two screens for what's really one flow: place a bet,
see the pool's current split. Merge them into a single screen at `/`.

## Design

**Layout**: stacked, both sections visible on one page. Stats on top, bet
form below.

**Route**: `/` becomes the merged screen. `/dashboard` is deleted (no
redirect — small private app, no external links to preserve).

**Post-bet state**: once the user has already placed a bet (checked via
`getLocalBet` in localStorage), the form is replaced with a short
confirmation line instead of staying visible. Stats always show regardless.

### Components

- **`app/page.tsx`** — becomes an async server component (mirrors what
  `app/dashboard/page.tsx` does today): fetches `stats = await
  fetchPoolStats(POOL_CODE)`, renders `Dashboard1d` (or the existing "no se
  pudieron cargar los datos" fallback if `stats` is null) followed by
  `BetSlipGate`, inside the existing `<main>` wrapper.

- **`components/BetSlipGate.tsx`** — drop the `router.replace("/dashboard")`
  effect. Instead: after checking `getLocalBet(poolCode)`, if a bet exists,
  render a short confirmation message; otherwise render `BetForm` as today.

- **`components/BetForm.tsx`** — on successful submit, replace
  `router.push("/dashboard")` with `router.refresh()`. Since `/` is now the
  server component fetching stats, this re-fetches stats and re-renders
  `BetSlipGate`, which re-checks localStorage and flips to the confirmation
  state.

- **`app/dashboard/`** — deleted entirely.

### Data flow

Unchanged sources: `fetchPoolStats` (server, Supabase RPC) for stats,
`submitBet` server action for writes, `getLocalBet`/`saveLocalBet` for the
client-side "have I already bet" check. Only the routing/composition around
them changes.

### Error handling

Unchanged: `fetchPoolStats` returning `null` still shows the existing
Spanish fallback paragraph. `BetForm` still surfaces `submitBet` errors
inline above the submit button.

### Testing

Manual, via dev server:
- Fresh visitor (no local bet): stats render, form renders below, submit
  works, page updates in place to show confirmation instead of form.
- Returning visitor (local bet present): stats render, confirmation message
  shows instead of form, no flash of the form first.
- Stats fetch failure: fallback paragraph still shows.
- `/dashboard` returns 404.
