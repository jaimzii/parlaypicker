import { describe, expect, it } from "vitest";
import { badges, extremes, standings, streakBadge, type WeekResults } from "./stats";

const weeks: WeekResults[] = [
  { weekNumber: 1, legs: [{ owner: "Avery", result: "hit" }, { owner: "Kit", result: "miss" }] },
  { weekNumber: 2, legs: [{ owner: "Avery", result: "hit" }, { owner: "Kit", result: "push" }] },
  { weekNumber: 3, legs: [{ owner: "avery", result: "miss" }, { owner: "Kit", result: "miss" }] },
];

describe("standings", () => {
  const rows = standings(weeks);
  it("ranks by hit rate and leaves players with no legs last", () => {
    expect(rows[0].name).toBe("Avery");
    expect(rows[0].record).toEqual({ wins: 2, losses: 1, pushes: 0 });
    expect(rows[1].name).toBe("Kit");
    expect(rows[1].record).toEqual({ wins: 0, losses: 2, pushes: 1 });
    expect(rows[rows.length - 1].rate).toBeNull();
  });
  it("finds the best and worst picker", () => {
    const { best, worst } = extremes(rows);
    expect(best.map((r) => r.name)).toEqual(["Avery"]);
    expect(worst.map((r) => r.name)).toEqual(["Kit"]);
  });
  it("lists every player when they tie", () => {
    const tie = standings([{ weekNumber: 1, legs: [{ owner: "Avery", result: "hit" }, { owner: "Lane", result: "hit" }] }]);
    expect(extremes(tie).best.map((r) => r.name).sort()).toEqual(["Avery", "Lane"]);
  });
  it("has no extremes before anything has settled", () => {
    expect(extremes(standings([]))).toEqual({ best: [], worst: [] });
  });
});

describe("streakBadge", () => {
  it("gives fire for three hits in a row and ice for three misses", () => {
    expect(streakBadge(["miss", "hit", "hit", "hit"])).toBe("fire");
    expect(streakBadge(["hit", "miss", "miss", "miss"])).toBe("ice");
  });
  it("only counts the current run", () => {
    expect(streakBadge(["hit", "hit", "hit", "miss"])).toBeNull();
    expect(streakBadge(["hit", "hit"])).toBeNull();
  });
  it("skips pushes without breaking the run", () => {
    expect(streakBadge(["hit", "push", "hit", "hit"])).toBe("fire");
  });
});

describe("badges", () => {
  it("reads legs in week order, whatever order the weeks arrive in", () => {
    const leg = (owner: string, result: string) => ({ owner, result });
    const out = badges([
      { weekNumber: 3, legs: [leg("Avery", "hit"), leg("Kit", "miss")] },
      { weekNumber: 1, legs: [leg("Avery", "hit"), leg("Kit", "miss")] },
      { weekNumber: 2, legs: [leg("avery", "hit"), leg("Kit", "miss")] },
    ]);
    expect(out.get("avery")).toBe("fire");
    expect(out.get("kit")).toBe("ice");
    expect(out.has("lane")).toBe(false);
  });
});
