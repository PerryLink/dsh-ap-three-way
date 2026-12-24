# dsh-ap-three-way

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) | [English](README-en.md) | [Español](README-es.md) | Português | [हिन्दी](README-hi.md)

**Conciliação tripla local de contas a pagar (Fatura / Pedido de Compra / Recebimento) para DeepSeek Harness com política de tolerância, detecção de faturas duplicadas e exportação de papéis de trabalho em Excel (abas `Matches` e `Exceptions`).**

![dsh-ap-three-way tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,767** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ap-three-way); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-ap-three-way` concilia pedidos de compra (PO), notas de recebimento de mercadorias (GRN) e faturas locais (CSV ou XML) totalmente offline. Aplica uma tolerância de preço padrão de 1%, sinaliza quantidades acima da GRN como exceções, suporta recálculos somente leitura com tolerâncias em pontos-base (bps) e verificação de duplicidades, e exporta papéis de trabalho `.xlsx` verificados com SHA-256 sem modificar os arquivos de origem.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Verifique o registro:

```sh
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
```

3. Execute a amostra incluída no chat:

```text
Run an AP three-way match on the bundled sample invoices, POs, and GRNs, and list both matched items and exceptions.
```

![dsh-ap-three-way quickstart output](docs/assets/quickstart.png)

Para desinstalar, execute `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Recursos principais

- **Ingestão de CSV e XML**: Importa arquivos CSV locais de faturas, PO e GRN, bem como faturas XML, mantendo os arquivos de origem somente leitura.
- **Conciliação tripla e triagem de exceções**: Aplica tolerância de preço padrão de 1% e marca qualquer quantidade superior à GRN como exceção.
- **Recálculo de tolerância em bps (somente leitura)**: `ap_tolerance_match` testa limites personalizados de `price_bps`, `qty_bps`, `amount_bps` e `min_price_cents` sem alterar o estado salvo.
- **Detecção de duplicidades e planilhas Excel**: `ap_duplicate_check` identifica faturas duplicadas e `ap_export` gera `exports/ap-<timestamp>.xlsx` com as abas `Matches` e `Exceptions` mais checksums SHA-256.

## Como funciona

![dsh-ap-three-way workflow diagram](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` e `ap_import_invoice_xml` carregam os registros de origem em `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` concilia preço unitário, quantidade e totais com POs e GRNs, separando correspondências limpas de exceções. `ap_tolerance_match` e `ap_duplicate_check` executam checagens somente leitura antes de `ap_export` gravar o arquivo `.xlsx` final.

## Comandos, ferramentas e interface

| Ferramenta | Risco | Finalidade |
|---|---|---|
| `ap_import` | R1 escrita local | Importa arquivos CSV locais de faturas, PO e GRN |
| `ap_import_invoice_xml` | R1 escrita local | Analisa e importa arquivos XML locais de faturas |
| `ap_match` | R1 escrita local | Executa a conciliação tripla (tolerância de preço de 1% padrão; qtd acima da GRN = exceção) |
| `ap_export` | R1 escrita local | Exporta planilha Excel `Matches` / `Exceptions` com SHA-256 |
| `ap_tolerance_match` | R0 somente leitura | Recalcula resultados usando tolerâncias personalizadas em bps |
| `ap_duplicate_check` | R0 somente leitura | Verifica faturas duplicadas ou suspeitamente repetidas |

## Configuração

Nenhuma chave de configuração do Cordis é obrigatória. Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos das ferramentas e tolerâncias padrão.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Limites de segurança, permissões e limitações conhecidas

- **Execução local offline**: Zero requisições de rede, zero chamadas a modelos e zero uploads de dados.
- **Isolamento de leitura/escrita**: Arquivos CSV/XML de origem nunca são alterados; gravações ficam restritas a `$DSH_HOME/storages/dsh-ap-three-way`.
- **Escopo**: Auxilia nos papéis de trabalho de conciliação de contas a pagar; não lança registros contábeis, não inicia pagamentos nem substitui julgamento profissional de auditoria.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Dependências de runtime**: `fast-xml-parser`, `fflate`, `zod`

## Extensões e uso avançado

Use `ap_tolerance_match` para simular políticas de tolerância mais rígidas ou flexíveis (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) antes de exportar os papéis de trabalho finais com `ap_export`.

## Perguntas frequentes

- **O `dsh-ap-three-way` modifica meus arquivos CSV ou XML de origem?**
  Não. Os arquivos de origem são somente leitura; todo o estado e as exportações `.xlsx` ficam em `$DSH_HOME/storages/dsh-ap-three-way`.
- **O que acontece se a quantidade faturada exceder a quantidade da GRN?**
  Por padrão, qualquer quantidade acima da GRN é enviada para `Exceptions` para revisão manual.
- **Posso testar outra tolerância de preço sem alterar o estado salvo?**
  Sim. Execute a ferramenta somente leitura `ap_tolerance_match` com `price_bps` personalizado (padrão `100` = 1%), `qty_bps`, `amount_bps` e `min_price_cents`.

## Ecossistema e interoperabilidade

Faz parte do conjunto financeiro local da PerryLink junto com `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` e `dsh-bankrec`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

- Verificação local: `pnpm run check` (executa `lint`, `typecheck`, `test` e `gate:sku05`)
- Licença: Apache-2.0 (veja [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ap-three-way)
<!-- /automd:footer -->
