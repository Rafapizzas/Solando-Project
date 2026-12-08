import { describe, expect, it } from "vitest";
import {
  ARCHETYPES,
  analyzeCharacter,
  suggestDistribution,
  type Archetype,
} from "@/lib/solando/balance";
import {
  newCharacter,
  spentAttributePoints,
  totalAttributePoints,
  type Character,
} from "@/lib/solando/character";
import { ATTRIBUTES } from "@/lib/solando/rules";

function sheet(extra: Partial<Character> = {}, attrs: Partial<Character["attributes"]> = {}): Character {
  const base = newCharacter();
  return newCharacter({ name: "Teste", ...extra, attributes: { ...base.attributes, ...attrs } });
}

const titles = (c: Character, level?: string) =>
  analyzeCharacter(c)
    .insights.filter((i) => !level || i.level === level)
    .map((i) => i.title);

describe("suggestDistribution", () => {
  it.each(ARCHETYPES.map((a) => a.key))("distribui exatamente o total de pontos (%s)", (key: Archetype) => {
    for (const total of [0, 1, 17, 50, 100]) {
      const dist = suggestDistribution(key, total);
      const sum = Object.values(dist).reduce((s, v) => s + v, 0);
      expect(sum).toBe(total);
      expect(Object.values(dist).every((v) => v >= 0)).toBe(true);
    }
  });

  it("respeita o perfil do arquétipo", () => {
    const tank = suggestDistribution("tanque", 60);
    expect(tank.constituicao).toBeGreaterThan(tank.forca);
    const mage = suggestDistribution("mago", 60);
    expect(mage.poder).toBeGreaterThan(mage.constituicao);
    const brute = suggestDistribution("bruto", 60);
    expect(brute.forca).toBeGreaterThan(brute.constituicao);
  });

  it("todo arquétipo só usa atributos conhecidos", () => {
    const keys = ATTRIBUTES.map((a) => a.key).sort();
    expect(Object.keys(suggestDistribution("equilibrado", 10)).sort()).toEqual(keys);
  });
});

describe("analyzeCharacter — erros bloqueantes", () => {
  it("ficha sem nome é inválida", () => {
    const report = analyzeCharacter(sheet({ name: "  " }));
    expect(report.valid).toBe(false);
    expect(titles(sheet({ name: "" }), "erro")).toContain("Sem nome");
  });

  it("gastar mais pontos que o disponível é erro", () => {
    const c = sheet({}, { forca: 500 });
    expect(spentAttributePoints(c)).toBeGreaterThan(totalAttributePoints(c));
    expect(titles(c, "erro")).toContain("Pontos de atributo excedidos");
  });

  it("skills além do limite e talentos além do orçamento são erros", () => {
    const c = sheet({
      skills: [1, 2, 3].map((n) => ({ id: `s${n}`, name: `Skill ${n}`, cost: 1, description: "" })) as Character["skills"],
      talents: [{ id: "t", name: "Caro", cost: 999, description: "" }],
    });
    const errors = titles(c, "erro");
    expect(errors).toContain("Skills além do limite");
    expect(errors).toContain("Talentos além do orçamento");
  });

  it("condições acima do teto de 5 pontos são erro", () => {
    const c = sheet({
      conditions: [{ id: "c", name: "Teste", points: 9, description: "" }] as unknown as Character["conditions"],
    });
    expect(titles(c, "erro")).toContain("Condições além do teto");
  });
});

describe("analyzeCharacter — alertas e pontuação", () => {
  it("avisa de pontos sobrando, Vida zerada e Sanidade zerada", () => {
    const alerts = titles(sheet(), "alerta");
    expect(alerts).toContain("Pontos de atributo sobrando");
    expect(alerts).toContain("Vida zerada");
    expect(alerts).toContain("Sanidade zerada");
  });

  it("cada erro tira 25 pontos e cada alerta 12; o mínimo é 0", () => {
    const report = analyzeCharacter(sheet({ name: "" }));
    const erros = report.insights.filter((i) => i.level === "erro").length;
    const alertas = report.insights.filter((i) => i.level === "alerta").length;
    expect(report.score).toBe(Math.max(0, 100 - erros * 25 - alertas * 12));
  });

  it("ficha válida e totalmente distribuída chega a 100 e é elogiada", () => {
    const base = sheet();
    const dist = suggestDistribution("equilibrado", totalAttributePoints(base));
    const report = analyzeCharacter(sheet({}, dist));
    expect(report.valid).toBe(true);
    expect(report.score).toBe(100);
    expect(report.insights.some((i) => i.level === "ok")).toBe(true);
  });

  it("dicas não reduzem a pontuação", () => {
    const base = sheet();
    const total = totalAttributePoints(base);
    // Tudo em Constituição: ficha "muito especializada" (dica), mas válida.
    const report = analyzeCharacter(sheet({}, { constituicao: total }));
    expect(report.insights.some((i) => i.level === "dica")).toBe(true);
    expect(report.insights.filter((i) => i.level === "erro")).toHaveLength(0);
    const alertas = report.insights.filter((i) => i.level === "alerta").length;
    expect(report.score).toBe(100 - alertas * 12);
  });
});
