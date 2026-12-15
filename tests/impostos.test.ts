import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, brl, dataBR, RESSALVA } from "../src/impostos.ts";
import { agendaDemo } from "../src/demo.ts";

test("demo: status relativos à referência fixa", () => {
  const r = analisar(agendaDemo());
  assert.deepEqual(r.contagens, { paga: 2, atrasada: 1, "vence-hoje": 1, proxima: 1, futura: 1 });
  assert.equal(r.alertas.atrasadas[0].diasAtraso, 3);
  assert.equal(r.alertas.proximas[0].diasParaVencer, 5);
  assert.equal(r.alertas.vencemHoje[0].vencimento, "2026-12-15");
});

test("demo: totais dos valores informados", () => {
  const r = analisar(agendaDemo());
  assert.equal(r.totalPrevisto, 5850);
  assert.equal(r.totalPago, 1830);
  assert.equal(r.totalAbertoPrevisto, 4050);
  assert.equal(r.diferencaPrevistoMenosPago, -30);
});

test("demo: totais por categoria e por período, ordenados", () => {
  const r = analisar(agendaDemo());
  assert.deepEqual(r.porCategoria.map((g) => g.chave), ["Declaração", "Estadual", "Federal", "Municipal"]);
  const federal = r.porCategoria.find((g) => g.chave === "Federal")!;
  assert.equal(federal.totalPrevisto, 3700);
  assert.equal(federal.totalPago, 1200);
  assert.equal(federal.totalAbertoPrevisto, 2500);
  assert.deepEqual(r.porPeriodo.map((g) => g.chave), ["2026-11", "2026-12", "2027-01"]);
  assert.equal(r.porPeriodo[1].atrasadas, 1);
});

test("paga depois do vencimento registra atraso do pagamento", () => {
  const r = analisar(agendaDemo());
  const f = r.obrigacoes.find((o) => o.nome.startsWith("Obrigação F"))!;
  assert.equal(f.status, "paga");
  assert.equal(f.diasAtrasoPagamento, 5);
  const a = r.obrigacoes.find((o) => o.nome.startsWith("Obrigação A"))!;
  assert.equal(a.diasAtrasoPagamento, 0);
});

test("janela de proximidade é configurável e tem fronteira inclusiva", () => {
  const base = { referencia: "2026-12-15", obrigacoes: [{ nome: "X", categoria: "Federal", vencimento: "2026-12-22", valorPrevisto: 10 }] };
  assert.equal(analisar({ ...base, janelaDias: 7 }).obrigacoes[0].status, "proxima");
  assert.equal(analisar({ ...base, janelaDias: 6 }).obrigacoes[0].status, "futura");
  assert.equal(analisar(base).janelaDias, 30);
});

test("valores não informados não entram nos totais", () => {
  const r = analisar({ referencia: "2026-12-15", obrigacoes: [
    { nome: "Sem valor", categoria: "Municipal", vencimento: "2026-12-16" },
    { nome: "Paga sem valor", categoria: "Municipal", vencimento: "2026-12-01", pagoEm: "2026-12-01" },
  ]});
  assert.equal(r.totalPrevisto, 0);
  assert.equal(r.totalPago, 0);
  assert.equal(r.obrigacoes[0].status, "paga");
});

test("validações rejeitam entradas ruins", () => {
  const ok = { referencia: "2026-12-15", obrigacoes: [] };
  assert.throws(() => analisar({ ...ok, referencia: "15/12/2026" }), /referencia/);
  assert.throws(() => analisar({ ...ok, referencia: "2026-02-30" }), /calendário/);
  assert.throws(() => analisar({ ...ok, janelaDias: -1 }), /janelaDias/);
  assert.throws(() => analisar({ referencia: "2026-12-15", obrigacoes: [{ nome: "", categoria: "F", vencimento: "2026-12-20" }] }), /nome/);
  assert.throws(() => analisar({ referencia: "2026-12-15", obrigacoes: [{ nome: "X", categoria: "F", vencimento: "2026-12-20", valorPrevisto: -5 }] }), /valorPrevisto/);
  assert.throws(() => analisar({ referencia: "2026-12-15", obrigacoes: [{ nome: "X", categoria: "F", vencimento: "2026-12-20", valorPago: 10 }] }), /pagoEm/);
});

test("ordenação por vencimento e ressalva forte presente", () => {
  const r = analisar(agendaDemo());
  assert.deepEqual(r.obrigacoes.map((o) => o.vencimento),
    ["2026-11-20", "2026-12-10", "2026-12-12", "2026-12-15", "2026-12-20", "2027-01-15"]);
  assert.equal(r.ressalva, RESSALVA);
  assert.match(RESSALVA, /NÃO substitui um contador/);
  assert.match(RESSALVA, /NÃO calcula imposto devido/);
  assert.match(RESSALVA, /NÃO interpreta legislação/);
});

test("formatação pt-BR", () => {
  assert.equal(brl(1234567.8), "R$ 1.234.567,80");
  assert.equal(brl(-30), "-R$ 30,00");
  assert.equal(dataBR("2026-12-15"), "15/12/2026");
});
