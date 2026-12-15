<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-ap-three-way/main/docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png" width="100%" alt="dsh-ap-three-way 真实工具结果卡片：DeepSeek Harness Web UI 中 ap_import / ap_match / ap_export 工具调用展开后的输入参数与真实输出">
</picture>

<sub>真实截图（2026-12-13，DSH <code>dsh-v0.3.0-rc.1</code>）：DeepSeek Harness Web UI 对 <code>ap_import / ap_match / ap_export</code> 工具结果的真实渲染——会话由本插件的真实工具输出构造为 fixture，再由宿主读取与渲染，不是示意图。</sub>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-ap-three-way/main/docs/assets/dsh-ap-three-way-flow-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-ap-three-way/main/docs/assets/dsh-ap-three-way-flow-light.svg" width="100%" alt="dsh-ap-three-way 数据流：发票/PO/GRN 的 CSV 与发票 XML → ap_import 导入本地存储域 → ap_match 三单匹配（1% 价格容差）→ ap_export 导出 Matches/Exceptions 底稿；ap_tolerance_match 与 ap_duplicate_check 只读">
</picture>

# dsh-ap-three-way

当前版本 `0.2.11`。

**把发票、采购单、收货单逐行对上——能过账的放行，例外连同原因写进底稿。**

面向 DeepSeek Harness 的纯本地 AP 三单匹配插件：CSV/XML 导入、默认 1% 价格容差、可按 bps 调整的容差策略与重复行检测，全程不联网、不调用模型。

最近一次核验：DeepSeek Harness `dsh-v0.3.0-rc.1`（2026-12-12）。

