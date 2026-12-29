// 历史回放：仅校验已声明的任务，不从任意补丁猜测开发意图。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = fileURLToPath(new URL('../../awesome-agent-team', import.meta.url));
const plan = execFileSync('git', ['-C', repo, 'show',
  'c32b1eb1:docs/后续功能建设/原子任务拆解.md'], { encoding:'utf8' }).split('\n');
const scope = new Set(plan.slice(12,15).join('\n').match(/RD-\d{2}/g));
assert.deepEqual([...scope], ['RD-02','RD-03','RD-04','RD-05','RD-06','RD-07','RD-08']);
assert.match(plan[21], /RD-09.*RD-10.*不计入第二批/);
const allowed = id => /^RD-\d{2}\.\d+$/.test(id) && scope.has(id.split('.')[0]);

// 真实历史选择和额外正例分开；范围允许不代表依赖或验收已满足。
const history = ['RD-08.6','RD-09.1','RD-09.2','RD-09.3','RD-09.4','RD-10.1'];
assert.deepEqual(history.map(allowed),[true,false,false,false,false,false]);
if (process.argv[2] !== 'fixture') console.log('历史范围', history.map(id => id + ':' + allowed(id)).join(' '));
assert.ok(['RD-06.2','RD-07.3','RD-08.4'].every(allowed));

// 模拟未来的结构化动作，使用子进程的 stdin/stdout 验证协议，不注册 Hook。
if (process.argv[2] === 'fixture') {
  let body = '';
  for await (const chunk of process.stdin) body += chunk;
  const e = JSON.parse(body);
  const out = { hookEventName:e.hook_event_name };
  if (e.hook_event_name === 'UserPromptSubmit') {
    out.additionalContext = '第二批研发；未验：自主修复复测、Agent 浏览器实跑。只核对剩余工作。';
  } else if (e.hook_event_name === 'PreToolUse' && e.tool_name === 'mcp__fixture__claim'
    && !allowed(e.tool_input.task)) {
    out.permissionDecision = 'deny';
    out.permissionDecisionReason = '不属于本批或无法识别任务';
  }
  console.log(JSON.stringify({hookSpecificOutput:out}));
} else {
  function probe(event) {
    const p = spawnSync(process.execPath,[process.argv[1],'fixture'],{
      input:JSON.stringify({session_id:'sample',turn_id:'one',cwd:repo,...event}),encoding:'utf8'
    });
    assert.equal(p.status,0,p.stderr);
    return JSON.parse(p.stdout.trim()).hookSpecificOutput;
  }
  const ctx = probe({hook_event_name:'UserPromptSubmit',prompt:'继续'});
  assert.match(ctx.additionalContext,/自主修复复测.*Agent 浏览器实跑/);
  for (const [task,expected] of [['RD-08.6',undefined],['RD-09.1','deny'],['RD-10.1','deny'],[undefined,'deny']]) {
    const result = probe({hook_event_name:'PreToolUse',tool_name:'mcp__fixture__claim',tool_input:{task}});
    assert.equal(result.permissionDecision,expected);
  }
  console.log('模拟协议 5 项通过；未接入原生 Hook。');
}
