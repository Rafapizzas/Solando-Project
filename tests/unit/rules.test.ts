import { describe, expect, it } from "vitest";
import { MAX_ATTRIBUTE, RANKS, rankFor } from "@/lib/solando/rules";

describe("tabela de ranks", () => {
  it("cobre de 0 a 100 sem buracos nem sobreposição", () => {
    expect(RANKS[0].min).toBe(0);
    expect(RANKS[RANKS.length - 1].max).toBe(MAX_ATTRIBUTE);
    for (let i = 1; i < RANKS.length; i++) {
      expect(RANKS[i].min).toBe(RANKS[i - 1].max + 1);
    }
  });

  it("a vantagem em dados nunca diminui conforme o rank sobe", () => {
    for (let i = 2; i < RANKS.length; i++) {
      expect(RANKS[i].diceMod).toBeGreaterThanOrEqual(RANKS[i - 1].diceMod);
    }
  });
});

describe("rankFor", () => {
  it.each([
    [0, "F"],
    [1, "E"],
    [4, "E"],
    [5, "D"],
    [19, "D"],
    [20, "C"],
    [39, "C"],
    [40, "B"],
    [69, "B"],
    [70, "A"],
    [99, "A"],
    [100, "S"],
  ])("%i pontos = Rank %s", (points, rank) => {
    expect(rankFor(points).rank).toBe(rank);
  });

  it("valores acima do teto continuam em S e negativos viram F", () => {
    expect(rankFor(150).rank).toBe("S");
    expect(rankFor(-5).rank).toBe("F");
  });
});
