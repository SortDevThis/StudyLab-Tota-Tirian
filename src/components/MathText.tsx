import { Fragment } from "react";
import katex from "katex";

export function MathExpression({ latex, display = false }: { latex: string; display?: boolean }) {
  const markup = katex.renderToString(latex, {
    displayMode: display,
    output: "mathml",
    strict: "ignore",
    throwOnError: false,
    trust: false,
  });
  return <span className={display ? "math-display" : "math-inline"} dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function MathText({ text }: { text: string }) {
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/);
  return <>{tokens.map((token, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{token}</Fragment>;
    const display = token.startsWith("$$");
    const border = display ? 2 : 1;
    return <MathExpression key={index} latex={token.slice(border, -border)} display={display} />;
  })}</>;
}
