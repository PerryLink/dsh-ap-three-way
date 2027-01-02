# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的純本地應付帳款三單匹配（發票 / 採購單 / 收貨單）外掛：支援容差策略、重複發票核查與含 `Matches`/`Exceptions` 工作表的 Excel 底稿匯出。**

![dsh-ap-three-way 工具結果卡片](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## 簡介

`dsh-ap-three-way` 將本地的採購訂單（PO）、收貨單（GRN）與發票（CSV 或 XML）於使用者本機完成三單匹配：預設套用 1% 單價容差，超收貨數量直接標為例外，並提供基點（bps）唯讀試算與重複發票檢查，最終輸出附 SHA-256 校驗值的 Excel 工作底稿。全程不聯網、不呼叫模型、不改動來源檔。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. 驗證外掛已掛載：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

> **Windows CSV 編碼提示**：從 Excel 或 WPS 匯出發票/PO/GRN CSV 時，請選擇 **CSV UTF-8（逗號分隔）** 以防中文供應商或品名亂碼。

3. 在對話中發送樣例指令：

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way 快速上手輸出](docs/assets/quickstart.png)

卸載請執行 `dsh plugin --profile <profile> remove dsh-ap-three-way`。

## 核心能力

- **CSV 與 XML 雙格式匯入**：支援本地發票/PO/GRN CSV 及發票 XML 解析，原始檔案嚴格唯讀。
- **三單匹配與例外分流**：預設按 1% 單價容差匹配，數量超出收貨單（GRN）自動歸入例外清單。
- **基點（bps）容差唯讀試算**：`ap_tolerance_match` 支援在不修改落盤狀態的前提下調整 `price_bps`、`qty_bps`、`amount_bps` 與 `min_price_cents`。
- **重複發票檢查與 Excel 底稿匯出**：`ap_duplicate_check` 識別重複入帳風險，`ap_export` 匯出含 `Matches` 與 `Exceptions` 雙工作表及 SHA-256 校驗的 `.xlsx` 檔案。

## 工作原理

![dsh-ap-three-way 三單匹配流程](docs/assets/dsh-ap-three-way-flow-light.svg)

原始單據由 `ap_import` 或 `ap_import_invoice_xml` 解析並存入 `$DSH_HOME/storages/dsh-ap-three-way`，隨後 `ap_match` 依據採購單與收貨單核對單價、數量與金額，區分通過項與例外項；`ap_tolerance_match` 與 `ap_duplicate_check` 以純唯讀方式輔助覆核，最後由 `ap_export` 輸出 `exports/ap-<timestamp>.xlsx`。

## 命令、工具與介面

| 工具名 | 風險等級 | 用途 |
| --- | --- | --- |
| `ap_import` | R1 本地寫 | 匯入本地發票、採購單（PO）與收貨單（GRN）CSV |
| `ap_import_invoice_xml` | R1 本地寫 | 解析並匯入本地發票 XML |
| `ap_match` | R1 本地寫 | 執行三單匹配（預設 1% 單價容差，超收貨數量標為例外） |
| `ap_export` | R1 本地寫 | 匯出含 `Matches` / `Exceptions` 工作表及 SHA-256 的 Excel 底稿 |
| `ap_tolerance_match` | R0 唯讀 | 按 bps 容差試算匹配結果，不修改已存資料 |
| `ap_duplicate_check` | R0 唯讀 | 核查重複或疑似重複發票 |

## 設定

外掛無需額外 Cordis Config 鍵，掛載即可使用。詳細工具參數與容差預設值見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## 安全邊界、權限與已知限制

- **純本地零聯網**：無外網請求、無模型呼叫、不上傳任何財務資料。
- **讀寫隔離**：來源 CSV/XML 僅作唯讀解析；所有狀態與匯出僅寫入 `$DSH_HOME/storages/dsh-ap-three-way`。
- **能力邊界**：本外掛用於輔助財務核對與工作底稿整理，不替代專業稽核或稅務判斷，不自動過帳或發起付款。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **執行期依賴**：`fast-xml-parser`、`fflate`、`zod`

## 擴充與進階

可使用 `ap_tolerance_match` 在匯出前試算不同容差檔位（例如將 `price_bps` 調整為 `50` 或 `200`、設定 `min_price_cents` 門檻），確認例外範圍後再呼叫 `ap_export` 歸檔正式工作底稿。

## FAQ

- **三單匹配會修改我的原始發票或採購單檔案嗎？**
  不會。所有輸入檔案均為唯讀，匹配狀態與匯出的 `.xlsx` 底稿均寫入 `$DSH_HOME/storages/dsh-ap-three-way`。
- **如果發票數量大於收貨單（GRN）數量會怎樣？**
  預設規則下，數量超出收貨單的發票會直接歸入 `Exceptions` 例外清單，供人工覆核。
- **如何調整價格容差而不污染已有結果？**
  呼叫唯讀工具 `ap_tolerance_match` 並傳入自訂的 `price_bps`（預設 `100`，即 1%）、`qty_bps`、`amount_bps` 與 `min_price_cents`。

## 生態與互操作

屬於 PerryLink 財務核對外掛系列，可與 `dsh-ar-aging`、`dsh-ar-collection`、`dsh-invoice-ledger`、`dsh-bankrec` 協同建構本地財務閉環。完整外掛清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

- 本地驗證：`pnpm run check`（依序執行 `lint`、`typecheck`、`test`、`check:readmes` 與 `gate:sku05`）
- 授權條款：Apache-2.0（見 [LICENSE](LICENSE)）
