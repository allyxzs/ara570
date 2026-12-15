import { createServer, type Server } from "node:http";
import { analisar, type AgendaEntrada } from "./impostos.ts";
import { agendaDemo } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA = 5700;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

async function lerCorpo(req: import("node:http").IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 1_000_000) throw new Error("corpo maior que 1 MB");
    partes.push(parte as Buffer);
  }
  return JSON.parse(Buffer.concat(partes).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(PAGINA_HTML);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara570", porta: PORTA });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        const agenda = agendaDemo();
        json(res, 200, { agenda, resumo: analisar(agenda) });
      } else if (req.method === "POST" && url.pathname === "/api/analisar") {
        const agenda = (await lerCorpo(req)) as AgendaEntrada;
        json(res, 200, analisar(agenda));
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : "erro inesperado" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () => {
    console.log(`ARA 570 em http://127.0.0.1:${PORTA} (só localhost; Ctrl+C para parar)`);
    console.log("Ressalva: não substitui contador; não calcula imposto devido.");
  });
}
