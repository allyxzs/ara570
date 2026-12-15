// ARA 570 — Impostos & Tributos.
// Núcleo local e honesto: organiza obrigações, prazos e valores QUE O
// USUÁRIO INFORMOU. Não calcula imposto devido, não interpreta legislação,
// não sugere enquadramento nem economia tributária. Isso é trabalho de
// contador / profissional habilitado.

export const RESSALVA =
  "RESSALVA: este agente apenas organiza obrigações, prazos e valores informados por você. " +
  "Ele NÃO substitui um contador, NÃO calcula imposto devido, NÃO interpreta legislação " +
  "e NÃO recomenda enquadramento ou economia tributária. Confirme prazos e valores com um profissional habilitado.";

export type Status = "paga" | "atrasada" | "vence-hoje" | "proxima" | "futura";

export interface ObrigacaoEntrada {
  nome: string;
  categoria: string;
  /** Vencimento informado pelo usuário, "AAAA-MM-DD". */
  vencimento: string;
  /** Valor previsto informado pelo usuário (não calculado aqui). */
  valorPrevisto?: number | null;
  /** Data em que o usuário registrou o pagamento, "AAAA-MM-DD". */
  pagoEm?: string | null;
  /** Valor efetivamente pago, registrado pelo usuário. */
  valorPago?: number | null;
  observacao?: string;
}

export interface AgendaEntrada {
  contribuinte?: string;
  /** Data de referência para os alertas, "AAAA-MM-DD". */
  referencia: string;
  /** Janela (dias) para considerar uma obrigação "próxima". Padrão 30. */
  janelaDias?: number;
  obrigacoes: ObrigacaoEntrada[];
}

export interface ObrigacaoAnalisada {
  nome: string;
  categoria: string;
  vencimento: string;
  periodo: string; // AAAA-MM do vencimento
  valorPrevisto: number | null;
  pagoEm: string | null;
  valorPago: number | null;
  status: Status;
  /** Dias até o vencimento a partir da referência (negativo = já passou). */
  diasParaVencer: number;
  /** Só para atrasadas: dias de atraso na referência. */
  diasAtraso: number;
  /** Só para pagas depois do vencimento informado. */
  diasAtrasoPagamento: number;
  observacao: string;
}

export interface TotaisGrupo {
  chave: string;
  quantidade: number;
  pagas: number;
  abertas: number;
  atrasadas: number;
  totalPrevisto: number;
  totalPago: number;
  totalAbertoPrevisto: number;
}

export interface Resumo {
  contribuinte: string;
  referencia: string;
  janelaDias: number;
  obrigacoes: ObrigacaoAnalisada[];
  alertas: {
    atrasadas: ObrigacaoAnalisada[];
    vencemHoje: ObrigacaoAnalisada[];
    proximas: ObrigacaoAnalisada[];
  };
  contagens: Record<Status, number>;
  totalPrevisto: number;
  totalPago: number;
  totalAbertoPrevisto: number;
  /** Aritmética simples (previsto − pago) só nas pagas com os dois valores
   *  informados. Não é "economia tributária" nem juízo sobre o valor certo. */
  diferencaPrevistoMenosPago: number;
  porCategoria: TotaisGrupo[];
  porPeriodo: TotaisGrupo[];
  ressalva: string;
}

const DIA_MS = 86_400_000;

export function parseData(valor: unknown, campo: string): number {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw new Error(`${campo} precisa ser data "AAAA-MM-DD" (recebido: ${JSON.stringify(valor)})`);
  }
  const [a, m, d] = valor.split("-").map(Number);
  const ms = Date.UTC(a, m - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new Error(`${campo} não é uma data de calendário válida: ${valor}`);
  }
  return ms;
}

function diasEntre(deMs: number, ateMs: number): number {
  return Math.round((ateMs - deMs) / DIA_MS);
}

function valorValido(v: unknown, campo: string): number | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) {
    throw new Error(`${campo} precisa ser número >= 0 ou null (recebido: ${JSON.stringify(v)})`);
  }
  return Math.round(v * 100) / 100;
}

function textoObrigatorio(v: unknown, campo: string): string {
  if (typeof v !== "string" || v.trim() === "") throw new Error(`${campo} precisa ser texto não vazio`);
  return v.trim();
}

function arredondar(n: number): number {
  return Math.round(n * 100) / 100;
}

function agrupar(itens: ObrigacaoAnalisada[], chave: (o: ObrigacaoAnalisada) => string): TotaisGrupo[] {
  const mapa = new Map<string, TotaisGrupo>();
  for (const o of itens) {
    const k = chave(o);
    let g = mapa.get(k);
    if (!g) {
      g = { chave: k, quantidade: 0, pagas: 0, abertas: 0, atrasadas: 0, totalPrevisto: 0, totalPago: 0, totalAbertoPrevisto: 0 };
      mapa.set(k, g);
    }
    g.quantidade++;
    if (o.status === "paga") g.pagas++; else g.abertas++;
    if (o.status === "atrasada") g.atrasadas++;
    if (o.valorPrevisto !== null) {
      g.totalPrevisto += o.valorPrevisto;
      if (o.status !== "paga") g.totalAbertoPrevisto += o.valorPrevisto;
    }
    if (o.valorPago !== null) g.totalPago += o.valorPago;
  }
  const grupos = [...mapa.values()].sort((a, b) => a.chave.localeCompare(b.chave, "pt-BR"));
  for (const g of grupos) {
    g.totalPrevisto = arredondar(g.totalPrevisto);
    g.totalPago = arredondar(g.totalPago);
    g.totalAbertoPrevisto = arredondar(g.totalAbertoPrevisto);
  }
  return grupos;
}

