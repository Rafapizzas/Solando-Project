import { describe, expect, it } from "vitest";
import {
  AREA_OPTIONS,
  BASE_ACTION_COST,
  SKILL_EFFECTS,
  buildSkill,
  costPlanSummary,
  defaultCostPlan,
  evaluateCostPlan,
  type SkillEffectKind,
} from "@/lib/solando/skillBuilder";

const cost = (kind: SkillEffectKind, magnitude: number) =>
  SKILL_EFFECTS.find((e) => e.kind === kind)!.cost(magnitude);

describe("custo por efeito (Grimório Entrópico)", () => {
  it("dano e cura em aliado: 1 de Status para 2, sempre arredondando para cima", () => {
    expect(cost("dano", 10)).toBe(5);
    expect(cost("dano", 11)).toBe(6);
    expect(cost("cura_aliado", 7)).toBe(4);
  });

  it("cura própria, buff, debuff e competência custam 1 para 1", () => {
    for (const kind of ["cura_proprio", "buff_atributo", "debuff_atributo", "competencia"] as const) {
      expect(cost(kind, 6)).toBe(6);
    }
  });

  it("crítico tem limite de 100%", () => {
    expect(cost("critico", 40)).toBe(40);
    expect(cost("critico", 250)).toBe(100);
  });

  it("penetração: 25/50/75/100% custam 5/10/15/20", () => {
    expect([25, 50, 75, 100].map((p) => cost("penetracao", p))).toEqual([5, 10, 15, 20]);
    expect(cost("penetracao", 300)).toBe(20);
    expect(cost("penetracao", -10)).toBe(0);
  });

  it("stun custa 10 por turno", () => {
    expect(cost("stun", 2)).toBe(20);
  });
});

describe("buildSkill", () => {
  const damage = (magnitude: number) => ({ id: "e1", kind: "dano" as const, magnitude });

  it("soma efeitos e o adicional de área", () => {
    const r = buildSkill({ effects: [damage(20)], area: "media", passive: false, ups: 0 });
    const areaAdd = AREA_OPTIONS.find((a) => a.key === "media")!.add;
    expect(r.totalCost).toBe(10 + areaAdd);
    expect(r.areaAdd).toBe(areaAdd);
    expect(r.breakdown).toHaveLength(1);
  });

  it("nunca custa menos que a ação base (4) quando não é passiva", () => {
    const r = buildSkill({ effects: [damage(2)], area: "unico", passive: false, ups: 0 });
    expect(r.totalCost).toBe(BASE_ACTION_COST);
  });

  it("passiva custa 0 e avisa a Regra 21", () => {
    const r = buildSkill({ effects: [damage(40)], area: "longa", passive: true, ups: 0 });
    expect(r.totalCost).toBe(0);
    expect(r.warnings.join(" ")).toContain("Regra 21");
  });

  it("cada up soma +2 de efeito sem mudar o custo (Regra 19)", () => {
    const base = buildSkill({ effects: [damage(20)], area: "unico", passive: false, ups: 0 });
    const upped = buildSkill({ effects: [damage(20)], area: "unico", passive: false, ups: 3 });
    expect(upped.bonusFromUps).toBe(6);
    expect(upped.totalCost).toBe(base.totalCost);
  });

  it("avisa quando há mais de 6 debuffs (Regra 15) ou 3+ efeitos", () => {
    const debuffs = Array.from({ length: 7 }, (_, i) => ({
      id: `d${i}`,
      kind: "debuff_atributo" as const,
      magnitude: 1,
    }));
    const r = buildSkill({ effects: debuffs, area: "unico", passive: false, ups: 0 });
    const text = r.warnings.join(" ");
    expect(text).toContain("Regra 15");
    expect(text).toContain("vários efeitos");
  });
});

describe("plano de pagamento misto", () => {
  it("o padrão paga tudo com Entropia", () => {
    expect(defaultCostPlan(12)).toEqual({ entropy: 12, life: 0, sanity: 0, debuffs: [] });
    expect(defaultCostPlan(-3).entropy).toBe(0);
  });

  it("plano que cobre exatamente o custo não gera avisos", () => {
    const r = evaluateCostPlan(10, { entropy: 6, life: 0, sanity: 4, debuffs: [] });
    expect(r.remaining).toBe(0);
    expect(r.warnings).toEqual([]);
  });

  it("alerta o que falta e o que sobra, sem travar", () => {
    const falta = evaluateCostPlan(10, { entropy: 4, life: 0, sanity: 0, debuffs: [] });
    expect(falta.remaining).toBe(6);
    expect(falta.warnings[0]).toContain("Faltam 6");

    const sobra = evaluateCostPlan(10, { entropy: 14, life: 0, sanity: 0, debuffs: [] });
    expect(sobra.remaining).toBe(-4);
    expect(sobra.warnings[0]).toContain("a mais");
  });

  it("debuffs auto-impostos abatem o custo 1 para 1, e pagar com Vida é sinalizado", () => {
    const r = evaluateCostPlan(10, {
      entropy: 0,
      life: 2,
      sanity: 0,
      debuffs: [{ id: "d", label: "-5 em Pontaria", amount: 8 }],
    });
    expect(r.discount).toBe(8);
    expect(r.covered).toBe(10);
    const text = r.warnings.join(" ");
    expect(text).toContain("Vida");
    expect(text).toContain("debuffs");
  });

  it("resume o plano em texto", () => {
    const summary = costPlanSummary({
      entropy: 5,
      life: 2,
      sanity: 0,
      debuffs: [{ id: "d", label: "-5 em Pontaria", amount: 5 }],
    });
    expect(summary).toBe("5 Entropia + 2 Vida + -5 em Pontaria");
  });
});
