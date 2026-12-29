# Task Harness

让 Codex 在用户说「继续」时，推进已授权且未完成的交付。当前是协作基础设施研究，不是商业项目，也没有接管任何开发会话。

**直接试用：[Codex 目标驱动开发方法 v2.0：混合协作](docs/09-development-method-v2.md)**。按需选择主 Agent 直接执行或授权委派。沿用原设计和验收记录，无需安装 Hook。

[第一版：目标与验收原则](docs/06-development-method.md)保留作对照。

## 案例与研究依据

1. [事故复盘：RD-08.6 之后发生了什么](docs/01-rd-case.md)
2. [已确认方案 C、职责与五阶段计划](docs/02-principles-and-plan.md)
3. [原生机制核查、实验结果与未验证边界](docs/03-codex-probes.md)
4. [不用 Hook 的协作方法：开源 Skill 对照](docs/04-no-hooks-research.md)
5. [Codex Goal：续跑、恢复与完成判定](docs/05-codex-goal.md)
6. [Superpowers 与 Spec Kit：任务覆盖和独立复核](docs/07-open-source.md)
7. [工具选用与交接：本机会话能力、显式调用和授权边界](docs/08-tool-selection.md)

## 本地复核

从 task-harness 仓库根目录执行。两个脚本都需要 Node.js。第一个需要 Codex CLI，第二个需要 Git 和相邻 awesome-agent-team 仓库里的历史对象 c32b1eb1。未安装 RTK 时去掉命令前缀 `rtk proxy`。

```sh
rtk proxy node experiments/list-hooks.mjs
rtk proxy node experiments/replay.mjs
```

第一个脚本启动短时本机 App Server，只读查询本目录可发现的 Hook 元数据；第二个脚本读历史计划、回放固定选择并测试模拟事件。两者都不启动模型任务、不改 Hook 信任设置、不写业务数据。不需要常驻服务或部署。不要把实验脚本直接注册为生产 Hook。
