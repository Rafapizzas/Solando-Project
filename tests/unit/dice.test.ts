import { afterEach, describe, expect, it, vi } from "vitest";
import {
  gamblerLuck,
  roll,
  rollAttribute,
  rollExpression,
} from "@/lib/solando/dice";

/** Faz Math.random devolver a sequência dada (e repete o último valor se acabar). */
function mockRandom(...values: number[]) {
  let i = 0;
  vi.spyOn(Math, "random").mockImplementation(
    () => values[Math.min(i++, values.length - 1)],
  );
}

afterEach(() => vi.restoreAllMocks());

describe("roll", () => {
  it("rola um único dado quando não há vantagem nem desvantagem", () => {
    mockRandom(0.5); // floor(0.5 * 100) + 1 = 51
    const r = roll();
    expect(r.pool).toEqual([51]);
    expect(r.chosen).toBe(51);
    expect(r.total).toBe(51);
  });

  it("vantagem rola |N|+1 dados e escolhe o maior", () => {
    mockRandom(0.1, 0.9, 0.5); // 11, 91, 51
    const r = roll(100, 2);
    expect(r.pool).toEqual([11, 91, 51]);
    expect(r.chosen).toBe(91);
  });

  it("desvantagem rola |N|+1 dados e escolhe o menor", () => {
    mockRandom(0.1, 0.9, 0.5);
    const r = roll(100, -2);
    expect(r.chosen).toBe(11);
  });

  it("soma o modificador plano ao dado escolhido", () => {
    mockRandom(0.5);
    expect(roll(100, 0, 10).total).toBe(61);
    mockRandom(0.5);
    expect(roll(100, 0, -10).total).toBe(41);
  });

  it("marca crítico a partir de 96 e falha crítica até 5 (só no d100)", () => {
    mockRandom(0.95); // 96
    expect(roll().crit).toBe("critico");
    mockRandom(0.94); // 95
    expect(roll().crit).toBeNull();
    mockRandom(0.04); // 5
    expect(roll().crit).toBe("falha-critica");
    mockRandom(0.05); // 6
    expect(roll().crit).toBeNull();
  });

  it("não marca crítico em dados que não são d100", () => {
    mockRandom(0.99);
    expect(roll(20).crit).toBeNull();
  });

  it("os valores ficam sempre entre 1 e o número de faces", () => {
    for (let i = 0; i < 500; i++) {
      const { chosen } = roll(100);
      expect(chosen).toBeGreaterThanOrEqual(1);
      expect(chosen).toBeLessThanOrEqual(100);
    }
  });
});

describe("rollAttribute", () => {
  it("atributo zerado (Rank F) é falha absoluta", () => {
    expect(rollAttribute(0).falhaAbsoluta).toBe(true);
    expect(rollAttribute(1).falhaAbsoluta).toBe(false);
  });

  it("o rank do atributo vira dados de vantagem ou desvantagem", () => {
    expect(rollAttribute(2).diceMod).toBe(-1); // Rank E
    expect(rollAttribute(10).diceMod).toBe(0); // Rank D
    expect(rollAttribute(25).diceMod).toBe(1); // Rank C
    expect(rollAttribute(100).diceMod).toBe(4); // Rank S
  });

  it("cada nível de competência soma +10", () => {
    mockRandom(0.5);
    const r = rollAttribute(10, 3, 5); // 51 + 30 + 5
    expect(r.modifier).toBe(35);
    expect(r.total).toBe(86);
  });
});

describe("rollExpression", () => {
  it("interpreta expressões como 2d20+5 e 1d100-4", () => {
    mockRandom(0.0, 0.99); // 1 e 20
    const r = rollExpression("2d20+5");
    expect(r?.pool).toEqual([1, 20]);
    expect(r?.total).toBe(26);

    mockRandom(0.5);
    expect(rollExpression("1d100 - 4")?.total).toBe(47);
  });

  it("devolve null para texto inválido", () => {
    expect(rollExpression("abc")).toBeNull();
    expect(rollExpression("d20")).toBeNull();
    expect(rollExpression("")).toBeNull();
  });
});

describe("gamblerLuck (Homem Apostador)", () => {
  it("20 no d20 vira 40 de sorte", () => {
    mockRandom(0.99);
    expect(gamblerLuck()).toEqual({ die: 20, luck: 40, nula: false });
  });

  it("1 no d20 zera a sorte", () => {
    mockRandom(0);
    expect(gamblerLuck()).toEqual({ die: 1, luck: 0, nula: true });
  });

  it("qualquer outro valor é a própria sorte", () => {
    mockRandom(0.5); // 11
    expect(gamblerLuck()).toEqual({ die: 11, luck: 11, nula: false });
  });
});
