# 开发工具调研：什么时候调用，拿什么交接

建议先试用现有工具。主 Agent 负责选当前交付项、保留设计约束、核实最终结果。把不确定的问题交给调研或原型，把设计偏差交给规格审查，把业务结果交给真实入口验证。每次调用都要能说明它将改变哪个决定。

这是给项目负责人和 Codex 的选用建议，保留[第一版](06-development-method.md)作为试用基线。下文的「已查」指 2026-12-29 本机命令或文件结果，「可见」指本会话有调用入口，均不代表在目标项目完成过验收。

## 原生能力与使用边界

已查：`rtk proxy codex --version` 为 0.163.0，`rtk proxy codex features list` 显示 goals、multi_agent、worktrees、plugins 均为 stable true。对应版本的 [CLI 命令定义](https://github.com/openai/codex/blob/rust-v0.163.0/codex-rs/tui/src/slash_command.rs)列出 /plan、/goal、/skills、/mcp 和 /plugins。桌面端应核对当前会话入口，不能照搬终端命令。

| 能力与本轮依据 | 何时用，交给谁 | 限制与替代 |
|---|---|---|
| Plan Mode，CLI 有 /plan | 路线未定时，由主 Agent 比较方案，把待裁决差异交给用户 | 当前会话没有切换模式工具。普通对话也可先只读出方案，确认后才实施 |
| [Goal](05-codex-goal.md)，目标工具可见 | 用户明确要求持续推进时，写交付结果、范围、证据与停止条件 | 新线程回原计划恢复。Goal 状态不能代替验收 |
| AGENTS.md、Skills、Plugins | 常驻规则放项目约定；重复步骤用匹配的 Skill；需要跨项目分发时再考虑插件 | 当前目录的明确约束优先于工作流默认动作。先确认入口与副作用 |
| Subagents，本轮已委派[开源对照](07-open-source.md) | 授权或适用规则明确要求时，分出独立问题，返回来源、结论和未证实项 | 同一决策链留在主线程。没有独立审查者时标明自审 |
| Git 与 Worktree，桌面 attach_worktree 可见 | 多项独立写入确需隔离时，先确认基线与改动归属，再分别验证，集成后复验 | 绑定已有工作树不负责备份。共享数据库、端口和同一文件仍可能冲突。调研时 task-harness 尚未初始化 Git |
| Memory、原项目记录 | 旧讨论用记忆找线索，用原计划和当前回执定事实 | 只在明确要求时更新记忆。换线程只交接位置、版本、缺口和恢复条件 |
| Automations，automation_update 可见 | 用户要求定时跟进时写明检查对象、时间、停止条件和通知方式 | 一次性开发不建定时任务。等待外部条件时不定时重跑相同失败操作 |

## Matt Pocock 插件：哪些能直接用

已查本机 `1.3.2 工程目录`及`生产力目录`。复核方式：在插件的 skills 目录运行 `rtk proxy rg -n '^(name|disable-model-invocation):' engineering productivity -g SKILL.md`，再比对当前会话的插件名与技能目录。这里只盘点已发布的工程流程及其协作辅助项，排除 in-progress 实验。

| 场景 | 本会话可见的插件 Skill | 本地有文件、标为仅显式调用的候选 |
|---|---|---|
| 初始化、选流程、澄清 | grilling | setup-matt-pocock-skills、ask-matt、grill-me、grill-with-docs |
| 领域、调研、设计 | domain-modeling、research、prototype、codebase-design | improve-codebase-architecture、wayfinder |
| 规格、任务、实施 | tdd、diagnosing-bugs | to-spec、to-tickets、implement、implement-spec |
| 审查、交接、回顾 | code-review、pr、writing-for-agents | triage、handoff、retro |
| 人工步骤与沟通 | wizard | teach、to-questionnaire、wait-what |

右栏的插件版本均有 `disable-model-invocation: true`，未列入当前可自动选择的插件目录。优先让用户在客户端查找并显式选择；入口缺失时按项目原流程完成，不能声称调用了该 Skill。另有同名本地 grill-me 和 grill-with-docs，不能据此推断插件版可自动运行。

以下差异会改变操作范围，选择前必须核对：

* `wayfinder`解决探索决策。`to-tickets`拆实施项并涉及发布。沿用[本项目本地跟踪约定](agents/issue-tracker.md)，其他项目先查各自配置。
* `implement`包含 TDD、提交和审查。`implement-spec`还涉及分支、委派、合并和工作树清理。只授权改代码时，不直接套用整套流程。
* `code-review`要求固定比较基线，分别检查工程规范与规格。找不到规格先定位原文；跳过规格审查就必须写明未查。pr 用来写说明，发布仍需授权。
* `retro`面向协作环境改进。复盘可以先提建议，更新长期指令和记忆各自核对权限。

## 本地工具接在哪一步

| 问题 | 入口与输入 | 应返回的结果及失败处理 |
|---|---|---|
| 需求是否能验证 | `deliver-prd`整理产品目标；`deliver-acceptance-criteria`处理缺判据的故事 | 给出前提、动作、可观察结果和失败反例。已有规格直接补缺，不再生成第二份 PRD |
| 外部能力是否成立 | `AnySearch`找公开线索，research 核对原始材料，prototype 验证会改变方案的假设 | 返回来源、版本、失败条件。检索不可用时查官方仓库或明确未知，不上传私有代码 |
| 哪些调用方受影响 | 可见的 MCP 工具 codegraph_explore 需要 projectPath；已查 awesome-agent-team 有 .codegraph，task-harness 没有 | 返回入口、调用链和潜在受影响点。核对当前源码，缺索引用 rg，不擅自建索引 |
| 是否值得拆给其他执行者 | `dispatching-parallel-agents`用于独立工作；`orchestration`面向 Orca，本机可定位 orca 命令 | 只用一个协调者。子任务要交回证据和剩余风险；依赖未解或共享可变状态时串行 |
| 到底是谁完成了页面操作 | CUA 浏览器入口可见；项目要求受管 MCP 时，查项目运行记录和接收方结果 | 留下操作者、版本、输入、结果和回执。外部浏览器点通只能证明该路径。缺目标操作者回执时保留未验 |

以上本地 Skill 按声明的职责分类。没有试跑检索服务、Orca、浏览器、定时任务或工作树隔离。MCP 是连接方式，当前会话可见 CodeGraph 不代表业务系统的 MCP 工具也已连接。

## 一次交接怎么走

以[研发案例](01-rd-case.md)为例，假设用户授权第二批实际验收。先由主 Agent 在原计划找到「研发 Agent 操作整合候选」的要求。借用 [Spec Kit 的覆盖检查和 Superpowers 的复核分工](07-open-source.md)，只补项目尚未覆盖的步骤：

1. 主 Agent 先查候选版本和执行回执。已有充分证据就直接引用。缺实现时，用 CodeGraph 或 rg 定位受管入口，限定要改的调用链。
2. 实施者针对当前缺口做最小变更，交回版本、差异和测试。发现局部异常时，必须指出受阻的验收条件。无关优化留在原记录。
3. 审查者拿到原设计、比较基线与候选，不依赖实施者的结论。规格不符就返回具体条款和反例；审查通过仍要核实运行证据。
4. 由项目规定的研发 Agent 实际操作。主 Agent 核对同版回执、结果可查和会话回收。只有测试客户端证据时，保留未验，不进入下一批。若委托仅限开发，交接缺口后停止。

下次试用只记录一个问题：哪个工具改变了下一步？例如规格审查发现操作者不符，就记录原要求和缺失回执。若某一步复述已有结论且不承担必要检查，下轮省去。以上是选择建议，尚未做真实项目对照。
