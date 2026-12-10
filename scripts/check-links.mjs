// 連結檢查：掃 dist/**/*.html 的 href、src（另加 srcset、poster）。
//   站內：對應的檔案要存在（/x/ → x/index.html），#錨點 要在目標頁找得到。
//   外部：HEAD 不通改 GET，每次逾時 15 秒、失敗重試 2 次、同時最多 4 個；2xx／3xx 算通過。
//   mailto:、tel: 之類不是網頁的連結跳過。
// 用法：node scripts/check-links.mjs [--internal-only]
// 有任何失敗就結束碼 1；dist 不存在是 2。
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DIST, anchorNames, listHtmlFiles, pageUrlPath, scanHtml } from './lib/html.mjs';

const TIMEOUT_MS = 15_000;
const RETRIES = 2;
const CONCURRENCY = 4;
// 不帶個人或專案資訊；有些網站擋沒有瀏覽器樣子的 User-Agent，所以用 Mozilla 開頭的通用寫法。
const USER_AGENT = 'Mozilla/5.0 (compatible; static-site-link-check/1.0)';
// 這些 rel 的 href 是「先連線到這個網域」，本身不是一個要打開的網址。
const ORIGIN_ONLY_RELS = new Set(['preconnect', 'dns-prefetch']);
const SKIPPED_SCHEMES = new Set(['mailto:', 'tel:', 'sms:', 'javascript:', 'data:', 'blob:']);
const BASE = 'https://site.invalid';

// 單獨的「--」是有些人習慣在 pnpm run 後面加的分隔，忽略。
const args = new Set(process.argv.slice(2).filter((a) => a !== '--'));
const internalOnly = args.has('--internal-only');
for (const a of args) {
  if (a !== '--internal-only') {
    console.error(`不認得的參數：${a}\n用法：node scripts/check-links.mjs [--internal-only]`);
    process.exit(2);
  }
}

if (!existsSync(DIST)) {
  console.error(`找不到 ${DIST}，先跑 pnpm run build。`);
  process.exit(2);
}

const pages = await listHtmlFiles();
if (pages.length === 0) {
  console.error(`${DIST} 裡沒有 HTML，先跑 pnpm run build。`);
  process.exit(2);
}

/** 頁面相對路徑 → 掃描結果，站內錨點檢查要查別頁時共用。 */
const scanned = new Map();
async function scanPage(rel) {
  if (!scanned.has(rel)) {
    const html = await readFile(path.join(DIST, rel), 'utf8');
    const { tags } = scanHtml(html);
    scanned.set(rel, { tags, anchors: anchorNames(tags) });
  }
  return scanned.get(rel);
}

/** 一個標籤上要檢查的網址。 */
function linksOf({ name, attrs }) {
  const out = [];
  if (attrs.href != null && name !== 'base') {
    const rels = (attrs.rel ?? '').toLowerCase().split(/\s+/);
    if (!(name === 'link' && rels.some((r) => ORIGIN_ONLY_RELS.has(r)))) out.push(attrs.href);
  }
  if (attrs.src != null) out.push(attrs.src);
  if (attrs.poster != null) out.push(attrs.poster);
  if (attrs.srcset != null) {
    for (const candidate of attrs.srcset.split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) out.push(url);
    }
  }
  return out;
}

const internalFailures = [];
/** 外部網址 → 引用它的頁面。 */
const external = new Map();
let internalCount = 0;

for (const rel of pages) {
  const { tags } = await scanPage(rel);
  const pageBase = new URL(pageUrlPath(rel), BASE);
  for (const tag of tags) {
    for (const raw of linksOf(tag)) {
      const value = raw.trim();
      if (!value) continue;
      const scheme = value.match(/^[a-z][a-z0-9+.-]*:/i)?.[0].toLowerCase();
      if (scheme && SKIPPED_SCHEMES.has(scheme)) continue;

      if (scheme === 'http:' || scheme === 'https:' || value.startsWith('//')) {
        const url = new URL(value, 'https://placeholder.invalid');
        url.hash = '';
        const key = url.href;
        if (!external.has(key)) external.set(key, new Set());
        external.get(key).add(rel);
        continue;
      }
      if (scheme) {
        internalFailures.push({ link: value, page: rel, reason: `不支援的網址格式 ${scheme}` });
        continue;
      }

      internalCount++;
      const problem = await checkInternal(new URL(value, pageBase), rel);
      if (problem) internalFailures.push({ link: value, page: rel, reason: problem });
    }
  }
}

