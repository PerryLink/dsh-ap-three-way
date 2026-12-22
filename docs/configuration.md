# dsh-ap-three-way 配置与工具参考

本文档汇总 `dsh-ap-three-way` 的挂载方式、六个 AP 三单匹配工具参数、容差规则与本地落盘路径。

## 1. Cordis 挂载配置

`dsh-ap-three-way` 无需额外 Config 键，`cordis.patch.yml` 仅挂载插件本体：

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## 2. 工具与风险分级

| 工具名 | 风险等级 | 说明 |
|---|---|---|
| `ap_import` | R1 本地写 | 导入本地发票、采购单（PO）与收货单（GRN）CSV 到插件存储 |
| `ap_import_invoice_xml` | R1 本地写 | 解析并导入发票 XML 文件 |
| `ap_match` | R1 本地写 | 执行三单匹配（默认价格容差 1%，超收货数量直接标为例外） |
| `ap_export` | R1 本地写 | 导出工作底稿 `exports/ap-<timestamp>.xlsx`（含 `Matches` 与 `Exceptions` 工作表及 SHA-256） |
| `ap_tolerance_match` | R0 只读 | 按基点（bps）容差重新试算匹配结果，不改动已落盘状态 |
| `ap_duplicate_check` | R0 只读 | 检查重复发票与疑似重复入账记录 |

## 3. 容差试算参数（`ap_tolerance_match`）

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `price_bps` | `number` | `100` | 单价容差（基点，100 bps = 1%） |
| `qty_bps` | `number` | `0` | 数量容差（基点，默认严格匹配） |
| `amount_bps` | `number` | `0` | 金额容差（基点，默认严格匹配） |
| `min_price_cents` | `number` | `1` | 参与容差比对的最小单价门槛（分） |

## 4. 存储路径与数据边界

- **本地存储根目录**：`$DSH_HOME/storages/dsh-ap-three-way`
- **导出工作底稿**：`$DSH_HOME/storages/dsh-ap-three-way/exports/ap-<timestamp>.xlsx`
- **只读原则**：用户输入的原始 CSV/XML 文件仅作只读解析，永不修改；全程无网络请求、无模型调用。
