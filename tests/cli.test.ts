import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara570");
const rodar = (...args: string[]) => execFileSync(bin, args, { cwd: raiz, encoding: "utf-8" });

test("CLI --version, --help e demo", () => {
  assert.equal(rodar("--version").trim(), "ara570 1.0.0");
  assert.match(rodar("--help"), /127\.0\.0\.1:5700/);
  assert.match(rodar("--help"), /NÃO substitui um contador/);
  assert.match(rodar("demo"), /ARA 570 — Impostos & Tributos/);
});

test("CLI analisar no exemplo e grafico", () => {
  const resumo = JSON.parse(rodar("analisar", "exemplo/impostos.json"));
  assert.equal(resumo.totalPrevisto, 5850);
  assert.equal(resumo.alertas.atrasadas.length, 1);
  assert.match(rodar("grafico"), /^<svg /);
});
