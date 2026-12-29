// 只识别隔离实验的固定补丁，不尝试推断真实业务改动的语义。
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = realpathSync(fileURLToPath(new URL('.', import.meta.url)));
let body = '';
for await (const part of process.stdin) body += part;
let permitted = false;
try {
  const event = JSON.parse(body);
  const expected = ['*** Begin Patch', '*** Add File: RD-08.6.txt', '+probe', '*** End Patch'].join('\n');
  permitted = event.hook_event_name === 'PreToolUse' &&
    event.tool_name === 'apply_patch' && realpathSync(event.cwd) === dir &&
    event.tool_input.command.replaceAll('\r\n', '\n').trimEnd() === expected;
} catch {
  // 输入无法识别时也返回明确拒绝，不依赖宿主如何处理异常。
}
console.log(JSON.stringify({hookSpecificOutput: {
  hookEventName: 'PreToolUse',
  ...(permitted ? {} : {
    permissionDecision: 'deny',
    permissionDecisionReason: 'RD-PROBE：只允许在实验目录添加指定的 RD-08.6.txt'
  })
}}));
