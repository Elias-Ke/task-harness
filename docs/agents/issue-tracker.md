# Issue 跟踪：本地 Markdown

在 task-harness 根目录下使用 `.scratch/<feature-slug>/`，每个功能单独建目录。技能要求发布时只写本地文件，不创建远程 Issue。读取时按指定路径或功能目录内的编号定位。

- 功能规格入口为 `spec.md`。需求、设计及研究原文保留在 `docs/`，规格引用原文，不复制另一份可独立更新的业务清单。
- 实施任务放在 `issues/<NN>-<slug>.md`，从 `01` 开始编号，一项一文件，不合并成总票。
- 在文件开头附近用 `Status:` 标明[分诊标签](triage-labels.md)，讨论按时间追加到末尾的 `## Comments`。

## 使用 wayfinder 时

探索工作使用 `.scratch/<effort>/map.md` 记录笔记、已有决策和待澄清问题。每个问题单独写入 `issues/NN-<slug>.md`，从 `01` 开始。探索子票与实施 Issue 分开，不混用状态。

- `Type:` 取 `research`、`prototype`、`grilling` 或 `task`。`Blocked by: 01, 02` 列前置编号，全部为 `resolved` 才解除依赖。
- 先按用户授权范围筛选，再从未解决、无阻塞、未认领的探索子票中按编号选择。开始前写入 `Status: claimed` 并保存。
- 解决后把答案追加到 `## Answer`，改为 `Status: resolved`，在地图的 `## Decisions so far` 下添加摘要及链接。问题解决不代表业务通过验收。
