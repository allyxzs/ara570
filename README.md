# ARA 570 · Impostos & Tributos — obrigações fiscais, prazos e economia tributária (família ARA 5xx)

![Demonstração do ARA 570: carimbos de vencimento descendo sobre o calendário fiscal de parede](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 570" width="120" align="right">

**O calendário fiscal de parede que carimba os seus vencimentos — local, privado e sem fingir que é contador.**

O ARA 570 organiza as obrigações fiscais que **você** informou: nome, categoria,
vencimento, valor previsto e, quando houver, data e valor do pagamento registrado.
Ele carimba cada uma — **PAGA**, **ATRASADA**, **VENCE HOJE**, **PRÓXIMA** ou
**FUTURA** — em relação a uma data de referência, lista os alertas e soma os
totais por categoria e por período. Tudo roda na sua máquina, sem mandar nada
para a nuvem.

> **⚠️ RESSALVA FORTE:** este agente apenas organiza obrigações, prazos e valores
> informados por você. Ele **não substitui um contador**, **não calcula imposto
> devido**, **não interpreta legislação** e **não recomenda enquadramento ou
> economia tributária**. Prazos e valores corretos são os que o seu contador /
> profissional habilitado confirmar — o ARA 570 só ajuda a não perdê-los de vista.
> A "diferença previsto − pago" que ele mostra é aritmética simples entre dois
> valores que você informou, **não** é economia tributária nem juízo sobre o
> valor certo.

## O que ele faz

- **Calendário de vencimentos informados** — obrigações ordenadas por vencimento,
  cada uma com carimbo de status calculado contra a data de referência que você
  passar (a demo usa 15/12/2026, fixa, para ser determinística).
- **Alertas** — atrasadas (com dias de atraso), vencendo hoje e próximas dentro
  de uma janela configurável (`janelaDias`, padrão 30 dias).
- **Registro de pagamentos** — `pagoEm` + `valorPago` informados por você,
  incluindo quantos dias depois do vencimento informado o pagamento caiu.
- **Totais por categoria e por período** (mês do vencimento): quantidade,
  pagas/abertas/atrasadas, total previsto, total pago e total aberto previsto —
  sempre somando só os valores que você informou.
- **Validação honesta** — datas de calendário reais, valores ≥ 0, `valorPago`
  exige `pagoEm`; entradas ruins geram erro claro, nunca um número inventado.

## Demonstração (dados 100% fictícios)

Saída real de `./bin/ara570 demo` — nomes genéricos de propósito: a demo não
afirma nenhum prazo legal.

```text
ARA 570 — Impostos & Tributos (demo local, dados fictícios)
Contribuinte de exemplo (fictício) · referência 15/12/2026 · janela de proximidade 30 dias
Calendário de vencimentos informados pelo usuário:
  [PAGA      ] 20/11/2026 · Obrigação F — taxa municipal (fictícia) [Municipal] · previsto R$ 600,00 · paga em 25/11/2026 (R$ 630,00) · 5 dia(s) após o vencimento informado
  [PAGA      ] 10/12/2026 · Obrigação A — guia mensal (fictícia) [Federal] · previsto R$ 1.200,00 · paga em 09/12/2026 (R$ 1.200,00)
  [ATRASADA  ] 12/12/2026 · Obrigação B — guia estadual (fictícia) [Estadual] · previsto R$ 450,00 · 3 dia(s) de atraso na referência
  [VENCE HOJE] 15/12/2026 · Obrigação C — taxa municipal (fictícia) [Municipal] · previsto R$ 300,00 · vence na data de referência
  [PRÓXIMA   ] 20/12/2026 · Obrigação D — guia mensal (fictícia) [Federal] · previsto R$ 2.500,00 · em 5 dia(s)
  [FUTURA    ] 15/01/2027 · Obrigação E — declaração (fictícia) [Declaração] · previsto R$ 800,00 · em 31 dia(s)
Alertas: 1 atrasada(s) · 1 vence(m) hoje · 1 próxima(s) · 2 paga(s) · 1 futura(s)
Totais dos valores informados: previsto R$ 5.850,00 · pago registrado R$ 1.830,00 · aberto previsto R$ 4.050,00
Diferença aritmética previsto − pago (só pagas com os dois valores): -R$ 30,00 — não é economia tributária.
Por categoria:
  Declaração   1 obrigação(ões) · previsto R$ 800,00 · pago R$ 0,00 · aberto R$ 800,00
  Estadual     1 obrigação(ões) · previsto R$ 450,00 · pago R$ 0,00 · aberto R$ 450,00
  Federal      2 obrigação(ões) · previsto R$ 3.700,00 · pago R$ 1.200,00 · aberto R$ 2.500,00
  Municipal    2 obrigação(ões) · previsto R$ 900,00 · pago R$ 630,00 · aberto R$ 300,00
Por período (mês do vencimento informado):
  2026-11      1 obrigação(ões) · previsto R$ 600,00 · pago R$ 630,00 · aberto R$ 0,00
  2026-12      4 obrigação(ões) · previsto R$ 4.450,00 · pago R$ 1.200,00 · aberto R$ 3.250,00
  2027-01      1 obrigação(ões) · previsto R$ 800,00 · pago R$ 0,00 · aberto R$ 800,00
RESSALVA: este agente apenas organiza obrigações, prazos e valores informados por você. Ele NÃO substitui um contador, NÃO calcula imposto devido, NÃO interpreta legislação e NÃO recomenda enquadramento ou economia tributária. Confirme prazos e valores com um profissional habilitado.
```

![Print da interface: calendário fiscal de parede de dezembro/2026 com carimbos](assets/print.png)

![Gráfico de totais por categoria gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo). Zero dependências, sem build.

```sh
./bin/ara570 demo                              # demonstração determinística offline
./bin/ara570 analisar exemplo/impostos.json    # organiza a sua agenda JSON
./bin/ara570 grafico > assets/grafico.svg      # gráfico SVG (stdout)
./bin/ara570 serve                             # calendário web em http://127.0.0.1:5700
./bin/ara570 --version
make check                                     # testes + gráfico determinístico + demo + exemplo
```

### Formato da agenda JSON

```json
{
  "contribuinte": "Nome (opcional)",
  "referencia": "2026-12-15",
  "janelaDias": 30,
  "obrigacoes": [
    { "nome": "Guia mensal (como o contador te passou)", "categoria": "Federal",
      "vencimento": "2026-12-20", "valorPrevisto": 2500 },
    { "nome": "Taxa municipal", "categoria": "Municipal",
      "vencimento": "2026-11-20", "valorPrevisto": 600,
      "pagoEm": "2026-11-25", "valorPago": 630 }
  ]
}
```

`valorPrevisto`, `pagoEm` e `valorPago` são opcionais (`null` = não informado,
e não entra nos totais). Veja [`exemplo/impostos.json`](exemplo/impostos.json).

## API local (só 127.0.0.1:5700)

| Rota | O que devolve |
| --- | --- |
| `GET /` | calendário fiscal de parede (HTML, sem CDN) |
| `GET /api/health` | `{"ok":true,"agente":"ara570","porta":5700}` |
| `GET /api/demo` | agenda fictícia + resumo analisado |
| `POST /api/analisar` | resumo da agenda JSON enviada (status, alertas, totais, ressalva) |

## Testes

```sh
node --test tests/*.test.ts   # núcleo, demo/gráfico determinísticos, servidor e CLI
```

## Privacidade

Local e privado por desenho: servidor só em `127.0.0.1:5700`, sem rede externa,
sem CDN, sem telemetria, sem dependências. Seus dados fiscais não saem da sua
máquina — e nenhum dado é gravado em disco pelo agente.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
