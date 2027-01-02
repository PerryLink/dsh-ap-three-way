# dsh-ap-three-way

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的纯本地应付账款三单匹配（发票 / 采购单 / 收货单）插件：支持容差策略、重复发票核查与含 `Matches`/`Exceptions` 工作表的 Excel 底稿导出。**

![dsh-ap-three-way 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,767**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ap-three-way)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。

## 简介

`dsh-ap-three-way` 将本地的采购订单（PO）、收货单（GRN）与发票（CSV 或 XML）在用户本机完成三单匹配：默认应用 1% 价格容差，超收货数量直接标为例外，并提供基点（bps）只读试算与重复发票检查，最终输出带 SHA-256 校验值的 Excel 工作底稿。全程不联网、不调用模型、不改动源文件。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. 验证插件已挂载并运行自带样例：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

> **Windows CSV 编码提示**：从 Excel 或 WPS 导出发票/PO/GRN CSV 时，请选择 **CSV UTF-8（逗号分隔）** 以防中文供应商或品名乱码。

3. 在对话中发送样例指令：

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way 快速上手真实输出](docs/assets/quickstart.png)

卸载请执行 `dsh plugin --profile <profile> remove dsh-ap-three-way`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **CSV 与 XML 双格式导入**：支持本地发票/PO/GRN CSV 及发票 XML 解析，原始文件严格只读。
- **三单匹配与例外分流**：默认按 1% 单价容差匹配，数量超出收货单（GRN）自动归入例外清单。
- **基点（bps）容差只读试算**：`ap_tolerance_match` 支持在不修改落盘状态的前提下调整 `price_bps`、`qty_bps`、`amount_bps` 与 `min_price_cents`。
- **重复发票检查与 Excel 底稿导出**：`ap_duplicate_check` 识别重复入账风险，`ap_export` 导出含 `Matches` 与 `Exceptions` 双工作表及 SHA-256 校验的 `.xlsx` 文件。

## 工作原理

![dsh-ap-three-way 三单匹配流程](docs/assets/dsh-ap-three-way-flow-light.svg)

原始单据由 `ap_import` 或 `ap_import_invoice_xml` 解析并存入 `$DSH_HOME/storages/dsh-ap-three-way`，随后 `ap_match` 依据采购单与收货单核对单价、数量和金额，区分通过项与例外项；`ap_tolerance_match` 与 `ap_duplicate_check` 以纯只读方式辅助复核，最后由 `ap_export` 输出 `exports/ap-<timestamp>.xlsx`。

## 命令、工具与界面

| 工具名 | 风险等级 | 用途 |
|---|---|---|
| `ap_import` | R1 本地写 | 导入本地发票、采购单（PO）与收货单（GRN）CSV |
| `ap_import_invoice_xml` | R1 本地写 | 解析并导入本地发票 XML |
| `ap_match` | R1 本地写 | 执行三单匹配（默认 1% 单价容差，超收货数量标为例外） |
| `ap_export` | R1 本地写 | 导出含 `Matches` / `Exceptions` 工作表及 SHA-256 的 Excel 底稿 |
| `ap_tolerance_match` | R0 只读 | 按 bps 容差试算匹配结果，不修改已存数据 |
| `ap_duplicate_check` | R0 只读 | 核查重复或疑似重复发票 |

## 配置

插件无需额外 Cordis Config 键，挂载即可使用。详细工具参数与容差默认值见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## 安全边界、权限与已知限制

- **纯本地零联网**：无外网请求、无模型调用、不上传任何财务数据。
- **读写隔离**：源 CSV/XML 文件仅作只读解析；所有状态与导出仅写入 `$DSH_HOME/storages/dsh-ap-three-way`。
- **能力边界**：本插件用于辅助财务核对与工作底稿整理，不替代专业审计或税务判断，不自动过账或发起付款。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **运行时依赖**：`fast-xml-parser`、`fflate`、`zod`

## 扩展与进阶

可使用 `ap_tolerance_match` 在导出前试算不同容差档位（例如将 `price_bps` 调整为 `50` 或 `200`、设置 `min_price_cents` 门槛），确认例外范围后再调用 `ap_export` 归档正式工作底稿。

## FAQ

- **三单匹配会修改我的原始发票或采购单文件吗？**
  不会。所有输入文件均为只读，匹配状态与导出的 `.xlsx` 底稿均写入 `$DSH_HOME/storages/dsh-ap-three-way`。
- **如果发票数量大于收货单（GRN）数量会怎样？**
  默认规则下，数量超出收货单的发票会直接归入 `Exceptions` 例外清单，供人工复核。
- **如何调整价格容差而不污染已有结果？**
  调用只读工具 `ap_tolerance_match` 并传入自定义的 `price_bps`（默认 `100`，即 1%）、`qty_bps`、`amount_bps` 与 `min_price_cents`。

## 生态与互操作

属于 PerryLink 财务核对插件系列，可与 `dsh-ar-aging`、`dsh-ar-collection`、`dsh-invoice-ledger`、`dsh-bankrec` 协同构建本地财务闭环。完整 99 个插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

- 本地验证：`pnpm run check`（依次执行 `lint`、`typecheck`、`test` 与 `gate:sku05`）
- 许可证：Apache-2.0（见 [LICENSE](LICENSE)）

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ap-three-way)
<!-- /automd:footer -->
