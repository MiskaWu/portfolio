// 驗收 brief 第 8 節第 2 條：新增一個作品 md，首頁與詳細頁自動出現；刪除後消失。
// 流程：寫暫時作品檔 → build → 詳細頁存在、首頁連到它 → 刪檔 → build → 兩者都消失。
// 暫時檔不論成敗都會刪掉；跑完 dist 是「沒有暫時作品」的正常建置結果。
// 用法：node scripts/acceptance-add-work.mjs（會跑兩次 pnpm run build）；失敗結束碼 1。
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DIST, ROOT, scanHtml } from './lib/html.mjs';

const SLUG = 'zz-acceptance-test';
const TITLE = '驗收測試作品';
const WORK_FILE = path.join(ROOT, 'src', 'content', 'works', `${SLUG}.md`);
const DETAIL_PAGE = path.join(DIST, 'works', SLUG, 'index.html');
const HOME_PAGE = path.join(DIST, 'index.html');
const DETAIL_URL = `/works/${SLUG}/`;

// 只填必填欄位：同時驗證「最少的作品檔」也能建置、各元件不會因為缺選填欄位而壞掉。
const WORK_MD = `---
title: ${TITLE}
slug: ${SLUG}
kind: current
featured: false
order: 9999
status: in-progress
period: 2026/12 起
role: 驗收腳本
summary: scripts/acceptance-add-work.mjs 暫放的作品，跑完就刪。
---

這一頁只在驗收腳本執行期間存在。
`;

const removeWorkFile = () => rmSync(WORK_FILE, { force: true });
// 整個流程是同步的（spawnSync），中斷訊號會等流程跑完才處理；掛著處理函式，Node 就不會在建置途中
// 直接結束而留下暫時檔。終端機按 Ctrl+C 時建置子程序會先結束，流程走到 finally 刪檔。
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    removeWorkFile();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  });
}

let failed = false;
try {
  if (existsSync(WORK_FILE)) console.warn(`警告：${WORK_FILE} 已存在（上次沒清乾淨），覆寫後照常測試。`);

  step(`1/4 寫入暫時作品檔 src/content/works/${SLUG}.md`);
  writeFileSync(WORK_FILE, WORK_MD);

  step('2/4 建置（含暫時作品）');
  build();
  expect(existsSync(DETAIL_PAGE), `詳細頁 dist/works/${SLUG}/index.html 有產生`);
  expect(detailHasTitle(), `詳細頁看得到作品名「${TITLE}」`);
  expect(homeLinksToDetail(), `首頁 dist/index.html 有連到 ${DETAIL_URL}`);

  step('3/4 刪除暫時作品檔');
  removeWorkFile();

  step('4/4 建置（刪除後）');
  build();
  expect(!existsSync(DETAIL_PAGE), `詳細頁 dist/works/${SLUG}/index.html 已消失`);
  expect(!homeLinksToDetail(), `首頁 dist/index.html 不再連到 ${DETAIL_URL}`);
} catch (err) {
  failed = true;
  console.error(`\n✗ ${err.message}`);
} finally {
  removeWorkFile();
}

if (failed) {
  console.error('驗收失敗：新增／刪除作品沒有自動反映到首頁與詳細頁。');
  console.error('dist 留著失敗當下的建置結果方便查看；要做其他檢查前先重跑 pnpm run build。');
  process.exit(1);
}
console.log('\n驗收通過：新增作品檔後首頁與詳細頁自動出現，刪除後自動消失。');

function step(msg) {
  console.log(`\n── ${msg}`);
}

function build() {
  const r = spawnSync('pnpm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
  if (r.error) throw new Error(`無法執行 pnpm run build：${r.error.message}`);
  if (r.status !== 0) throw new Error(`pnpm run build 失敗（結束碼 ${r.status ?? r.signal}）`);
}

function expect(ok, what) {
  if (!ok) throw new Error(`沒有通過：${what}`);
  console.log(`  ✓ ${what}`);
}

function homeLinksToDetail() {
  if (!existsSync(HOME_PAGE)) throw new Error('dist/index.html 不存在');
  const { tags } = scanHtml(readFileSync(HOME_PAGE, 'utf8'));
  return tags.some(({ name, attrs }) => {
    if (name !== 'a' || !attrs.href) return false;
    const { pathname, origin } = new URL(attrs.href, 'https://site.invalid/');
    return origin === 'https://site.invalid' && (pathname === DETAIL_URL || pathname === DETAIL_URL.slice(0, -1));
  });
}

function detailHasTitle() {
  if (!existsSync(DETAIL_PAGE)) return false;
  return scanHtml(readFileSync(DETAIL_PAGE, 'utf8')).texts.some((t) => t.includes(TITLE));
}