/** 站內連結：回傳問題描述，沒問題回 undefined。 */
async function checkInternal(url, fromPage) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return '網址的百分比編碼壞掉';
  }
  const target = resolveFile(pathname);
  if (!target) return `404 檔案不存在（找過 ${candidatesFor(pathname).map((c) => `dist${c}`).join('、')}）`;

  const fragment = url.hash.slice(1);
  if (!fragment || !target.endsWith('.html')) return undefined;
  let id;
  try {
    id = decodeURIComponent(fragment);
  } catch {
    return `錨點 #${fragment} 的百分比編碼壞掉`;
  }
  // HTML 規格：#top 不需要對應的元素，會捲到頁首。
  if (id.toLowerCase() === 'top') return undefined;
  const { anchors } = await scanPage(target);
  if (anchors.has(id)) return undefined;
  const where = target === fromPage ? '這一頁' : target;
  return `錨點不存在：${where} 沒有 id="${id}"`;
}

/** Cloudflare 靜態檔預設（auto-trailing-slash）能回應這個路徑時，對應到 dist 裡哪些檔案。 */
function candidatesFor(pathname) {
  if (pathname.endsWith('/')) {
    const list = [`${pathname}index.html`];
    if (pathname !== '/') list.push(`${pathname.slice(0, -1)}.html`);
    return list;
  }
  return [pathname, `${pathname}.html`, `${pathname}/index.html`];
}

function resolveFile(pathname) {
  for (const candidate of candidatesFor(pathname)) {
    const abs = path.join(DIST, candidate);
    // 擋掉 ../ 跑出 dist 的路徑。
    if (abs !== DIST && !abs.startsWith(DIST + path.sep)) continue;
    if (existsSync(abs) && statSync(abs).isFile()) {
      return path.relative(DIST, abs).split(path.sep).join('/');
    }
  }
  return undefined;
}

console.log(`站內：${pages.length} 頁、${internalCount} 個連結，失敗 ${internalFailures.length} 個`);
for (const f of internalFailures) console.log(`  ✗ ${f.link}  （在 ${f.page}）${f.reason}`);

let externalFailures = [];
if (internalOnly) {
  console.log(`外部：略過（--internal-only），共 ${external.size} 個網址沒檢查`);
} else {
  const urls = [...external.keys()].sort();
  const results = await mapLimit(urls, CONCURRENCY, probe);
  externalFailures = urls
    .map((url, i) => ({ url, pages: [...external.get(url)].sort(), ...results[i] }))
    .filter((r) => !r.ok);
  console.log(`外部：${urls.length} 個網址，失敗 ${externalFailures.length} 個`);
  for (const f of externalFailures) {
    const status = f.status != null ? `HTTP ${f.status}` : f.error;
    console.log(`  ✗ ${f.url}  ${status}（在 ${f.pages.join('、')}）`);
  }
}

const failed = internalFailures.length + externalFailures.length;
console.log(failed === 0 ? '連結檢查全部通過' : `連結檢查失敗：${failed} 個`);
process.exit(failed === 0 ? 0 : 1);

// ── 外部連結 ──────────────────────────────────────────────

/** 一個網址最多試 1 + RETRIES 輪；每輪先 HEAD，不通再 GET。 */
async function probe(url) {
  let last;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt > 0) await sleep(1000 * 2 ** (attempt - 1));
    last = await request(url, 'HEAD');
    if (last.ok) return last;
    last = await request(url, 'GET');
    if (last.ok || !last.retryable) return last;
  }
  return last;
}

async function request(url, method) {
  try {
    const res = await fetch(url, {
      method,
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
    });
    // 只看狀態碼，不下載內容（影片之類的大檔也一樣快）。
    await res.body?.cancel().catch(() => {});
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      retryable: res.status === 408 || res.status === 429 || res.status >= 500,
    };
  } catch (err) {
    return { ok: false, status: null, error: describeError(err), retryable: true };
  }
}

function describeError(err) {
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError') return `逾時（${TIMEOUT_MS / 1000} 秒）`;
  const cause = err?.cause;
  return [err?.message, cause?.code ?? cause?.message].filter(Boolean).join('：') || String(err);
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
