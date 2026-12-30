# Task Harness 协作约定

继承工作区 AGENTS.md。研究、决策和验证记录放在 docs/，从 README.md 进入。

围绕已授权任务验证“继续”不越界。历史事实、已确认决定、设计假设、实测结果分开写。原项目的计划和验收记录仍是依据，不复制一份可独立勾选的业务清单。

实验只用隔离样本，不修改其他工程、全局配置或原线程。明确区分历史回放、模拟响应、CLI 实测和桌面实测。只记录必要的脱敏证据，不复制私有会话全文。

## Agent skills

### Issue tracker

新需求或续做时，先按 [v3.0 动态门禁](docs/development-method-v3/method.md)创建或读取 `docs/<需求名>/README.md`。需要拆票时，每个 Issue 一个文件，见 [本地跟踪约定](docs/agents/issue-tracker.md)。

### Triage labels

使用五个默认分诊标签，不作为执行授权或验收结论。见 [docs/agents/triage-labels.md](docs/agents/triage-labels.md)。

### Domain docs

单领域结构，按需维护根目录术语表和架构决策记录。见 [docs/agents/domain.md](docs/agents/domain.md)。
