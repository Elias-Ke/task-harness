# 从开源流程借什么：任务覆盖与独立复核

建议在[现行方法](06-development-method.md)的两个位置借用规则：规划时查漏项，交付时查证据缺口。沿用项目原计划和验收记录，不叠加两套执行流程。本文补充 [04 的单会话研究](04-no-hooks-research.md)，仅核对以下固定版本的上游指令，未安装、未实跑，成本为流程判断，未测耗时。

| 问题 | obra/superpowers · 子代理执行 | github/spec-kit · 核心命令 |
|---|---|---|
| 谁来做？ | [已有计划、任务大多独立时](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md#L38-L71)，逐项派实施者，实施者测试、提交、自审，再派审查者。紧耦合任务不走这条路径。 | [按故事拆分](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/tasks.md#L80-L88)，给每个故事独立测试条件。[实施命令](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/implement.md#L143-L169)按阶段和依赖执行，同文件串行；串行失败停止，并行失败保留成功项并报告。 |
| 谁证明完成？ | [审查者分别判断规格与质量](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/task-reviewer-prompt.md#L1-L6)，[同版测试沿用实施者报告](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md#L288-L289)。[差异看不出的跨任务要求](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/references/cannot-verify.md#L5-L10)由主控在标记完成前核实。独立读代码不等于独立运行。 | [分析覆盖率](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/analyze.md#L187-L207)统计有任务对应的需求；[实施收尾](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/implement.md#L171-L175)核对任务、规格、测试与计划。故事可单独测试，不表示另有验收人执行过。 |
| 照搬有什么代价？ | [每项实施和审查都开新上下文](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md#L52-L56)，小改动再加一轮相同审查会重复。[按角色选模型](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md#L144-L166)与本工作区由用户指定模型的规则冲突。 | [默认处理整份任务表](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/implement.md#L1-L6)并回写勾选。已有分批计划时再建一份表要同步两处，还可能越批。[配置了符合条件的强制扩展时](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/templates/commands/implement.md#L179-L201)还要求实际调用，须另核对动作权限。 |

## 用同一个缺口检验

以 [RD-08.6](01-rd-case.md) 为例，假设测试客户端专项已过，却没有研发 Agent 在整合候选上的操作回执：

- **规划时**：从原要求反查「谁在什么版本上操作」落在哪一项。只有客户端测试时，在原项指出缺失的执行方，不再抄一份清单。
- **交付时**：复核者指出差异和专项报告证明不了哪一步。主控核对同一候选的实际回执；授权包含业务验收才补跑，否则交接为「专项通过，研发 Agent 实操未验」。不因审查通过或任务已勾选转入下一批。

这是规则走读，不是 RD 验收结果。若原记录已能回答这两个问题，不新增文档或审查轮次。
