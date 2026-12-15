import { analisar, brl, dataBR, type AgendaEntrada, type ObrigacaoAnalisada } from "./impostos.ts";

// Dados 100% fictícios e fixos (offline, determinísticos). Os nomes são
// genéricos de propósito: prazos e valores reais quem informa é o usuário,
// conferidos com o contador — a demo não afirma nenhum prazo legal.
export function agendaDemo(): AgendaEntrada {
  return {
    contribuinte: "Contribuinte de exemplo (fictício)",
    referencia: "2026-12-15",
    janelaDias: 30,
    obrigacoes: [
      { nome: "Obrigação A — guia mensal (fictícia)", categoria: "Federal", vencimento: "2026-12-10", valorPrevisto: 1200, pagoEm: "2026-12-09", valorPago: 1200 },
      { nome: "Obrigação B — guia estadual (fictícia)", categoria: "Estadual", vencimento: "2026-12-12", valorPrevisto: 450 },
      { nome: "Obrigação C — taxa municipal (fictícia)", categoria: "Municipal", vencimento: "2026-12-15", valorPrevisto: 300 },
      { nome: "Obrigação D — guia mensal (fictícia)", categoria: "Federal", vencimento: "2026-12-20", valorPrevisto: 2500 },
      { nome: "Obrigação E — declaração (fictícia)", categoria: "Declaração", vencimento: "2027-01-15", valorPrevisto: 800 },
      { nome: "Obrigação F — taxa municipal (fictícia)", categoria: "Municipal", vencimento: "2026-11-20", valorPrevisto: 600, pagoEm: "2026-11-25", valorPago: 630 },
    ],
  };
}

const CARIMBO: Record<ObrigacaoAnalisada["status"], string> = {
  paga: "PAGA",
  atrasada: "ATRASADA",
  "vence-hoje": "VENCE HOJE",
  proxima: "PRÓXIMA",
  futura: "FUTURA",
};

export function linhaObrigacao(o: ObrigacaoAnalisada): string {
  const valor = o.valorPrevisto === null ? "previsto não informado" : `previsto ${brl(o.valorPrevisto)}`;
  let detalhe = "";
  if (o.status === "paga") {
    detalhe = ` · paga em ${dataBR(o.pagoEm!)}${o.valorPago === null ? "" : ` (${brl(o.valorPago)})`}` +
      (o.diasAtrasoPagamento > 0 ? ` · ${o.diasAtrasoPagamento} dia(s) após o vencimento informado` : "");
  } else if (o.status === "atrasada") detalhe = ` · ${o.diasAtraso} dia(s) de atraso na referência`;
  else if (o.status === "vence-hoje") detalhe = " · vence na data de referência";
  else detalhe = ` · em ${o.diasParaVencer} dia(s)`;
  return `  [${CARIMBO[o.status].padEnd(10)}] ${dataBR(o.vencimento)} · ${o.nome} [${o.categoria}] · ${valor}${detalhe}`;
}

export function rodarDemo(): string {
  const r = analisar(agendaDemo());
  const linhas: string[] = [
    "ARA 570 — Impostos & Tributos (demo local, dados fictícios)",
    `${r.contribuinte} · referência ${dataBR(r.referencia)} · janela de proximidade ${r.janelaDias} dias`,
    "Calendário de vencimentos informados pelo usuário:",
    ...r.obrigacoes.map(linhaObrigacao),
    `Alertas: ${r.contagens.atrasada} atrasada(s) · ${r.contagens["vence-hoje"]} vence(m) hoje · ${r.contagens.proxima} próxima(s) · ${r.contagens.paga} paga(s) · ${r.contagens.futura} futura(s)`,
    `Totais dos valores informados: previsto ${brl(r.totalPrevisto)} · pago registrado ${brl(r.totalPago)} · aberto previsto ${brl(r.totalAbertoPrevisto)}`,
    `Diferença aritmética previsto − pago (só pagas com os dois valores): ${brl(r.diferencaPrevistoMenosPago)} — não é economia tributária.`,
    "Por categoria:",
    ...r.porCategoria.map((g) => `  ${g.chave.padEnd(12)} ${g.quantidade} obrigação(ões) · previsto ${brl(g.totalPrevisto)} · pago ${brl(g.totalPago)} · aberto ${brl(g.totalAbertoPrevisto)}`),
    "Por período (mês do vencimento informado):",
    ...r.porPeriodo.map((g) => `  ${g.chave.padEnd(12)} ${g.quantidade} obrigação(ões) · previsto ${brl(g.totalPrevisto)} · pago ${brl(g.totalPago)} · aberto ${brl(g.totalAbertoPrevisto)}`),
    r.ressalva,
  ];
  return linhas.join("\n") + "\n";
}
