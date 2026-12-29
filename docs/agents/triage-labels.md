# Issue 分诊标签

技能中的分诊角色与本地 Issue 的 `Status:` 值同名。

| 标签 | 含义 |
|---|---|
| `needs-triage` | 待维护者判断如何处理 |
| `needs-info` | 等待提出者补充必要信息 |
| `ready-for-agent` | 规格已明确，适合由 Agent 自主实施 |
| `ready-for-human` | 需要人工实施 |
| `wontfix` | 决定不予处理 |

分诊只回答“应由谁处理、信息是否充分”。例如 `ready-for-agent` 不表示已获本批授权，也不表示依赖已满足。执行进度和验收结论分别依据实际运行记录及对应证据判断。
