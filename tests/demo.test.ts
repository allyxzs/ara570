import { test } from "node:test";
import assert from "node:assert/strict";
import { rodarDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo determinística com carimbos e ressalva", () => {
  const a = rodarDemo();
  assert.equal(a, rodarDemo());
  assert.match(a, /\[ATRASADA\s+\] 12\/12\/2026/);
  assert.match(a, /\[VENCE HOJE\] 15\/12\/2026/);
  assert.match(a, /aberto previsto R\$ 4\.050,00/);
  assert.match(a, /NÃO substitui um contador/);
  assert.match(a, /não é economia tributária/);
});

test("grafico determinístico gerado pelo código", () => {
  const svg = graficoSVG();
  assert.equal(svg, graficoSVG());
  assert.match(svg, /^<svg /);
  assert.match(svg, /ARA 570/);
  assert.match(svg, /R\$ 3\.700,00/); // Federal previsto
  assert.match(svg, /Não substitui contador/);
});
