import { describe, expect, it } from "vitest";
import { slipRows, type SlipLeg } from "./betslip";

const leg = (owner: string, status: SlipLeg["status"]): SlipLeg => ({ id: `${owner}-${status}`, owner, label: "x", status });

describe("slipRows", () => {
  it("sorts missing, then misses, open, hits, pushes", () => {
    const rows = slipRows([
      leg("Avery", "push"),
      leg("Kit", "hit"),
      leg("Lane", "open"),
      leg("Ellis", "miss"),
      leg("Finley", "hit"),
    ]);
    const order = rows.map((r) => r.status);
    const first = (s: string) => order.indexOf(s as never);
    expect(first("missing")).toBe(0);
    expect(first("miss")).toBeLessThan(first("open"));
    expect(first("open")).toBeLessThan(first("hit"));
    expect(first("hit")).toBeLessThan(first("push"));
    expect(order[order.length - 1]).toBe("push");
  });

  it("gives every player without a pick a missing row", () => {
    const rows = slipRows([leg("Avery", "hit")]);
    expect(rows).toHaveLength(12);
    expect(rows.filter((r) => r.status === "missing")).toHaveLength(11);
    expect(rows.find((r) => r.slug === "avery")?.status).toBe("hit");
  });

  it("matches owners ignoring case and skips unknown owners", () => {
    const rows = slipRows([leg("gray", "miss"), leg("TBD", "hit")]);
    expect(rows.find((r) => r.slug === "gray")?.status).toBe("miss");
    expect(rows.some((r) => r.status === "hit")).toBe(false);
  });

  it("lists a player once per pick, ties by name", () => {
    const rows = slipRows([leg("Avery", "hit"), { ...leg("Avery", "hit"), id: "second" }, leg("Lane", "hit")]);
    const hits = rows.filter((r) => r.status === "hit").map((r) => r.name);
    expect(hits).toEqual(["Avery", "Avery", "Lane"]);
  });
});
