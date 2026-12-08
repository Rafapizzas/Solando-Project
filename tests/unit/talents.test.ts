import { describe, expect, it } from "vitest";
import {
  BASE_TALENT_POINTS,
  PER_LEVEL_TALENT_POINTS,
  TALENTS,
  TALENT_CATEGORIES,
  findTalent,
} from "@/lib/solando/talents";
import { newCharacter, talentAttrBonus, talentPoints, type Character } from "@/lib/solando/character";

function withTalents(descriptions: string[]): Character {
  return newCharacter({
    talents: descriptions.map((description, i) => ({
      id: `t${i}`,
      name: `Talento ${i}`,
      cost: 1,
      description,
    })),
  });
}

describe("catálogo de talentos", () => {
  it("ids são únicos", () => {
    const ids = TALENTS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("todo talento tem nome, resumo, categoria válida e ao menos um tier", () => {
    const categories = new Set(TALENT_CATEGORIES.map((c) => c.key));
    for (const t of TALENTS) {
      expect(t.name.trim(), t.id).not.toBe("");
      expect(t.summary.trim(), t.id).not.toBe("");
      expect(categories.has(t.category), `${t.id}: categoria ${t.category}`).toBe(true);
      expect(t.tiers.length, t.id).toBeGreaterThan(0);
    }
  });

  it("os tiers têm custo positivo e crescente", () => {
    for (const t of TALENTS) {
      t.tiers.forEach((tier, i) => {
        expect(tier.points, `${t.id} tier ${i}`).toBeGreaterThan(0);
        if (i > 0) expect(tier.points, `${t.id} tier ${i}`).toBeGreaterThanOrEqual(t.tiers[i - 1].points);
      });
    }
  });

  it("findTalent acha por id e devolve undefined para id inexistente", () => {
    expect(findTalent("absorcao-dano")?.name).toBe("Absorção de Dano");
    expect(findTalent("nao-existe")).toBeUndefined();
  });
});

describe("orçamento de talentos", () => {
  it("5 pontos no nível 0 e +1 por nível", () => {
    expect(BASE_TALENT_POINTS).toBe(5);
    expect(PER_LEVEL_TALENT_POINTS).toBe(1);
    expect(talentPoints(newCharacter({ level: 0 }))).toBe(BASE_TALENT_POINTS);
    expect(talentPoints(newCharacter({ level: 4 }))).toBe(BASE_TALENT_POINTS + 4 * PER_LEVEL_TALENT_POINTS);
  });
});

describe("talentAttrBonus", () => {
  it("lê '+N de Atributo'", () => {
    const b = talentAttrBonus(withTalents(["+2 de Aspecto."]));
    expect(b.aspecto).toBe(2);
    expect(b.forca).toBe(0);
  });

  it("barra aplica o bônus a cada atributo listado", () => {
    const b = talentAttrBonus(withTalents(["+4 Força/Destreza/Constituição"]));
    expect([b.forca, b.destreza, b.constituicao]).toEqual([4, 4, 4]);
  });

  it("'ou' aplica o bônus a ambos como referência", () => {
    const b = talentAttrBonus(withTalents(["+4 de Força ou Poder"]));
    expect([b.forca, b.poder]).toEqual([4, 4]);
  });

  it("ignora a cláusula inteira se algum token não for atributo", () => {
    const b = talentAttrBonus(withTalents(["+4 de Força ou Magia"]));
    expect(b.forca).toBe(0);
  });

  it("soma bônus de vários talentos e aceita acentos", () => {
    const b = talentAttrBonus(withTalents(["+3 de Força", "+2 de Força, +1 de Constituição"]));
    expect(b.forca).toBe(5);
    expect(b.constituicao).toBe(1);
  });

  it("ignora efeitos temporários, de dano ou que gastam Entropia", () => {
    const b = talentAttrBonus(
      withTalents([
        "+4 de dano de garras.",
        "+5 de Força por 1 turno.",
        "+3 de Força gastando Entropia.",
        "+10 em testes de Carisma.",
        "Absorve 4 de dano físico.",
      ]),
    );
    expect(Object.values(b).every((v) => v === 0)).toBe(true);
  });

  it("não quebra com descrição vazia ou ficha sem talentos", () => {
    expect(() => talentAttrBonus(withTalents([""]))).not.toThrow();
    expect(() => talentAttrBonus(newCharacter())).not.toThrow();
  });
});
