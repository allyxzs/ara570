// ARA 570 — Impostos & Tributos: calendário fiscal local das obrigações
// que o usuário informou. Não substitui contador, não calcula imposto.
import { readFileSync } from "node:fs";
import { analisar, RESSALVA, type AgendaEntrada } from "./impostos.ts";
import { rodarDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 570 — Impostos & Tributos (local e privado)
Uso:
  ara570 demo                        demonstração determinística offline (dados fictícios)
  ara570 analisar arquivo.json       organiza obrigações/prazos/valores informados (exemplo/impostos.json)
  ara570 grafico                     gráfico SVG no stdout
  ara570 serve                       calendário fiscal web em http://127.0.0.1:5700
  ara570 --version | --help
${RESSALVA}
`;

export function executar(args: string[]): void {
  const [comando, ...resto] = args;
  switch (comando) {
    case undefined:
    case "--help":
    case "-h":
    case "help":
      process.stdout.write(USO);
      break;
    case "--version":
    case "version":
      console.log("ara570", VERSAO);
      break;
    case "demo":
      process.stdout.write(rodarDemo());
      break;
    case "grafico":
      process.stdout.write(graficoSVG());
      break;
    case "analisar": {
      if (!resto[0]) throw new Error("uso: ara570 analisar arquivo.json");
      const agenda = JSON.parse(readFileSync(resto[0], "utf-8")) as AgendaEntrada;
      console.log(JSON.stringify(analisar(agenda), null, 2));
      break;
    }
    case "serve":
      servir();
      break;
    default:
      process.stdout.write(USO);
      process.exitCode = 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    executar(process.argv.slice(2));
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
