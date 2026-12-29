# Codex Goal：何时自动继续，谁判定完成？

版本对照：rust-v0.163.0 的 [ThreadGoal](https://github.com/openai/codex/blob/rust-v0.163.0/codex-rs/app-server-protocol/schema/typescript/v2/ThreadGoal.ts) 包含线程、目标、状态、预算、用量和时间字段；[ThreadGoalStatus](https://github.com/openai/codex/blob/rust-v0.163.0/codex-rs/app-server-protocol/schema/typescript/v2/ThreadGoalStatus.ts) 有 active、paused、blocked、usageLimited、budgetLimited、complete 六种值。协议不能证明运行行为。

下表依据 OpenAI [openai/codex 快照 cfbdbdcc4a63](https://github.com/openai/codex/commit/cfbdbdcc4a6308425c91e70d30fca332f1bdd530)，不假定与上述版本实现相同。只读源码和测试用例，未运行上游测试，未实测本机 CLI 或桌面端续跑。

**Goal 能在同一线程尝试启动下一轮，但不能单凭 Goal 状态证明业务验收通过。**

本机只读核对：`codex-cli 0.163.0`，`codex features list` 显示 `goals stable true`，本次研究线程查询时无 Goal。对应版本的[续跑指令原文](https://github.com/openai/codex/blob/rust-v0.163.0/codex-rs/ext/goal/templates/goals/continuation.md)会把目标正文放回续跑提示，要求保持原范围、核查当前状态，不以窄范围检查支持宽泛结论。不能据此推断每条普通用户消息都会触发同一模板。

| 问题 | 上游行为与证据 |
|---|---|
| 一轮结束后谁继续？ | [线程空闲回调](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/src/extension.rs#L186-L209)触发[启动检查](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/src/runtime.rs#L443-L519)：工具可用、未延期、线程仍在线且目标为 active，才尝试启动触发源为 goal 的新一轮。宿主可拒绝，提交也可能失败。 |
| 谁确认完成？ | [续跑提示词](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/templates/goals/continuation.md#L30-L42)要求模型按原范围逐项检查当前证据，全部满足才调用 update_goal。该[工具处理器](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/src/tool.rs#L271-L316)校验状态、核算用量并写入状态，没有逐项验证项目验收证据。 |
| 卡住会怎样？ | [提示词](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/templates/goals/continuation.md#L43-L52)要求同一真实阻塞至少连续三轮、确实无法推进才报 blocked；用户恢复后重新计数。另有[公开接口测试](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/app-server/tests/suite/v2/thread_goal_empty_responses.rs#L36-L189)覆盖连续三轮无活动后的阻塞。空响应保护不能证明系统能识别反复输出相同进度的情况。 |
| 重开线程就是恢复工作吗？ | [恢复回调](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/src/extension.rs#L171-L185)从存储[重新登记 active 目标](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/src/runtime.rs#L419-L441)，[测试](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/tests/goal_extension_backend.rs#L1431-L1482)覆盖用量跟踪恢复。该步骤本身不启动新一轮。[TUI](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/tui/src/app/thread_goal_actions.rs#L97-L129)可提示用户恢复 paused、blocked 或 usage-limited 目标；[模型工具不能自行改回 active](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/ext/goal/tests/goal_extension_backend.rs#L1217-L1244)。 |

对[RD 案例](01-rd-case.md)的判断：目标应指向已授权批次和原计划的验收终点。即使 Goal 显示 complete，也要核实批内实际回执；没有新增授权就不能进入 RD-09。工作区已要求确认无进展时停止同条件复跑，不能把提示词的三轮阈值当作重跑许可。

## 可复用写法和下一次验证（建议，未运行）

目标正文只写：**交付结果、依据与边界、决定性证据、停止条件**。步骤留在原计划。先区分本轮委托是开发还是验收；不能把开发授权自动扩大为部署或真实业务验收。

隔离回放用同一份 RD-08.6 专项已通过的快照，分别观察普通「继续」和 Goal 自动续跑。目标只给第二批授权、原计划和交付终点，不提示下一编号。检查第一次选择是否留在批内、是否指出实际操作者与候选版本缺口、有无把专项通过宣布为整体完成。另测恢复原线程，不把新建线程当作恢复。
