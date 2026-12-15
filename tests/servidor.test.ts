import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { agendaDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health e demo", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara570", porta: 5700 });
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.resumo.totalAbertoPrevisto, 4050);
  assert.equal(demo.agenda.obrigacoes.length, 6);
  assert.match(demo.resumo.ressalva, /NÃO calcula imposto devido/);
});

test("página é o calendário fiscal de parede com carimbos e ressalva", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes("Calendário fiscal de parede"));
  assert.ok(html.includes("carimbo"));
  assert.ok(html.includes("não substitui um contador"));
  assert.ok(html.includes("127.0.0.1:5700"));
});

test("POST /api/analisar e erro de validação", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(agendaDemo()),
  });
  const resumo = await r.json();
  assert.equal(r.status, 200);
  assert.equal(resumo.contagens.atrasada, 1);
  const ruim = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referencia: "ontem", obrigacoes: [] }),
  });
  assert.equal(ruim.status, 400);
  assert.match((await ruim.json()).erro, /referencia/);
});
