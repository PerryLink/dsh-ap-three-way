# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de conferência em três vias de contas a pagar (Fatura / Pedido / Recebimento) para DeepSeek Harness, com política de tolerância, detecção de faturas duplicadas e exportação Excel (`Matches` e `Exceptions`).**

![Cartão de resultado dsh-ap-three-way](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## Visão geral

`dsh-ap-three-way` concilia localmente pedidos de compra (PO), comprovantes de recebimento (GRN) e faturas (CSV ou XML) totalmente offline. Aplica tolerância padrão de 1% no preço, envia quantidades acima do GRN para exceções, oferece simulação somente leitura em pontos-base (bps) e verificação de duplicidade, e exporta planilhas `.xlsx` com SHA-256 sem alterar arquivos de origem.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Verifique o registro:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Execute a amostra incluída no chat:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![Saída do início rápido dsh-ap-three-way](docs/assets/quickstart.png)

Para desinstalar, execute `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Recursos principais

- **Importação CSV e XML**: importa CSVs locais de fatura, PO e GRN e faturas XML mantendo os arquivos originais somente leitura.
- **Conferência em três vias e exceções**: aplica tolerância padrão de 1% no preço unitário e classifica quantidades acima do GRN em `Exceptions`.
- **Simulação bps somente leitura**: `ap_tolerance_match` testa `price_bps`, `qty_bps`, `amount_bps` e `min_price_cents` sem alterar o estado salvo.
- **Duplicidade e planilha Excel**: `ap_duplicate_check` identifica faturas repetidas e `ap_export` gera `exports/ap-<timestamp>.xlsx` com `Matches`, `Exceptions` e SHA-256.

## Como funciona

![Diagrama de fluxo dsh-ap-three-way](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` e `ap_import_invoice_xml` gravam os registros em `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` compara preço, quantidade e totais contra PO e GRN separando itens aprovados e exceções; `ap_tolerance_match` e `ap_duplicate_check` operam em somente leitura antes de `ap_export` gerar o `.xlsx`.

## Comandos, ferramentas e interface

| Ferramenta | Risco | Finalidade |
| --- | --- | --- |
| `ap_import` | R1 escrita local | Importa CSVs locais de fatura, PO e GRN |
| `ap_import_invoice_xml` | R1 escrita local | Analisa e importa faturas XML locais |
| `ap_match` | R1 escrita local | Executa conferência em três vias (1% preço, qtd > GRN = exceção) |
| `ap_export` | R1 escrita local | Exporta planilha Excel `Matches` / `Exceptions` com SHA-256 |
| `ap_tolerance_match` | R0 somente leitura | Recalcula resultados com tolerâncias personalizadas em bps |
| `ap_duplicate_check` | R0 somente leitura | Verifica faturas duplicadas ou suspeitas |

## Configuração

Nenhuma chave Cordis adicional é necessária. Veja parâmetros e tolerâncias padrão em [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Limites de segurança, permissões e limitações conhecidas

- **Execução local offline**: zero chamadas de rede, zero chamadas a modelos e zero uploads de dados.
- **Isolamento leitura/escrita**: arquivos CSV/XML de origem nunca são alterados; gravações ficam restritas a `$DSH_HOME/storages/dsh-ap-three-way`.
- **Escopo**: auxilia a preparação de papéis de trabalho de contas a pagar; não contabiliza lançamentos nem dispara pagamentos.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Dependências de execução**: `fast-xml-parser`, `fflate`, `zod`

## Extensões e uso avançado

Use `ap_tolerance_match` para simular políticas mais rígidas ou flexíveis (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) antes de gerar o arquivo final via `ap_export`.

## FAQ

- **O `dsh-ap-three-way` modifica meus arquivos CSV ou XML originais?**
  Não. Todos os arquivos de entrada são somente leitura; estado e exportações `.xlsx` vão para `$DSH_HOME/storages/dsh-ap-three-way`.
- **O que acontece se a quantidade faturada exceder o GRN?**
  Por padrão, ela é encaminhada para `Exceptions` para revisão manual.
- **Posso testar outra tolerância de preço sem alterar o estado salvo?**
  Sim. Execute `ap_tolerance_match` (somente leitura) com `price_bps` (padrão `100` = 1%), `qty_bps`, `amount_bps` e `min_price_cents`.

## Ecossistema e interoperabilidade

Parte da linha financeira local PerryLink junto a `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` e `dsh-bankrec`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

- Verificação local: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- Licença: Apache-2.0 (ver [LICENSE](LICENSE))
