// Node 版本寫在兩處：package.json 的 devEngines.runtime（本機 pnpm 依它下載）與 .node-version（Cloudflare Workers Builds 只讀這個）。
// 兩邊不一致時建置失敗：曾因 Workers Builds 用預設的 Node 24 跑、npx 檢查 devEngines 不合而中止部署。
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const declared = pkg.devEngines?.runtime?.version;
const pinned = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim();

if (!declared) {
  console.error('package.json 沒有 devEngines.runtime.version');
  process.exit(1);
}
if (declared !== pinned) {
  console.error(`Node 版本不一致：devEngines.runtime 是 ${declared}，.node-version 是 ${pinned}。改成同一版。`);
  process.exit(1);
}
console.log(`Node 版本一致：${declared}（執行中 ${process.versions.node}）`);
