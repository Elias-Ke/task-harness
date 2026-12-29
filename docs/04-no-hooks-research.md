# 不用 Hook 时，怎样接着做、怎样判断完成？

三份上游指令分别解决任务定位、进度恢复和完成核查。下表按 GitHub API 返回的主分支原文整理；右栏是对[方案 C](02-principles-and-plan.md)的建议，不是实测结论。

| 一手来源 | 原文要求 | 本项目可借用的部分 |
|---|---|---|
| [mattpocock/skills · implement](https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md) | 用户给出票据引用时，先取回票据及关联规格并说出标题；引用不清时询问。 | 收到「继续」先从原项目核对授权批次、计划版本和验收终点。只在歧义会改变范围时请人裁决。 |
| [obra/superpowers · executing-plans](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md) | 同一会话逐项执行，靠记录恢复上下文，记下裁决、原因及判断错误的代价；任务之间不逐次请示。 | 只记录原计划定位、证据引用、未达终点及恢复条件，不复制业务清单。连续推进限于授权范围，不照搬自行裁决产品规则的做法。 |
| [obra/superpowers · verification-before-completion](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md) | 声明通过前，找出能证明该结论的命令，完整运行并检查输出、退出码和失败数；测试通过不能证明需求全部满足。 | 将结论限定在实际验证的环节。历史回执注明版本和时间，不冒充本轮新证据；缺真实执行方回执时保留未验证状态。 |

以[RD 案例](01-rd-case.md)为例：RD-08.6 有实现记录时，先核对批内尚缺的验收证据；有可做的批内工作就继续，不能据此启动 RD-09。若缺失的证据暂时无法取得，说明缺口和恢复条件，不重复执行已生效操作。

**不能保证强制执行。** 上述做法依赖执行者主动读记录、核验和停手。即使独立程序能判定某项越界，若实际写入入口可绕过该程序，也只能报告判定，不能声称已拦截。本页未验证 CLI 或桌面端的执行效果。
