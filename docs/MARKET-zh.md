# AP 三单匹配 — `dsh-ap-three-way`

> 面向 DeepSeek Harness（DSH）的纯本地应付账款三单匹配（发票 / 采购单 / 收货单）插件：支持 CSV/XML 导入、默认 1% 单价容差、基点（bps）只读试算、重复发票核查，并导出含 `Matches` 与 `Exceptions` 工作表及 SHA-256 校验值的 Excel 底稿。

## 核心亮点

- **CSV 与 XML 双格式导入**：支持本地发票/PO/GRN CSV 及发票 XML 解析，原始文件严格只读。
- **三单匹配与例外分流**：`ap_match` 默认按 1% 单价容差匹配，数量超出收货单（GRN）自动归入 `Exceptions`。
- **基点（bps）容差只读试算**：`ap_tolerance_match` 支持不改状态试算 `price_bps`、`qty_bps`、`amount_bps` 与 `min_price_cents`。
- **重复发票核查与 Excel 底稿**：`ap_duplicate_check` 识别重复入账风险，`ap_export` 输出带 SHA-256 的 `.xlsx` 工作底稿。

## 装完后第一句试试

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

自带合成样例位于 `samples/quickstart/input`。

## 工具清单（6 个工具）

| 工具名 | 风险级别 | 用途 |
| --- | --- | --- |
| `ap_import` | R1 本地写 | 导入本地发票、采购单（PO）与收货单（GRN）CSV |
| `ap_import_invoice_xml` | R1 本地写 | 解析并导入本地发票 XML |
| `ap_match` | R1 本地写 | 执行三单匹配（默认 1% 单价容差，超收货数量标为例外） |
| `ap_export` | R1 本地写 | 导出含 `Matches` / `Exceptions` 工作表及 SHA-256 的 Excel 底稿 |
| `ap_tolerance_match` | R0 只读 | 按 bps 容差试算匹配结果，不修改已存数据 |
| `ap_duplicate_check` | R0 只读 | 核查重复或疑似重复发票 |

## 安全边界与权限

- **纯本地零联网（Plugin Local-Only）**：无外网请求、无模型调用、不上传任何财务数据。
- **端到端边界**：工具返回值会进入宿主 LLM 上下文（`Egress: Unknown (Host-Managed)`），真实单据核对前请确认宿主机模型策略。
- **读写隔离**：源 CSV/XML 严格只读；所有状态与导出仅写入 `$DSH_HOME/storages/dsh-ap-three-way`。

## 兼容环境

- DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（适配 `0.4.1-alpha.1` PTC 默认模式）
- Node.js `^24.22.3 || >=26.13.1` · Apache-2.0
