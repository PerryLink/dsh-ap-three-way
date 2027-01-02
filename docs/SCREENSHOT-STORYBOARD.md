# `dsh-ap-three-way` 截图分镜与资产清单

## 既有资产（已核验保留）

- `docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png` — DSH Web UI 真实工具结果卡片
- `docs/assets/quickstart.png` — 内置合成样例快速上手实拍输出
- `docs/assets/dsh-ap-three-way-flow-light.svg` — AP 三单匹配处理流程图
- `docs/social-preview.png` — 仓库社交预览图

## 推荐 3 图补拍分镜（1440×900，脱敏合成数据）

1. **图 1：三单导入与默认 1% 容差匹配**
   - 触发指令：「用自带样例做一次发票、采购单、收货单三单匹配，把通过项与例外项分别列出来。」
   - 画面重点：展示 `ap_import` + `ap_match` 汇总结果及超收货数量例外原因。
2. **图 2：基点（bps）容差只读试算与重复发票检查**
   - 触发指令：「在不改动已存数据的前提下，把 `price_bps` 调到 200 试算一次，并检查是否有重复发票。」
   - 画面重点：展示 `ap_tolerance_match`（R0 只读）与 `ap_duplicate_check` 返回明细。
3. **图 3：双工作表 Excel 底稿导出**
   - 触发指令：「导出含 `Matches` 与 `Exceptions` 工作表的 Excel 底稿并返回 SHA-256 校验值。」
   - 画面重点：展示 `ap_export` 输出路径、SHA-256 哈希与纯本地无外联提示。
