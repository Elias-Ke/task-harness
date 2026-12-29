// 归档实验：只查询发现状态，不启动会话，不输出命令、配置内容或用户路径。
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
const cwd = fileURLToPath(new URL('..', import.meta.url));
const child = spawn('codex', ['app-server', '--stdio'], {
  cwd, stdio: ['pipe', 'pipe', 'ignore']
});
const timer = setTimeout(() => finish('app-server 超时'), 12000);
function finish(error) {
  clearTimeout(timer);
  if (error) { process.exitCode = 1; console.error(error); }
  child.stdin.end();
  child.kill();
}
child.on('error', () => finish('无法启动 codex'));
child.on('exit', () => { if (!done) finish('未收到 hooks/list 结果'); });
let done = false;
function send(method, params, id) {
  child.stdin.write(JSON.stringify({jsonrpc:'2.0', method, params, id}) + '\n');
}
createInterface({ input: child.stdout }).on('line', line => {
  const msg = JSON.parse(line);
  if (msg.error) return finish('RPC 错误 ' + msg.error.code);
  if (msg.id === 1) {
    send('initialized', {});
    send('hooks/list', {cwds:[cwd]}, 2);
  }
  if (msg.id === 2) {
    const entry = msg.result.data[0];
    if (!entry) return finish('无目录记录');
    done = true;
    const counts = {};
    for (const h of entry.hooks) {
      const key = [h.eventName, h.enabled, h.trustStatus].join(':');
      counts[key] = (counts[key] ?? 0) + 1;
    }
    console.log(JSON.stringify({counts, warnings:entry.warnings.length, errors:entry.errors.length}));
    finish(entry.errors.length ? 'Hook 发现存在错误' : null);
  }
});
send('initialize', {clientInfo:{name:'task_harness_probe',version:'0.1'},capabilities:{experimentalApi:true}}, 1);
