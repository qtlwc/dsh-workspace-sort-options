# dsh-workspace-sort-options

[English](./README.en.md) | 中文

DeepSeek Harness (DSH) 插件：为 Web 侧边栏的工作区排序新增两个选项。

- **最后提示**：按各工作区中最后一条用户 prompt 的时间排序
- **最后响应**：按各工作区中最后一次助手响应的时间排序

每个工作区的优先级，取决于它在**当前过滤条件下可见的对话**中的最晚时间，新的在前。没有对应时间的工作区排在后面，“未分组”固定置底，并列时保持原顺序。

## 使用

打开侧边栏的“视图选项”菜单，在“最近更新”之后选择“最后提示”或“最后响应”。选择会保存在浏览器 `localStorage`，点击内置的“手动排序”/“最近更新”即可切回。

## 安装

要求 DSH `^0.3.0-rc.4 || ^0.4.0-rc.1`。在 DSH 中通过 `plugin_manager` 安装本目录（`link:` 方式），或将本仓库克隆到本地后安装并启用 `@local/dsh-workspace-sort-options`。

## 工作原理

DSH 内置的工作区列表不可整体替换，因此本插件做无侵入增强：

- **Host（`index.js`）**：提供需登录的 `GET /api/plugins/workspace-sort/timestamps`，汇总每个对话的 `lastPromptAt` / `lastResponseAt`（实时会话增量更新，历史会话增量读取并缓存）。
- **Client（`client.js`）**：向视图选项菜单插入两项，按与内置一致的过滤规则计算工作区顺序，并通过 CSS `order` 调整显示顺序。

## 已知限制

- 拖拽重排只更新底层顺序，需切回内置排序才可见。
- 工作区树只在同级之间按各自直接可见的对话排序，不向父级汇总。
- 与 `dsh-hide-empty-workspaces` 同用时，其“保留前 N 个”按原始顺序计算。
- 平铺（flat）视图下不生效。

## 许可

未指定。
