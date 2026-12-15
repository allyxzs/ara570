import { analisar, brl } from "./impostos.ts";
import { agendaDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Gráfico determinístico gerado pelo próprio código: por categoria, barras
// do total previsto informado vs. total pago registrado (demo fictícia).
export function graficoSVG(): string {
  const r = analisar(agendaDemo());
  const maior = Math.max(1, ...r.porCategoria.map((g) => Math.max(g.totalPrevisto, g.totalPago)));
  const partes: string[] = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="820" height="460" viewBox="0 0 820 460" role="img" aria-label="Totais por categoria da demo do ARA 570">',
    '<rect width="820" height="460" fill="#f4efe2"/>',
    '<rect width="820" height="86" fill="#8c2b1f"/>',
    '<text x="40" y="40" font-family="Georgia,serif" font-size="26" fill="#f7ead2">ARA 570 — Impostos &amp; Tributos</text>',
    '<text x="40" y="66" font-family="Georgia,serif" font-size="14" fill="#e8c9a8">Calendário fiscal · valores informados pelo usuário · demo fictícia</text>',
    '<rect x="40" y="104" width="18" height="12" fill="#8c2b1f"/><text x="66" y="115" font-family="Georgia,serif" font-size="13" fill="#3a2a1c">previsto informado</text>',
    '<rect x="250" y="104" width="18" height="12" fill="#2e6b46"/><text x="276" y="115" font-family="Georgia,serif" font-size="13" fill="#3a2a1c">pago registrado</text>',
  ];
  let y = 140;
  for (const g of r.porCategoria) {
    partes.push(`<text x="40" y="${y + 13}" font-family="Georgia,serif" font-size="15" fill="#3a2a1c">${esc(g.chave)}</text>`);
    partes.push(`<rect x="200" y="${y}" width="${Math.round((g.totalPrevisto / maior) * 380)}" height="13" fill="#8c2b1f"/>`);
    partes.push(`<text x="590" y="${y + 12}" font-family="Georgia,serif" font-size="13" fill="#3a2a1c">${brl(g.totalPrevisto)}</text>`);
    partes.push(`<rect x="200" y="${y + 17}" width="${Math.round((g.totalPago / maior) * 380)}" height="13" fill="#2e6b46"/>`);
    partes.push(`<text x="590" y="${y + 29}" font-family="Georgia,serif" font-size="13" fill="#3a2a1c">${brl(g.totalPago)}</text>`);
    y += 52;
  }
  partes.push(`<text x="40" y="${y + 18}" font-family="Georgia,serif" font-size="15" fill="#3a2a1c">Aberto previsto total: ${brl(r.totalAbertoPrevisto)} · ${r.contagens.atrasada} atrasada(s) na referência</text>`);
  partes.push('<text x="40" y="438" font-family="Georgia,serif" font-size="12" fill="#7a6a52">Não substitui contador; não calcula imposto devido. Gráfico gerado pelo próprio ARA 570 (comando grafico).</text>');
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
