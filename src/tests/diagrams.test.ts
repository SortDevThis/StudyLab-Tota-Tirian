import { describe, expect, it } from "vitest";
import { diagrams } from "../data/diagrams";

describe("Schemele și notațiile originale", () => {
  it("are pagini sursă, explicații și trasee principale valide în toate schemele", () => {
    for (const scheme of Object.values(diagrams)) {
      expect(scheme.source).toMatch(/S\d{2}/);
      expect(scheme.evidence.length).toBeGreaterThan(35);
      expect(scheme.blocks[scheme.target]).toBeDefined();
      for (const wire of scheme.signals) {
        expect(scheme.blocks[wire.from]).toBeDefined();
        expect(scheme.blocks[wire.to]).toBeDefined();
      }
      for (const [index, to] of scheme.order.slice(1).entries()) {
        expect(scheme.signals.some(wire => wire.from === scheme.order[index] && wire.to === to)).toBe(true);
      }
    }
  });

  it("distinge N în schema SAR de injecția Z înainte de proces în GUNT", () => {
    const sar = diagrams.sar;
    expect(sar.blocks.map(block => block.notation)).toEqual(["w", "EC", "RG", "E", "P", "Σ", "M", "y", "z", "N"]);
    expect(sar.signals).toEqual(expect.arrayContaining([
      expect.objectContaining({from: 8, to: 9}),
      expect.objectContaining({from: 9, to: 5, label: "y_z"}),
      expect.objectContaining({from: 4, to: 5, label: "yₘ"}),
    ]));
    const gunt = diagrams.gunt;
    expect(gunt.blocks[6].notation).toBe("Z");
    expect(gunt.signals).toEqual(expect.arrayContaining([
      expect.objectContaining({from: 2, to: 3, label: "Y"}),
      expect.objectContaining({from: 6, to: 3}),
      expect.objectContaining({from: 3, to: 4}),
    ]));
  });

  it("păstrează traseele distincte Y și Z pentru debit și măsurarea pentru temperatură", () => {
    const {rt020, rt040, rt060} = diagrams;
    expect(rt020.blocks[rt020.signals.find(wire => wire.label === "Y")!.to].notation).toBe("8");
    expect(rt020.blocks[rt020.signals.find(wire => wire.label === "Z")!.to].notation).toBe("M · 2");
    expect(rt040.signals.some(wire => wire.label === "X1 / X2 / X3")).toBe(true);
    expect(rt060.signals.some(wire => wire.label === "Z")).toBe(false);
  });

  it("păstrează semnul ponderilor și separă figura fuzzy generică de RN–SDF", () => {
    expect(diagrams.digital.blocks.map(block => block.notation)).toEqual(expect.arrayContaining(["C₁", "−C₂", "C₃", "K_R", "Δuₙ"]));
    expect(diagrams.fuzzy.blocks[0].notation).toBe("w, y");
    expect(diagrams.fuzzy.blocks.at(-1)?.notation).toBe("u*");
    expect(diagrams.rnsdf.glossary).toContainEqual(["T", "temperatura din distribuitor"]);
  });
});