export function analisar(agenda: AgendaEntrada): Resumo {
  if (!agenda || typeof agenda !== "object") throw new Error("agenda precisa ser um objeto JSON");
  const referenciaMs = parseData(agenda.referencia, "referencia");
  const janelaDias = agenda.janelaDias ?? 30;
  if (!Number.isInteger(janelaDias) || janelaDias < 0 || janelaDias > 366) {
    throw new Error(`janelaDias precisa ser inteiro entre 0 e 366 (recebido: ${agenda.janelaDias})`);
  }
  if (!Array.isArray(agenda.obrigacoes)) throw new Error("obrigacoes precisa ser uma lista");

  const obrigacoes: ObrigacaoAnalisada[] = agenda.obrigacoes.map((o, i) => {
    if (!o || typeof o !== "object") throw new Error(`obrigacoes[${i}] precisa ser um objeto`);
    const nome = textoObrigatorio(o.nome, `obrigacoes[${i}].nome`);
    const categoria = textoObrigatorio(o.categoria, `obrigacoes[${i}].categoria`);
    const vencMs = parseData(o.vencimento, `obrigacoes[${i}].vencimento`);
    const valorPrevisto = valorValido(o.valorPrevisto, `obrigacoes[${i}].valorPrevisto`);
    const valorPago = valorValido(o.valorPago, `obrigacoes[${i}].valorPago`);
    const pagoEm = o.pagoEm ?? null;
    const pagoMs = pagoEm === null ? null : parseData(pagoEm, `obrigacoes[${i}].pagoEm`);
    if (valorPago !== null && pagoMs === null) {
      throw new Error(`obrigacoes[${i}]: valorPago informado sem pagoEm — registre a data do pagamento`);
    }
    const diasParaVencer = diasEntre(referenciaMs, vencMs);
    let status: Status;
    if (pagoMs !== null) status = "paga";
    else if (diasParaVencer < 0) status = "atrasada";
    else if (diasParaVencer === 0) status = "vence-hoje";
    else if (diasParaVencer <= janelaDias) status = "proxima";
    else status = "futura";
    return {
      nome,
      categoria,
      vencimento: o.vencimento,
      periodo: o.vencimento.slice(0, 7),
      valorPrevisto,
      pagoEm,
      valorPago,
      status,
      diasParaVencer,
      diasAtraso: status === "atrasada" ? -diasParaVencer : 0,
      diasAtrasoPagamento: pagoMs !== null ? Math.max(0, diasEntre(vencMs, pagoMs)) : 0,
      observacao: typeof o.observacao === "string" ? o.observacao : "",
    };
  });

  obrigacoes.sort((a, b) => a.vencimento.localeCompare(b.vencimento) || a.nome.localeCompare(b.nome, "pt-BR"));

  const contagens: Record<Status, number> = { paga: 0, atrasada: 0, "vence-hoje": 0, proxima: 0, futura: 0 };
  let totalPrevisto = 0, totalPago = 0, totalAbertoPrevisto = 0, diferenca = 0;
  for (const o of obrigacoes) {
    contagens[o.status]++;
    if (o.valorPrevisto !== null) {
      totalPrevisto += o.valorPrevisto;
      if (o.status !== "paga") totalAbertoPrevisto += o.valorPrevisto;
    }
    if (o.valorPago !== null) totalPago += o.valorPago;
    if (o.status === "paga" && o.valorPrevisto !== null && o.valorPago !== null) {
      diferenca += o.valorPrevisto - o.valorPago;
    }
  }

  return {
    contribuinte: typeof agenda.contribuinte === "string" && agenda.contribuinte.trim() ? agenda.contribuinte.trim() : "Contribuinte (não informado)",
    referencia: agenda.referencia,
    janelaDias,
    obrigacoes,
    alertas: {
      atrasadas: obrigacoes.filter((o) => o.status === "atrasada"),
      vencemHoje: obrigacoes.filter((o) => o.status === "vence-hoje"),
      proximas: obrigacoes.filter((o) => o.status === "proxima"),
    },
    contagens,
    totalPrevisto: arredondar(totalPrevisto),
    totalPago: arredondar(totalPago),
    totalAbertoPrevisto: arredondar(totalAbertoPrevisto),
    diferencaPrevistoMenosPago: arredondar(diferenca),
    porCategoria: agrupar(obrigacoes, (o) => o.categoria),
    porPeriodo: agrupar(obrigacoes, (o) => o.periodo),
    ressalva: RESSALVA,
  };
}

export function brl(v: number): string {
  const sinal = v < 0 ? "-" : "";
  const [inteiro, centavos] = Math.abs(v).toFixed(2).split(".");
  const agrupado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sinal}R$ ${agrupado},${centavos}`;
}

export function dataBR(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