[安装](#三步上手) · [配置](#配置) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#兼容性)
[![npm](https://img.shields.io/npm/v/dsh-ap-three-way?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-ap-three-way)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-ap-three-way/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-ap-three-way/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#兼容性)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-ap-three-way?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-ap-three-way/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-ap-three-way?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-ap-three-way)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-ap-three-way?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-ap-three-way?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-ap-three-way)

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

</div>

<sub>社区插件，与 DeepSeek 官方无关。唯一仓库：<https://github.com/PerryLink/dsh-ap-three-way>（Gitee 为镜像）。状态：alpha · 仅用公开/合成数据验证 · 非 GA——不含客户数据或客户证据，不作生产可用声明。</sub>

## 它是什么

应付会计的三单匹配：把发票行逐行对上采购单（PO）与收货单（GRN），单价默认按 1% 容差放行，数量超过收货、PO 缺失、收货缺失都计为例外；匹配结果与例外原因落进本地存储域，一条命令导出两表 xlsx 底稿（Matches / Exceptions）。全部计算在本机完成——不联网、不调用模型、不上传；输入由会话读取后作为参数传给工具，原文件不动。

- **适合**：几十到几百行的发票、采购单、收货单 CSV；需要按容差给出「可过账 / 例外」清单并留底稿的应付对账。
- **不适合**：需要自动过账、修改供应商主数据或替代审批的场景；本包只做本地匹配，不改任何单据。

## 三步上手

1. **安装**（三选一）：

   ```sh
   # npm 通道（推荐，已发布版本）
   dsh plugin --profile <profile> add dsh-ap-three-way
   # git 通道（最新 main；等价于 git+https://github.com/PerryLink/dsh-ap-three-way.git）
   dsh plugin --profile <profile> add github:PerryLink/dsh-ap-three-way
   # tarball 通道：本仓库 pnpm pack 后
   dsh plugin --profile <profile> add ./dsh-ap-three-way-<version>.tgz
   ```

2. **最小配置**（安装命令已自动应用 bundle patch；手写 profile 时照抄这一行即可）：

   ```yaml
   - insert:
       - id: dsh-ap-three-way
         name: dsh-ap-three-way
   ```

   本插件没有任何插件级配置键；容差策略在调用工具时以参数传入，见「配置」。

3. **验证已生效**：

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-ap-three-way
   ```

   仓库自带合成样例，直接跑一次看全链路（应在结尾输出 `quickstart ok`）：

   ```sh
   node samples/quickstart/run.mjs
   ```

   在会话里也可以直接说：

   > 帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。

**卸载**：`dsh plugin --profile <profile> remove dsh-ap-three-way`（或从 profile patch 删掉该行）。

<details>
<summary>从 DSH Desktop 市场安装</summary>

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

</details>

## 核心能力

- **三单匹配** —— `ap_match` 把每张发票行对上 PO 与 GRN：单价默认 1% 容差，数量超过收货即例外；matched / exception 连同原因写入本地存储域。
- **可配置容差重算** —— `ap_tolerance_match` 以 bps（万分之一）为单位独立设置价格、数量、金额容差；只读重算，不覆盖已存匹配。
- **重复发票行检测** —— `ap_duplicate_check` 在匹配前按供应商（大小写与空格不敏感）、PO 行、数量与金额找出重复行；只读。
- **例外底稿导出** —— `ap_export` 把 Matches / Exceptions 两张工作表写成 `exports/ap-<时间戳>.xlsx`，返回路径与 sha256。
- **发票 XML 导入** —— `ap_import_invoice_xml` 解析本地通用发票 XML（根节点 `<Invoice>`，含 `Seller/Name` 与 `Items/Item`）。
- **纯本地** —— 源码中没有 HTTP / DNS / WebSocket 调用；不连接 ERP / 供应商系统，不上传数据。

### 工具面

工具名是稳定 API（0.1.0 起有兼容承诺，破坏性变更需 minor 版本）；写文件的工具标 **R1（本地写）**，只读工具标 **R0**。

0.2.1 起工具名改用下划线（如 `ap_import`）：provider 对 `tools[].name` 校验 `^[a-zA-Z0-9_-]+$`，点号会让整个 `tools` 数组被拒；旧点号名不再注册，请按下表迁移。

| 工具 | 用途 | 风险 |
|---|---|---|
| `ap_import` | 导入发票、PO 和 GRN 行（CSV 文本作为参数传入）；默认跳过已存在的发票/PO/GRN 行并计入 `skipped`；显式 `on_conflict: "replace"` 才覆盖 | R1 本地写 |
| `ap_import_invoice_xml` | 从本地通用发票 XML 导入发票行，可带 PO 引用 | R1 本地写 |
| `ap_match` | 三单匹配：默认 1% 单价容差，数量超收货即例外；写入匹配与例外 | R1 本地写 |
| `ap_export` | 导出 Matches / Exceptions 两表 xlsx 底稿 | R1 本地写 |
| `ap_tolerance_match` | 按可配置容差（bps）重算三单匹配；只读，不覆盖已存匹配 | R0 只读 |
| `ap_duplicate_check` | 匹配前检测重复发票行 | R0 只读 |

### 输入与输出

输入：

- 发票 CSV：UTF-8，表头 `supplier,invoice_no,po_no,line_no,qty,unit_price,amount`（`invoice_no` 可省略）。
- 采购单 CSV：`po_no,line_no,qty,unit_price,amount`；收货单 CSV：`po_no,line_no,qty`。
- 发票 XML：根节点 `<Invoice>`，含 `Seller/Name` 与 `Items/Item`（`Quantity` / `UnitPrice` / `Amount`）。
- 金额最多两位小数；建议单个文件 ≤5 MB。自带样例在 `samples/quickstart/input/`（合成数据，远小于 500 KB）。

输出：

- 终端摘要：可过账几行、例外几行，默认价格容差 1%。
- 底稿：`$DSH_HOME/storages/dsh-ap-three-way/exports/ap-<时间戳>.xlsx`，工作表 `Matches` / `Exceptions`，附 sha256。
- 原文件不会被修改。

### 示例

快速开始样例（合成数据，随包发布）：

```sh
node samples/quickstart/run.mjs        # 人类可读输出，结尾应为 quickstart ok
node samples/quickstart/run.mjs --json # 规范化结果，即金标 expected/result.json 的来源
```

![dsh-ap-three-way quickstart 真实运行输出](https://raw.githubusercontent.com/PerryLink/dsh-ap-three-way/main/docs/assets/quickstart.png)

*合成样例 → 金标 `samples/quickstart/expected/result.json`；命令与输出哈希见 `screenshots.json`（2026-11-02 真实运行）。*

![dsh-ap-three-way quickstart 真实运行输出](https://raw.githubusercontent.com/PerryLink/dsh-ap-three-way/main/docs/assets/dsh-ap-three-way-demo.gif)

*示意动图（Illustrative mockup）：由本仓库真实命令输出渲染的示意帧，不是真实截图。*

公开 fixture 验收：输入 [`fixtures/public/mit/invoice-github-sample.xml`](https://github.com/PerryLink/dsh-ap-three-way/blob/main/fixtures/public/mit/invoice-github-sample.xml)（公开 MIT 样本），重跑 `node scripts/acceptance.mjs`，明细见 `ACCEPTANCE.csv`：

| req_id | metric | threshold | actual | pass | source | counted |
|---|---|---|---|---|---|---|
| SKU-05-A01 | 发票行解析 | 20/20 | 20 | true | public/synthetic | false |
| PS1-QS01 | quickstart 样例与金标一致 | 1/1 | 1 | true | synthetic/quickstart | true |

*SKU 行是公开/合成 fixture 检查（`counted=false`）；PS1-QS01 是随包样例的本地复现（`counted=true`）。均非客户运行，没有虚构输出。*

## 配置

本插件没有 Schemastery `Config` 配置键——`cordis.patch.yml` 只 `insert` 一行（见「三步上手」），没有可覆盖的插件级配置项。容差策略在调用 `ap_tolerance_match` 时以参数传入：

| 参数 | 默认值 | 含义 |
|---|---|---|
| `price_bps` | `100` | 单价容差，单位万分之一（100 = 1%）；0–10000 的整数 |
| `qty_bps` | `0` | 数量容差（相对收货数量）；默认 0，数量超收货即例外 |
| `amount_bps` | `0` | 金额容差；默认 0，不启用金额维度 |
| `min_price_cents` | `1` | 单价容差下限（分），防止小额行被过严判定 |

越界参数（非整数、负数、大于 10000）在调用时响亮失败，报错形如 `容差参数 price_bps 超出范围（E_AP_POLICY）｜下一步：把 price_bps 设为 0–10000 的整数`。`ap_match` 固定使用默认 1% 单价容差与「数量不超收货」，只有 `ap_tolerance_match` 接受这四个参数。

## FAQ

<details>
<summary>数据到底存在哪？原文件会被改吗？</summary>

匹配状态（发票、PO、GRN、匹配结果）只写本地存储域 `$DSH_HOME/storages/dsh-ap-three-way`；导出的底稿写在其 `exports/` 子目录。输入 CSV / XML 由会话读取后作为参数传给工具——原文件不会被修改，也没有任何数据被上传。

</details>

<details>
<summary>装不上怎么办？</summary>

确认 DSH `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0`、Node `>=24.9.0 <25`，并用全新的 `DSH_HOME` 重试；完整步骤见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

</details>

<details>
<summary>价格在 1% 以内，为什么还是例外？</summary>

默认容差只放宽「单价」，数量超过收货单（`qty_over_grn`）仍然算例外；PO 缺失（`po_missing`）、收货缺失（`grn_missing`）同理。需要放宽时用 `ap_tolerance_match` 显式传 `price_bps` / `qty_bps` / `amount_bps` 调容差，并保留策略参数备查。

</details>

<details>
<summary>能处理我的真实发票吗？</summary>

可以本地运行，但本包是 alpha、只用公开/合成数据验证，不构成审计或付款结论；使用真实数据前请脱敏，并保留复核人。

</details>

<details>
<summary>会联网或上传数据吗？</summary>

不会。工具、样例和导出都在本机完成；源码中没有 HTTP / DNS / WebSocket 调用。

</details>

## 安全边界

- **不联网、不调用模型。** 除非工具明确说明，否则没有模型或网络调用；输入和输出都留在本地。
- **原文件不被修改。** 写操作只落在 `$DSH_HOME/storages/dsh-ap-three-way`（匹配状态与 `exports/*.xlsx`）。
- **导出路径穿越防护。** 导出文件名经 safe-path 守卫；发票 id 取内容哈希；PO / GRN 做表头校验；重复导入默认幂等跳过已存在的发票/PO/GRN；确需覆盖旧 PO/GRN 时显式传 `on_conflict: "replace"`。
- **错误格式统一、失败响亮。** 报错统一为 `<一句人话>（E_XXX）｜下一步：<动作>`；完整报错与堆栈只写日志，不打印内部路径。三类常见错误（金额读不懂 `E_AP_CSV_INVALID`、CSV 缺列 `E_AP_CSV_INVALID`、容差越界 `E_AP_POLICY`）的症状 / 原因 / 动作见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## 权限与数据

- **读**：你指定的发票 / 采购单 / 收货单 CSV 与发票 XML（由会话读取后作为参数传入）；不读其他目录。
- **写**：`$DSH_HOME/storages/dsh-ap-three-way`（匹配状态与 `exports/*.xlsx`）；不改原文件。
- **联网**：否（源码中没有 HTTP / DNS / WebSocket 调用）。
- **外部系统**：无（不连接 ERP / 供应商系统，不上传数据）。
- **数据边界**：仅公开/合成样例验证；不含客户数据或客户证据。

## 已知限制

- **仅公开/合成数据验证。** 所有验收行都来自公开或合成 fixture（`ACCEPTANCE.csv` 中 SKU 行 `counted=false`，PS1-QS01 为样例本地复现 `counted=true`）；不含客户数据或客户证据。
- **alpha / partial / not counted / 非 GA。** 不作生产可用声明，不构成审计或付款结论。
- **只做匹配，不做入账。** 不自动过账、不修改供应商主数据、不替代审批；本包只做本地匹配，不改任何单据。
- **输入格式约束。** 金额最多两位小数；建议单个文件 ≤5 MB；CSV 表头必须逐字匹配（缺列报 `E_AP_CSV_INVALID`）。
- **`on_conflict: "replace"` 为原地覆盖。** 被替换的发票/PO/GRN 行不保留历史版本；如需审计追溯，请先导出或另存旧状态。
- **每个工具的精确边界**见「核心能力」的工具表与 `ACCEPTANCE.csv`。

## 兼容性

| 维度 | 状态 |
|---|---|
| Harness | DeepSeek Harness `>=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0`（`package.json` 的 `engines.dsh`） |
| Node | `>=24.9.0 <25`（`.nvmrc`：24） |
| 平台 | 任何 DSH 可运行处；仅本地文件 |
| 数据 | 不联网、不调用模型、不上传 |

## 生态与质量

- [Gitee 镜像](https://gitee.com/perrylink/dsh-ap-three-way)（同步镜像，以 GitHub 为准）
- [dshfind 插件页](https://dshfind.com/plugins/PerryLink/dsh-ap-three-way)（安装量与排名）
- [DSH Market](https://dsh.market/)（已上架）
- **1024 商店渠道**：先 `npm i -g dsh1024`，再 `dsh1024 plugin --profile <profile> add dsh-ap-three-way`（计入 [deepseek1024.com](https://deepseek1024.com) 安装排行）
- [领域索引](https://perrylink.github.io/dsh-plugins/) · [Checker 家族](https://perrylink.github.io/zh/checkers/) · [场景文章](https://perrylink.github.io/dsh-plugins/articles/finops-suite.html)

### 相关项目与核查器

兄弟包与家族索引：[dsh-einvoice](https://github.com/PerryLink/dsh-einvoice) · [dsh-bankrec](https://github.com/PerryLink/dsh-bankrec) · [dsh-travel-recon](https://github.com/PerryLink/dsh-travel-recon) · [dsh-finops-suite](https://github.com/PerryLink/dsh-finops-suite)

每个核查器都是独立包、各有自己的规则包与版本，按需安装：

| 包 | 为何相关 |
|---|---|
| [`dsh-invoice-ledger`](https://github.com/PerryLink/dsh-invoice-ledger) | 三单匹配之前或之后做发票侧的重复与算术检查 |
| [`dsh-excel-reconcile`](https://github.com/PerryLink/dsh-excel-reconcile) | PO/GRN 以平表到达时的两表对齐兜底 |

## 开发

```sh
pnpm install --frozen-lockfile                            # node >=24.9.0 <25
pnpm build && pnpm lint && pnpm typecheck && pnpm test    # tsc 构建 + lint + 27 个 node --test 用例
pnpm gate:sku05                                           # 验收门禁（ACCEPTANCE.csv）
node scripts/acceptance.mjs                               # 重跑公开/合成验收
node samples/quickstart/run.mjs                           # 合成样例，应输出 quickstart ok
```

当前版本 `0.2.11`（与 `package.json` 一致）。测试：`node --test test/*.test.mjs` 全绿（11 个测试文件、27 个用例；`pnpm test` 已内置构建步骤）。配图由 [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) 程序化生成（Python；SVG 流程图深浅双版、五语共用），可重复执行：`python scripts/gen-readme-assets.py`。hero 已换成真实工具结果卡片截图 `docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png`（DSH dsh-v0.3.0-rc.1 Web UI 对真实工具输出的渲染）；程序化生成的旧 hero 横幅、流程图与演示图仍保留在 `docs/assets/` 供外链。

Topics：`deepseek-harness`, `dsh`, `dsh-plugin`, `ap`, `three-way-match`, `finance`, `perrylink`, `invoice`

## 家族与致谢

本项目是 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族成员（全部 Apache-2.0）。如果这个插件帮到了你，**给个 star**——它不解锁任何功能，但会让下一个人更容易找到它。

- [@PerryLink](https://github.com/PerryLink) —— 创建者与维护者：三单匹配引擎与容差策略、六个 `ap.*` 工具、quickstart 样例与验收套件、五语文档。

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[LICENSE](LICENSE)（Apache License 2.0）© 2026 dsh-ap-three-way contributors；另见 `NOTICE` 与 `THIRD-PARTY-NOTICES`。

<p align="center"><sub>Apache-2.0 · 社区插件，与 DeepSeek 无关。</sub></p>
