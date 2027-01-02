# AP Three-Way Match — `dsh-ap-three-way`

> Local-only accounts payable three-way match (Invoice / PO / GRN) plugin for DeepSeek Harness (DSH) with default 1% price tolerance, read-only basis-point (bps) tolerance modeling, duplicate invoice checks, and SHA-256 verified Excel workpaper exports (`Matches` and `Exceptions`).

## Key Highlights

- **CSV & XML Ingestion**: Imports local invoice, PO, and GRN CSV files as well as XML invoices while keeping source files strictly read-only.
- **Three-Way Match & Exception Triage**: `ap_match` applies a default 1% price tolerance and routes quantities exceeding the GRN directly to `Exceptions`.
- **Read-Only bps Tolerance Modeling**: `ap_tolerance_match` evaluates custom `price_bps`, `qty_bps`, `amount_bps`, and `min_price_cents` thresholds without modifying stored state.
- **Duplicate Checks & Excel Workpapers**: `ap_duplicate_check` flags potential duplicate invoices and `ap_export` generates `exports/ap-<timestamp>.xlsx` with SHA-256 verification.

## Try This First After Install

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

Bundled synthetic sample: `samples/quickstart/input`.

## Registered Tools (6 Tools)

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `ap_import` | R1 local write | Import local invoice, PO, and GRN CSV files |
| `ap_import_invoice_xml` | R1 local write | Parse and import local XML invoices |
| `ap_match` | R1 local write | Run three-way match (default 1% price tolerance, qty > GRN = exception) |
| `ap_export` | R1 local write | Export `Matches` / `Exceptions` Excel workpaper with SHA-256 |
| `ap_tolerance_match` | R0 read-only | Recalculate match outcomes using custom bps tolerances |
| `ap_duplicate_check` | R0 read-only | Check for duplicate or suspiciously repeated invoices |

## Security Boundaries & Permissions

- **Offline Local Execution (Plugin Local-Only)**: Zero network requests, zero model calls, and zero data uploads.
- **Host Data Boundary**: Tool outputs enter the host LLM context (`Egress: Unknown (Host-Managed)`).
- **Read/Write Isolation**: Source CSV/XML files remain untouched; writes are confined to `$DSH_HOME/storages/dsh-ap-three-way`.

## Compatibility

- DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode)
- Node.js `^24.22.3 || >=26.13.1` · Apache-2.0
