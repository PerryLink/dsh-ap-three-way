# dsh-ap-three-way

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local-only accounts payable three-way match (Invoice / PO / GRN) for DeepSeek Harness with tolerance policy, duplicate invoice checks, and Excel workpaper exports (`Matches` and `Exceptions` sheets).**

![dsh-ap-three-way tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,767** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ap-three-way); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-ap-three-way` matches local purchase orders (PO), goods receipt notes (GRN), and invoices (CSV or XML) entirely offline. It applies a default 1% price tolerance, flags quantities exceeding GRN as exceptions, supports read-only basis-point (bps) tolerance recalculations and duplicate checks, and exports SHA-256 verified `.xlsx` workpapers without modifying source files.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

### Try this first after install

> 帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。

*(Bundled sample: `samples/quickstart/input`)*


2. Verify registration:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Run the bundled sample in chat:

```text
Run an AP three-way match on the bundled sample invoices, POs, and GRNs, and list both matched items and exceptions.
```

![dsh-ap-three-way quickstart output](docs/assets/quickstart.png)

To uninstall, run `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Core Capabilities

- **CSV & XML ingestion**: Imports local invoice, PO, and GRN CSV files as well as XML invoices while keeping source files read-only.
- **Three-way match & exception triage**: Applies a default 1% price tolerance and flags any quantity exceeding the GRN as an exception.
- **Read-only bps tolerance recalculation**: `ap_tolerance_match` tests custom `price_bps`, `qty_bps`, `amount_bps`, and `min_price_cents` thresholds without mutating stored state.
- **Duplicate checks & Excel workpapers**: `ap_duplicate_check` detects duplicate invoices, and `ap_export` generates `exports/ap-<timestamp>.xlsx` with `Matches` and `Exceptions` sheets plus SHA-256 checksums.

## How It Works

![dsh-ap-three-way workflow diagram](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` and `ap_import_invoice_xml` ingest source records into `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` reconciles unit price, quantity, and totals against POs and GRNs, separating clean matches from exceptions. `ap_tolerance_match` and `ap_duplicate_check` run read-only checks before `ap_export` writes the final `.xlsx` workpaper.

## Commands, Tools & UI

| Tool | Risk | Purpose |
|---|---|---|
| `ap_import` | R1 local write | Imports local invoice, PO, and GRN CSV files |
| `ap_import_invoice_xml` | R1 local write | Parses and imports local invoice XML files |
| `ap_match` | R1 local write | Runs three-way match (default 1% price tolerance, qty over GRN = exception) |
| `ap_export` | R1 local write | Exports `Matches` / `Exceptions` Excel workpaper with SHA-256 |
| `ap_tolerance_match` | R0 read-only | Recalculates match outcomes using custom bps tolerances |
| `ap_duplicate_check` | R0 read-only | Checks for duplicate or suspiciously repeated invoices |

## Configuration

No Cordis config keys are required. See [docs/configuration.md](docs/configuration.md) for full tool parameters and tolerance defaults.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Security Boundaries, Permissions & Known Limitations

- **Offline local execution**: Zero network requests, zero model calls, and zero data uploads.
- **Read/write isolation**: Source CSV/XML files are never modified; writes are strictly confined to `$DSH_HOME/storages/dsh-ap-three-way`.
- **Scope**: Assists with AP reconciliation workpapers; does not post ledger entries, initiate payments, or replace professional audit judgment.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Runtime dependencies**: `fast-xml-parser`, `fflate`, `zod`

## Extensions & Advanced Usage

Use `ap_tolerance_match` to model stricter or looser tolerance policies (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) before exporting final review workpapers with `ap_export`.

## FAQ

- **Does `dsh-ap-three-way` modify my source CSV or XML files?**
  No. Source files are read-only; all state and `.xlsx` exports are written under `$DSH_HOME/storages/dsh-ap-three-way`.
- **What happens if the invoiced quantity exceeds the GRN quantity?**
  By default, any quantity above the GRN is routed to `Exceptions` for manual review.
- **Can I test a different price tolerance without changing saved state?**
  Yes. Run the read-only `ap_tolerance_match` tool with custom `price_bps` (default `100` = 1%), `qty_bps`, `amount_bps`, and `min_price_cents`.

## Ecosystem & Interoperability

Part of the PerryLink local finance suite alongside `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger`, and `dsh-bankrec`. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

- Local verification: `pnpm run check` (runs `lint`, `typecheck`, `test`, and `gate:sku05`)
- License: Apache-2.0 (see [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ap-three-way)
<!-- /automd:footer -->
