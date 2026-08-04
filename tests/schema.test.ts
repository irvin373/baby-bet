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
