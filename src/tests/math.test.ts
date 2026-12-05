import katex from "katex";
import { describe, expect, it } from "vitest";
import { lessons } from "../data";
import { formulas } from "../data/formulas";
import { problems } from "../data/problems";
import { recap } from "../data/review";

const render = (latex: string) => katex.renderToString(latex, { output: "mathml", strict: "ignore" });

describe("Afișarea matematică", () => {
  it("randează fracțiile și indicii în exemplul cu reacție negativă", () => {
    const sar = lessons.find(lesson => lesson.id === "sar")!;
    const math = [...sar.formula.matchAll(/\$\$([\s\S]+?)\$\$/g)].map(match=>match[1]).join("\\quad ");
    expect(render(math)).toContain("<mfrac>");
    expect(render(math)).toContain("<msub>");
  });

  it("parsează toate expresiile marcate din lecții și recapitulare", () => {
    const content = [...lessons.flatMap(lesson =>
      [lesson.theory, lesson.formula, lesson.worked, lesson.exercise, lesson.extra]),
    ...recap.map(item => item.text)];
    for (const text of content) {
      expect((text.match(/\$/g)?.length ?? 0) % 2).toBe(0);
      for (const match of text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) {
        expect(render(match[1] ?? match[2])).toContain("<math");
      }
    }
  });

  it("parsează formulele și substituțiile numerice din calculatoare și probleme", () => {
    for (const formula of formulas) {
      expect(render(formula.expression)).toContain("<math");
      expect(render(formula.calculate(formula.parameters.map(param => param.value)).substitution)).toContain("<math");
      for (const problem of problems.filter(problem => problem.formula === formula.id)) {
        for (const variant of problem.variants) {
          expect(render(formula.calculate([...variant]).substitution)).toContain("<math");
        }
      }
    }
  });
});
