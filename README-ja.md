# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの完全ローカル買掛金三者照合（請求書 / 発注書 / 検収書）プラグイン：許容差ポリシー、重複請求書チェック、`Matches`/`Exceptions` シート付き Excel 調書出力に対応します。**

![dsh-ap-three-way ツール結果カード](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## 概要

`dsh-ap-three-way` はローカルの発注書（PO）、検収書（GRN）、請求書（CSV または XML）を完全オフラインで三者照合します。デフォルト 1% の単価許容差を適用し、検収数量超過は自動的に例外へ振り分けます。さらに bps 単位の読取専用シミュレーションと重複請求チェックを備え、SHA-256 検証付きの `.xlsx` 調書を出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. 登録を確認します：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. チャットで同梱サンプルを実行します：

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way クイックスタート出力](docs/assets/quickstart.png)

アンインストールは `dsh plugin --profile <profile> remove dsh-ap-three-way` を実行してください。

## 主な機能

- **CSV / XML デュアル取り込み**：請求書・PO・GRN の CSV および請求書 XML を元ファイル変更なしで取り込みます。
- **三者照合と例外仕分け**：デフォルト 1% の単価許容差で照合し、GRN 超過数量は `Exceptions` へ振り分けます。
- **bps 許容差の読取専用試算**：`ap_tolerance_match` により保存状態を変えずに `price_bps`、`qty_bps`、`amount_bps`、`min_price_cents` を試算できます。
- **重複チェックと Excel 調書出力**：`ap_duplicate_check` で重複計上リスクを検知し、`ap_export` が `Matches` / `Exceptions` と SHA-256 付きの `.xlsx` を生成します。

## 動作の仕組み

![dsh-ap-three-way ワークフロー図](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` または `ap_import_invoice_xml` が元データを `$DSH_HOME/storages/dsh-ap-three-way` へ格納し、`ap_match` が PO・GRN と単価・数量・金額を突き合わせて一致と例外を分離します。必要に応じて `ap_tolerance_match` と `ap_duplicate_check` を読取専用で実行し、最後に `ap_export` で `exports/ap-<timestamp>.xlsx` を出力します。

## コマンド・ツール・UI

| ツール名 | リスク | 用途 |
| --- | --- | --- |
| `ap_import` | R1 ローカル書込 | 請求書・PO・GRN の CSV を取り込む |
| `ap_import_invoice_xml` | R1 ローカル書込 | 請求書 XML を解析して取り込む |
| `ap_match` | R1 ローカル書込 | 三者照合を実行（デフォルト 1% 単価許容差、GRN 超過は例外） |
| `ap_export` | R1 ローカル書込 | `Matches` / `Exceptions` と SHA-256 付き Excel 調書を出力 |
| `ap_tolerance_match` | R0 読取専用 | カスタム bps 許容差で照合結果を読取専用試算 |
| `ap_duplicate_check` | R0 読取専用 | 重複または重複疑いの請求書を検査 |

## 設定

追加の Cordis 設定キーは不要です。詳細な引数とデフォルト許容差は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## セキュリティ境界・権限・既知の制限

- **完全ローカル・オフライン**：外部通信・モデル呼び出し・データ送信は一切ありません。
- **読み書き分離**：入力 CSV/XML は厳格に読取専用で、書き込み先は `$DSH_HOME/storages/dsh-ap-three-way` のみです。
- **適用範囲**：買掛金照合の補助調書作成を目的としており、自動起票・支払実行・監査判断の代替は行いません。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **ランタイム依存**：`fast-xml-parser`、`fflate`、`zod`

## 拡張と応用

正式な調書を `ap_export` で出力する前に、`ap_tolerance_match` で `price_bps`（例：`50` や `200`）や `min_price_cents` を試算して例外範囲を確認できます。

## FAQ

- **元の請求書や発注書ファイルは変更されますか？**
  いいえ。入力ファイルは読取専用で、状態と `.xlsx` 出力は `$DSH_HOME/storages/dsh-ap-three-way` に保存されます。
- **請求数量が検収書（GRN）数量を上回る場合はどうなりますか？**
  デフォルト規則では自動的に `Exceptions` に振り分けられます。
- **保存済み状態を変えずに価格許容差を試せますか？**
  はい。読取専用の `ap_tolerance_match` にカスタムの `price_bps`（デフォルト `100` = 1%）、`qty_bps`、`amount_bps`、`min_price_cents` を渡してください。

## エコシステムと相互運用

PerryLink のローカル財務照合シリーズの一部であり、`dsh-ar-aging`、`dsh-ar-collection`、`dsh-invoice-ledger`、`dsh-bankrec` と連携できます。全一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

- ローカル検証：`pnpm run check`（`lint`、`typecheck`、`test`、`check:readmes`、`gate:sku05`）
- ライセンス：Apache-2.0（[LICENSE](LICENSE)）
