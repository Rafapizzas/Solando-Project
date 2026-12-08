import { describe, expect, it } from "vitest";
import { CLASSES, findClass } from "@/lib/solando/classes";
import { classAttributeBonus, newCharacter, totalAttributePoints } from "@/lib/solando/character";

describe("classes", () => {
  it("ids são únicos e todo item tem nome e papel", () => {
    const ids = CLASSES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CLASSES) {
      expect(c.name.trim(), c.id).not.toBe("");
      expect(c.role.trim(), c.id).not.toBe("");
    }
  });

  it("findClass acha por id", () => {
    expect(findClass("berserker")?.name).toBe("Berserker");
    expect(findClass("nao-existe")).toBeUndefined();
  });

  it("o bônus de pontos de atributo da classe entra no total da ficha", () => {
    const sem = newCharacter({ level: 0 });
    const berserker = newCharacter({ level: 0, charClass: "berserker" });
    expect(classAttributeBonus(berserker)).toBe(2);
    expect(totalAttributePoints(berserker)).toBe(totalAttributePoints(sem) + 2);
  });

  it("classe desconhecida não concede bônus", () => {
    expect(classAttributeBonus(newCharacter({ charClass: "inventada" }))).toBe(0);
  });
});
