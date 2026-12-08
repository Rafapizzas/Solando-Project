import { describe, expect, it } from "vitest";
import {
  conditionKi,
  conditionPoints,
  derivedStats,
  newCharacter,
  normalizeCharacter,
  remainingAttributePoints,
  skillSlots,
  talentPoints,
  totalAttributePoints,
  type Character,
  type Condition,
} from "@/lib/solando/character";

/** Ficha vazia (sem raça nem classe) com os atributos informados. */
function sheet(
  attributes: Partial<Character["attributes"]> = {},
  extra: Partial<Character> = {},
): Character {
  const base = newCharacter();
  return newCharacter({
    attributes: { ...base.attributes, ...attributes },
    ...extra,
  });
}

describe("status derivados", () => {
  it("Vida = Constituição × 10 e Sanidade = Aspecto × 10", () => {
    const s = derivedStats(sheet({ constituicao: 30, aspecto: 20 }));
    expect(s.vida).toBe(300);
    expect(s.sanidade).toBe(200);
  });

  it("Entropia usa o maior entre Aspecto/Constituição (×5) + o maior entre Poder/Força (×2)", () => {
    const s = derivedStats(
      sheet({ constituicao: 30, aspecto: 20, poder: 10, forca: 15 }),
    );
    expect(s.entropia).toBe(30 * 5 + 15 * 2);
    expect(s.entropiaFormula).toBe("Constituição×5 + Força×2");
  });

  it("o multiplicador de dano sobe 0,1 por nível e para em 3,0", () => {
    expect(derivedStats(sheet({}, { level: 0 })).danoMultiplicador).toBe(1);
    expect(derivedStats(sheet({}, { level: 5 })).danoMultiplicador).toBe(1.5);
    expect(derivedStats(sheet({}, { level: 50 })).danoMultiplicador).toBe(3);
  });

  it("XP para o próximo nível = (nível + 1) × 10", () => {
    expect(derivedStats(sheet({}, { level: 4 })).xpParaProximoNivel).toBe(50);
  });
});

describe("pontos disponíveis", () => {
  it("20 pontos de atributo no nível 0 e +4 por nível", () => {
    expect(totalAttributePoints(sheet({}, { level: 0 }))).toBe(20);
    expect(totalAttributePoints(sheet({}, { level: 3 }))).toBe(32);
  });

  it("os pontos restantes descontam o que já foi gasto", () => {
    const c = sheet({ forca: 5, mente: 5, destreza: 5 });
    expect(remainingAttributePoints(c)).toBe(20 - 15);
  });

  it("a Sorte rolada no d20 não consome pontos", () => {
    const c = sheet({ sorte: 12 }, { luckRoll: 12 });
    expect(remainingAttributePoints(c)).toBe(20);
  });

  it("skills: 1 base + 1 a cada 10 em Mente e em Destreza + 1 por nível", () => {
    expect(skillSlots(sheet({ mente: 20, destreza: 10 }, { level: 2 }))).toBe(
      1 + 2 + 1 + 2,
    );
  });

  it("talentos crescem 1 por nível", () => {
    const n0 = talentPoints(sheet({}, { level: 0 }));
    expect(talentPoints(sheet({}, { level: 3 }))).toBe(n0 + 3);
  });
});

describe("condições e Entropia-KI", () => {
  const cond = (points: number): Condition => ({ points }) as Condition;

  it("os pontos de condição têm teto de 5", () => {
    expect(conditionPoints(sheet({}, { conditions: [cond(2), cond(2)] }))).toBe(4);
    expect(conditionPoints(sheet({}, { conditions: [cond(4), cond(4)] }))).toBe(5);
  });

  it("cada ponto de condição gera 2 de Entropia-KI", () => {
    expect(conditionKi(sheet({}, { conditions: [cond(3)] }))).toBe(6);
    expect(conditionKi(sheet({}, { conditions: [cond(9)] }))).toBe(10);
  });
});

describe("normalizeCharacter", () => {
  it("completa os campos que faltam em fichas antigas", () => {
    const c = normalizeCharacter({ name: "Velho" });
    expect(c.name).toBe("Velho");
    expect(c.skills).toEqual([]);
    expect(c.attributes.forca).toBe(0);
  });

  it("aceita null e undefined sem quebrar", () => {
    expect(normalizeCharacter(null).name).toBe("");
    expect(normalizeCharacter(undefined).level).toBe(0);
  });
});
