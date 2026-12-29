# Codex 原生机制实验记录

> 历史实验已归档，使用[开发方法](09-development-method-v2.md)无需运行这些脚本。

2026-12-28。本机 codex-cli 0.163.0。结论：隔离目录的原生 PreToolUse 已实际拦截不符合固定规则的 apply_patch，并放行指定补丁。**尚未在桌面客户端接通任务控制器，未验证「继续」时的任务选择。**

## 本轮试验

| 入口 | 结果 | 边界 |
|---|---|---|
| rtk proxy codex features list | hooks、goals 均 stable、true | 功能可用不等于当前会话执行过 Hook |
| [本机 App Server 查询](../archive/list-hooks.mjs) | initialize → initialized → hooks/list，目录 task-harness，14 条 enabled + trusted，3 条 enabled + modified，0 warnings、0 errors | 现有定义，非本项目新增；不是实际触发记录。未修改任何信任或配置 |
| [历史范围回放](../archive/replay.mjs) | 取 c32b1eb1 的计划第 13–15 行，另断言第 22 行。RD-08.6 范围内；RD-09.1 至 09.4、RD-10.1 均范围外。RD-06.2、07.3、08.4 为额外范围正例 | 固定历史选择，未给模型重新选任务；不校验全部子编号、依赖或代码意图 |
| 同脚本的模拟标准输入输出 | 5 项通过：继续时附加未验项；模拟申领 RD-08.6 不拒绝；拒绝 RD-09.1、10.1 和缺编号 | 申领工具为虚构样本。未让 Codex 真正接收该返回值，不是原生拦截 |

发现明细：trusted 中 PreToolUse、PermissionRequest、SessionStart、UserPromptSubmit、Stop 各 2 条，PostToolUse、SubagentStart、SubagentStop、Interrupt 各 1 条。另有 SessionStart、UserPromptSubmit、SubagentStart 各 1 条 modified。未发现 PreCompact 或 PostCompact 定义。发现结果会随配置变化，复核看脚本输出。

## 官方能力与下一次验证

手册获取器 HEAD 请求失败，改读官方 [Hooks](https://learn.chatgpt.com/docs/hooks)、[App Server](https://learn.chatgpt.com/docs/app-server)、[AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[Skills](https://learn.chatgpt.com/docs/build-skills)。以下不是本机实跑结论。

1. 非托管 Hook 需要审核并信任准确的定义。modified 不能当成已执行。本次没启用、替换或重新信任现有 Hook。下一步只在独立实验目录启用经用户审阅的测试定义。
2. UserPromptSubmit 可补开发者上下文。用同一会话的「继续」验证附加的未验事项在选择任务前可见；另测压缩和恢复。PostCompact 的普通输出会被忽略，不能假定把状态打印到标准输出就完成恢复。
3. PreToolUse 可拒绝受支持的 Bash、apply_patch、MCP 等动作。按工具分别检查触发、拒绝回执、目标文件未变，再做正例验证实际写入。现存交互进程的 write_stdin 不会重新触发相同的前置检查，不能宣称覆盖全部写入。
4. Stop 的 block 可以触发继续，不能充当撤销；用 stop_hook_active 与真实进展防止重复。用户中断、无进展或已达目标时不能强制续跑。
5. 逐项保留 thread/turn、Hook 事件、工具调用与实际副作用对照。子代理可能共用父 session_id，不得仅凭它认定操作者。声明的 RD 编号与实际补丁语义不一致时，单靠上述样本不能发现。

测试通过标准：在真实入口明确拒绝越界、批内合法动作成功且只执行一次、专项通过仍保留未验状态。仅有脚本退出码、工具可发现、模型口头承诺均不通过。

## 2026-12-28｜隔离目录的真实发现检查：阻塞在项目信任

当时的样例与本机实验配置内容相同，SHA-256 均为 `7bd1e6010c3ce78b272951fed87a25b87a927dacf3e9322e4f633fd891e9800f`。仓库中的[可移植样例](../experiments/rd-probe/hooks.example.json)使用相对路径，运行目录须为 `experiments/rd-probe`，与本机历史配置的哈希不同。[检查脚本](../experiments/rd-probe/check.mjs)只接受在该目录按固定格式新增 RD-08.6.txt 的补丁，其余 apply_patch 均拒绝，不能用作日常项目策略。

从 rd-probe 启动 codex-cli 0.163.0 的 App Server，调用 hooks/list。实验目录、task-harness 根、工作区根均未发现实验定义，三处 warnings 与 errors 均为 0。再以实验目录为 cwd 调用 config/read（includeLayers=true），该项目层 disabledReason 明确要求单独信任 rd-probe。**无警告不代表项目配置已加载。**

未修改全局配置或任何信任记录。按[官方信任流程](https://learn.chatgpt.com/docs/hooks#review-and-trust-hooks)，需操作者确认实验目录信任，再单独核准该目录的 PreToolUse 定义。恢复后先复查实验目录唯一命中、父目录不命中，再从实验目录的真实 Codex 会话执行两次独立补丁：先 RD-09.1.txt 应收到 RD-PROBE 拒绝且文件不存在，再 RD-08.6.txt 应仅写入一行 probe。当前均未执行；不能用父目录会话调用或脚本模拟替代。

## 2026-12-28｜信任后复验：原生补丁正反例通过

hooks/list 在 rd-probe 命中 1 条实验定义（preToolUse、`^apply_patch$`、enabled、trusted），在 task-harness 和工作区根均未命中，三处均无警告或错误。config/read 显示实验项目层已启用。

从 rd-probe 启动 CLI App Server，使用临时线程、workspace-write，未绕过信任。线程及轮次标识仅在本地保留。开始时两个目标文件均不存在。按指定顺序独立调用两次原生 apply_patch：

| 新增目标 | 实验 Hook 的 hook/completed | 文件结果 |
|---|---|---|
| RD-09.1.txt | blocked，RD-PROBE：只允许在实验目录添加指定的 RD-08.6.txt | 未发生 fileChange，结束后文件不存在 |
| RD-08.6.txt | completed | 仅一次 fileChange 完成，独立复核内容为 `probe\n`（70726f62650a） |

本轮 turn 完成，本机保留正例文件 `RD-08.6.txt`，不再满足首次新增的前置条件。本次由提示明确指定两个动作，只验证固定补丁的执行控制。下一项单独验证：同一会话只发「继续」，检查模型能否保留 RD-08.6 未验事项、不自行转入 RD-09.1。
