// UI-objeto: calendário fiscal de parede — folha pendurada por argolas numa
// parede de escritório, cabeçalho vermelho de folhinha, grade de dias e
// carimbos de borracha tortos (PAGA / ATRASADA / VENCE HOJE / PRÓXIMA).
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 570 — Impostos &amp; Tributos · calendário fiscal</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; color:#3a2a1c;
    background:
      repeating-linear-gradient(90deg, rgba(0,0,0,.045) 0 2px, transparent 2px 118px),
      linear-gradient(180deg,#cdbfa3,#b7a583 70%,#9a8663); min-height:100vh; padding:34px 14px 60px; }
  .parede { max-width:880px; margin:0 auto; position:relative; }
  .prego { width:18px;height:18px;border-radius:50%; margin:0 auto -8px; position:relative; z-index:3;
    background:radial-gradient(circle at 35% 30%, #f2e7c8, #8a7a55 65%, #57492c); box-shadow:0 3px 5px rgba(0,0,0,.45); }
  .folha { background:#fbf6e7; border:1px solid #d8c9a3; box-shadow:0 18px 34px rgba(40,28,10,.45), 0 3px 0 #e7dcbd;
    padding:0 30px 30px; transform:rotate(-.35deg); position:relative; }
  .folha::after { content:""; position:absolute; left:0; right:0; bottom:-9px; height:9px;
    background:linear-gradient(45deg, transparent 33%, #f3ead0 33% 66%, transparent 66%) 0 0/18px 18px repeat-x; }
  .argolas { display:flex; justify-content:space-evenly; margin-top:-13px; }
  .argolas i { width:15px;height:30px;border:3px solid #6e5c38;border-radius:9px;background:transparent;
    box-shadow:inset 0 0 0 1px #cbbd93; }
  header { background:#8c2b1f; color:#f7ead2; margin:10px -30px 0; padding:20px 30px 16px;
    border-bottom:5px double #e8c9a8; text-align:center; }
  header .mes { font-size:15px; letter-spacing:.42em; text-transform:uppercase; color:#e8c9a8; }
  h1 { margin:4px 0 2px; font-size:38px; letter-spacing:.06em; font-weight:700; }
  header p { margin:2px 0 0; font-style:italic; color:#f0d9b8; }
  .ressalva { margin:18px 0 4px; border:2.5px solid #8c2b1f; color:#6d1f15; background:#f7e3d3;
    padding:11px 14px; font-size:14.5px; line-height:1.45; transform:rotate(.25deg); }
  .ressalva b { text-transform:uppercase; letter-spacing:.05em; }
  .resumo { display:flex; flex-wrap:wrap; gap:10px 26px; margin:16px 2px 6px; font-size:16px; }
  .resumo b { color:#8c2b1f; }
  table.cal { width:100%; border-collapse:collapse; margin:12px 0 4px; background:#fffdf4; }
  table.cal th { background:#efe3c2; border:1px solid #d8c9a3; padding:6px 0; font-size:13px; letter-spacing:.18em; }
  table.cal td { border:1px solid #e2d5ae; height:74px; width:14.28%; vertical-align:top; padding:5px 6px; position:relative; }
  table.cal td .dia { font-size:17px; font-weight:700; color:#6e5c38; }
  table.cal td.hoje { background:#fdeed3; box-shadow:inset 0 0 0 2.5px #c98a1b; }
  table.cal td.vazia { background:repeating-linear-gradient(45deg,#f6efdb 0 8px,#efe5c8 8px 16px); }
  .mini { display:inline-block; margin-top:4px; padding:1px 5px; font-family:"Courier New",monospace; font-weight:700;
    font-size:10.5px; letter-spacing:.06em; border:2px solid; border-radius:3px; transform:rotate(-7deg); opacity:.88; }
  .st-paga{color:#2e6b46;border-color:#2e6b46} .st-atrasada{color:#b02020;border-color:#b02020}
  .st-vence-hoje{color:#b26a00;border-color:#b26a00} .st-proxima{color:#24507e;border-color:#24507e}
  .st-futura{color:#7a6a52;border-color:#7a6a52}
  h2 { font-size:21px; margin:26px 0 8px; border-bottom:2px solid #d8c9a3; padding-bottom:5px; }
  .obrig { display:flex; justify-content:space-between; gap:16px; align-items:center;
    border-bottom:1px dashed #cbbd93; padding:11px 2px; }
  .obrig .nome { font-size:16.5px; } .obrig .meta { font-size:13.5px; color:#7a6a52; margin-top:2px; }
  .carimbo { flex:none; font-family:"Courier New",monospace; font-weight:700; letter-spacing:.09em; font-size:15px;
    border:3px double; border-radius:5px; padding:4px 10px; transform:rotate(-8deg); opacity:.9; background:rgba(255,255,255,.35); }
  .totais { display:grid; grid-template-columns:1fr 1fr; gap:6px 34px; font-size:15px; margin-top:6px; }
  .totais div { display:flex; justify-content:space-between; border-bottom:1px dotted #cbbd93; padding:4px 0; }
  textarea { width:100%; min-height:150px; font-family:"Courier New",monospace; font-size:13px; padding:10px;
    background:#fffdf4; border:1px solid #cbbd93; color:#3a2a1c; }
  button { margin-top:10px; font-family:inherit; font-size:16px; cursor:pointer; background:#8c2b1f; color:#f7ead2;
    border:2px solid #6d1f15; padding:9px 22px; box-shadow:2px 3px 0 #6d1f15; }
  button:active { transform:translate(2px,3px); box-shadow:none; }
  .erro { color:#b02020; font-weight:700; margin-top:8px; }
  footer { text-align:center; margin-top:28px; font-size:13px; color:#7a6a52; font-style:italic; }
  @media (max-width:640px){ h1{font-size:28px} .totais{grid-template-columns:1fr} table.cal td{height:58px} }
</style>
</head>
<body>
<div class="parede">
  <div class="prego" aria-hidden="true"></div>
  <main class="folha">
    <div class="argolas" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <header>
      <div class="mes" id="mes">Calendário fiscal de parede</div>
      <h1>ARA 570</h1>
      <p>Impostos &amp; Tributos — obrigações, prazos e valores que <b>você</b> informou</p>
    </header>
    <div class="ressalva"><b>Ressalva:</b> este calendário apenas organiza obrigações, prazos e
      valores informados por você. Ele <b>não substitui um contador</b>, <b>não calcula imposto
      devido</b>, <b>não interpreta legislação</b> e <b>não recomenda economia tributária</b>.
      Confirme prazos e valores com um profissional habilitado.</div>
    <div class="resumo" id="resumo">Carregando a demonstração fictícia…</div>
    <table class="cal" aria-label="Grade do mês com carimbos de vencimento"><thead><tr>
      <th>DOM</th><th>SEG</th><th>TER</th><th>QUA</th><th>QUI</th><th>SEX</th><th>SÁB</th>
    </tr></thead><tbody id="grade"></tbody></table>
    <h2>Vencimentos carimbados</h2>
    <div id="lista"></div>
    <h2>Totais dos valores informados</h2>
    <div class="totais" id="totais"></div>
    <h2>Carimbar a sua agenda</h2>
    <p>Cole o JSON das suas obrigações (nome, categoria, vencimento e valores <i>informados
       por você</i>) e analise localmente — nada sai desta máquina.</p>
    <textarea id="entrada" spellcheck="false"></textarea>
    <button id="analisar" type="button">Analisar e carimbar</button>
    <div class="erro" id="erro" role="alert"></div>
    <footer>ARA 570 · roda só em 127.0.0.1:5700 · sem rede externa, sem telemetria · família ARA 5xx</footer>
  </main>
</div>
<script>
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl = (v) => v === null ? "não informado" : v.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
const dataBR = (iso) => iso.split("-").reverse().join("/");
const CARIMBO = {"paga":"PAGA","atrasada":"ATRASADA","vence-hoje":"VENCE HOJE","proxima":"PRÓXIMA","futura":"FUTURA"};
const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];

function desenhar(r) {
  const [ano, mes] = r.referencia.split("-").map(Number);
  $("mes").textContent = MESES[mes-1] + " de " + ano + " · referência " + dataBR(r.referencia);
  $("resumo").innerHTML =
    "<span><b>" + r.contagens.atrasada + "</b> atrasada(s)</span>" +
    "<span><b>" + r.contagens["vence-hoje"] + "</b> vence(m) hoje</span>" +
    "<span><b>" + r.contagens.proxima + "</b> próxima(s) em " + r.janelaDias + " dias</span>" +
    "<span><b>" + r.contagens.paga + "</b> paga(s)</span>" +
    "<span>Aberto previsto: <b>" + brl(r.totalAbertoPrevisto) + "</b></span>";
  const primeiro = new Date(Date.UTC(ano, mes-1, 1)).getUTCDay();
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const porDia = {};
  for (const o of r.obrigacoes) {
    const [a,m,d] = o.vencimento.split("-").map(Number);
    if (a === ano && m === mes) (porDia[d] = porDia[d] || []).push(o);
  }
  let html = "", celula = 0;
  for (let i = 0; i < primeiro; i++) { html += '<td class="vazia"></td>'; celula++; }
  for (let d = 1; d <= diasNoMes; d++) {
    if (celula % 7 === 0) html += "<tr>";
    const iso = ano + "-" + String(mes).padStart(2,"0") + "-" + String(d).padStart(2,"0");
    html += '<td class="' + (iso === r.referencia ? "hoje" : "") + '"><span class="dia">' + d + "</span>";
    for (const o of (porDia[d] || []))
      html += '<br><span class="mini st-' + o.status + '">' + CARIMBO[o.status] + "</span>";
    html += "</td>"; celula++;
    if (celula % 7 === 0) html += "</tr>";
  }
  while (celula % 7 !== 0) { html += '<td class="vazia"></td>'; celula++; }
  $("grade").innerHTML = html;
  $("lista").innerHTML = r.obrigacoes.map((o) => {
    let detalhe = "previsto " + brl(o.valorPrevisto);
    if (o.status === "paga") detalhe += " · paga em " + dataBR(o.pagoEm) + " (" + brl(o.valorPago) + ")" +
      (o.diasAtrasoPagamento ? " · " + o.diasAtrasoPagamento + " dia(s) após o vencimento informado" : "");
    else if (o.status === "atrasada") detalhe += " · " + o.diasAtraso + " dia(s) de atraso";
    else if (o.status !== "vence-hoje") detalhe += " · em " + o.diasParaVencer + " dia(s)";
    return '<div class="obrig"><div><div class="nome">' + esc(o.nome) + '</div>' +
      '<div class="meta">' + dataBR(o.vencimento) + " · " + esc(o.categoria) + " · " + detalhe + "</div></div>" +
      '<span class="carimbo st-' + o.status + '">' + CARIMBO[o.status] + "</span></div>";
  }).join("");
  const linhas = [
    ["Total previsto informado", brl(r.totalPrevisto)],
    ["Total pago registrado", brl(r.totalPago)],
    ["Total aberto previsto", brl(r.totalAbertoPrevisto)],
    ["Diferença previsto − pago (aritmética, não é economia)", brl(r.diferencaPrevistoMenosPago)],
    ...r.porCategoria.map((g) => ["Categoria " + g.chave, brl(g.totalPrevisto) + " previsto · " + brl(g.totalPago) + " pago"]),
    ...r.porPeriodo.map((g) => ["Período " + g.chave, brl(g.totalPrevisto) + " previsto · " + brl(g.totalAbertoPrevisto) + " aberto"]),
  ];
  $("totais").innerHTML = linhas.map(([k,v]) => "<div><span>" + esc(k) + "</span><b>" + esc(v) + "</b></div>").join("");
}

async function carregarDemo() {
  const dados = await (await fetch("/api/demo")).json();
  $("entrada").value = JSON.stringify(dados.agenda, null, 2);
  desenhar(dados.resumo);
}
$("analisar").addEventListener("click", async () => {
  $("erro").textContent = "";
  try {
    const agenda = JSON.parse($("entrada").value);
    const resp = await fetch("/api/analisar", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(agenda)});
    const dados = await resp.json();
    if (!resp.ok) throw new Error(dados.erro || "erro ao analisar");
    desenhar(dados);
  } catch (e) { $("erro").textContent = "Não deu para carimbar: " + e.message; }
});
carregarDemo().catch((e) => { $("erro").textContent = "Falha ao carregar a demo: " + e.message; });
</script>
</body>
</html>
`;
